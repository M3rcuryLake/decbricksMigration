import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";

export const prerender = false;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_ID_RE = /^[a-zA-Z0-9_-]{4,64}$/;
const RATE_LIMIT_MAX = 6;
const RATE_LIMIT_WINDOW_MS = 10 * 60_000;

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

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function resolveActionUrl(rawSecret: string | undefined): string | null {
  if (!rawSecret) return null;
  const trimmed = rawSecret.trim();
  if (FORM_ID_RE.test(trimmed)) {
    return `https://submit-form.com/${trimmed}`;
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol === "https:" && url.hostname === "submit-form.com" && url.pathname.length > 1) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

async function parsePayload(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      const parsed = await request.json();
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
    }
    const form = await request.formData();
    return Object.fromEntries(form.entries());
  } catch {
    return null;
  }
}

export const POST: APIRoute = async ({ request }) => {
  const actionUrl = resolveActionUrl(getSecret("FORMSPARK_FORM_ID"));
  if (!actionUrl) {
    return json({ error: "Contact form is temporarily unavailable. Email hello@decbricks.com." }, 503);
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return json({ error: "Too many submissions. Please wait a few minutes or email hello@decbricks.com." }, 429);
  }

  const body = await parsePayload(request);
  if (!body) {
    return json({ error: "Invalid submission payload." }, 400);
  }

  // Silently accept honeypot-triggered bot submissions without forwarding.
  if (String(body._gotcha || "").trim()) {
    return json({ ok: true });
  }

  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 200);
  const title = String(body.title || "").trim().slice(0, 200) || "Project inquiry";
  const notes = String(body.notes || "").trim().slice(0, 4000);
  const guests = String(body.guests || "").trim().slice(0, 500);
  const ndaFirst = body.ndaFirst === true || body.ndaFirst === "yes" || body.ndaFirst === "true";

  if (!name) {
    return json({ error: "Your name is required." }, 400);
  }
  if (!email || !EMAIL_RE.test(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(actionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        _email: {
          subject: `[DecBricks] ${title}`,
          from: name,
          replyto: email,
        },
        topic: title,
        notes: notes || "Looking to discuss scope and availability.",
        collaborators: guests || undefined,
        ndaRequested: ndaFirst ? "Yes — send mutual NDA first" : "No",
      }),
      signal: request.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return new Response(null, { status: 499 });
    }
    return json({ error: "Unable to send inquiry right now. Email hello@decbricks.com." }, 502);
  }

  if (!upstream.ok) {
    return json({ error: "Unable to send inquiry right now. Email hello@decbricks.com." }, 502);
  }

  return json({ ok: true });
};
