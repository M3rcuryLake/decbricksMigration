import type { APIRoute } from "astro";
import { DECBRICKS_SYSTEM_INSTRUCTION } from "../../lib/decbricks-context";

export const prerender = false;

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_QUERY_LEN = 600;
const MAX_HISTORY_ITEMS = 6;
const MAX_HISTORY_TEXT_LEN = 1000;
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;

interface HistoryTurn {
  role: "user" | "model";
  text: string;
}

// Per-instance sliding window guard against burst abuse of GEMINI_API_KEY.
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (requestLog.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    requestLog.set(ip, recent);
    return true;
  }
  recent.push(now);
  requestLog.set(ip, recent);
  if (requestLog.size > 500) {
    for (const [k, v] of requestLog) {
      if (!v.some((ts) => now - ts < RATE_LIMIT_WINDOW_MS)) requestLog.delete(k);
    }
  }
  return false;
}

function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const clean: HistoryTurn[] = [];
  for (const item of raw.slice(-MAX_HISTORY_ITEMS)) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if ((role !== "user" && role !== "model") || typeof text !== "string") continue;
    const trimmed = text.trim().slice(0, MAX_HISTORY_TEXT_LEN);
    if (trimmed) clean.push({ role, text: trimmed });
  }
  return clean;
}

function getEnv(name: string): string | undefined {
  const procEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  return procEnv?.[name] || (import.meta.env as Record<string, string | undefined>)[name] || undefined;
}

function getApiKey(): string | undefined {
  return getEnv("GEMINI_API_KEY");
}

function getModel(): string {
  const model = getEnv("GEMINI_MODEL") || DEFAULT_MODEL;
  return /^[a-z0-9.-]+$/i.test(model) ? model : DEFAULT_MODEL;
}

export const POST: APIRoute = async ({ request }) => {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return new Response("Too many requests. Please wait a moment and try again.", {
      status: 429,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON payload.", { status: 400 });
  }

  const rawQuery = (body as { query?: unknown })?.query;
  const query = typeof rawQuery === "string" ? rawQuery.trim() : "";
  if (!query) {
    return new Response("Please enter a question.", { status: 400 });
  }
  if (query.length > MAX_QUERY_LEN) {
    return new Response("Question is too long. Please keep it under 600 characters.", { status: 400 });
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return new Response("Search assistant is temporarily unavailable. Email hello@decbricks.com.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const history = sanitizeHistory((body as { history?: unknown })?.history);
  const contents = [
    ...history.map((turn) => ({ role: turn.role, parts: [{ text: turn.text }] })),
    { role: "user", parts: [{ text: query }] },
  ];

  const model = getModel();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`;

  let upstream: Response;
  try {
    upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: DECBRICKS_SYSTEM_INSTRUCTION }] },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 600,
        },
      }),
      signal: request.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    return new Response("Unable to reach the assistant right now. Email hello@decbricks.com.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  if (!upstream.ok || !upstream.body) {
    return new Response(
      "Could not generate a response right now. Book a call at https://cal.com/decbricks-team/meeting or email hello@decbricks.com.",
      {
        status: upstream.status === 429 ? 429 : 502,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      }
    );
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            try {
              const parsed = JSON.parse(payload);
              const parts = parsed?.candidates?.[0]?.content?.parts;
              if (!Array.isArray(parts)) continue;
              for (const part of parts) {
                if (typeof part?.text === "string" && part.text.length > 0) {
                  controller.enqueue(encoder.encode(part.text));
                }
              }
            } catch {
              // Skip malformed SSE frame without exposing raw payloads.
            }
          }
        }
      } catch {
        // Client aborted or upstream closed early.
      } finally {
        reader.releaseLock();
        try {
          controller.close();
        } catch {
          // Stream already closed.
        }
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
};
