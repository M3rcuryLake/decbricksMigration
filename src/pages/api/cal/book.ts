import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";

export const prerender = false;

const EVENT_TYPE_ID = 7913689; // decbricks-team/meeting
const ALLOWED_DURATIONS = new Set([15, 30]);
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_MAX = 6;
const RATE_LIMIT_WINDOW_MS = 10 * 60_000;

// Per-instance guard against burst booking requests.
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

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const apiKey = getSecret("CAL_API_KEY");
  if (!apiKey) {
    return json({ error: "Booking service is not configured." }, 503);
  }

  if (isRateLimited(getClientIp(request))) {
    return json({ error: "Too many booking attempts. Try again shortly." }, 429);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }

  const start = typeof body.start === "string" ? body.start.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const timeZone = typeof body.timeZone === "string" ? body.timeZone.trim() : "UTC";
  const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 1000) : "";
  const durationRaw = Number(body.duration ?? 15);
  const duration = ALLOWED_DURATIONS.has(durationRaw) ? durationRaw : 15;

  if (!ISO_RE.test(start) || Number.isNaN(Date.parse(start))) {
    return json({ error: "Invalid time slot." }, 400);
  }
  if (!name || name.length > 120) {
    return json({ error: "Enter your name (up to 120 characters)." }, 400);
  }
  if (!email || email.length > 200 || !EMAIL_RE.test(email)) {
    return json({ error: "Enter a valid email address." }, 400);
  }
  if (!isValidTimeZone(timeZone)) {
    return json({ error: "Invalid time zone." }, 400);
  }

  const payload: Record<string, unknown> = {
    start: new Date(start).toISOString(),
    eventTypeId: EVENT_TYPE_ID,
    lengthInMinutes: duration,
    attendee: {
      name,
      email,
      timeZone,
    },
  };
  if (notes) {
    payload.bookingFieldsResponses = { notes };
  }

  try {
    const res = await fetch("https://api.cal.com/v2/bookings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "cal-api-version": "2024-08-13",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as {
      data?: { uid?: string; start?: string; end?: string; meetingUrl?: string };
      error?: { message?: string };
    };

    if (!res.ok) {
      const status = res.status === 409 ? 409 : res.status === 400 ? 400 : 502;
      const msg =
        status === 409
          ? "That time slot was just taken. Pick another time."
          : "Could not confirm booking. Try another slot or open Cal.com directly.";
      return json({ error: msg }, status);
    }

    return json(
      {
        ok: true,
        uid: data.data?.uid ?? null,
        start: data.data?.start ?? payload.start,
        end: data.data?.end ?? null,
        meetingUrl: data.data?.meetingUrl ?? null,
      },
      201
    );
  } catch {
    return json({ error: "Failed to reach booking service." }, 502);
  }
};
