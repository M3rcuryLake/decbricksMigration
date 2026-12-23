import type { APIRoute } from "astro";
import { getSecret } from "astro:env/server";

export const prerender = false;

const EVENT_TYPE_ID = 7913689; // decbricks-team/meeting
const ALLOWED_DURATIONS = new Set([15, 30]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 45;

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers,
    },
  });
}

function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const GET: APIRoute = async ({ url }) => {
  const apiKey = getSecret("CAL_API_KEY");
  if (!apiKey) {
    return json({ error: "Booking service is not configured." }, 503);
  }

  const start = (url.searchParams.get("start") || "").trim();
  const end = (url.searchParams.get("end") || "").trim();
  const timeZone = (url.searchParams.get("timeZone") || "UTC").trim();
  const durationRaw = Number(url.searchParams.get("duration") || "15");
  const duration = ALLOWED_DURATIONS.has(durationRaw) ? durationRaw : 15;

  if (!DATE_RE.test(start) || !DATE_RE.test(end)) {
    return json({ error: "Invalid start or end date. Expected YYYY-MM-DD." }, 400);
  }

  const startMs = Date.parse(`${start}T00:00:00Z`);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
    return json({ error: "Invalid date range." }, 400);
  }
  if ((endMs - startMs) / 86_400_000 > MAX_RANGE_DAYS) {
    return json({ error: `Date range cannot exceed ${MAX_RANGE_DAYS} days.` }, 400);
  }
  if (!isValidTimeZone(timeZone)) {
    return json({ error: "Invalid time zone." }, 400);
  }

  const upstream = new URL("https://api.cal.com/v2/slots");
  upstream.searchParams.set("eventTypeId", String(EVENT_TYPE_ID));
  upstream.searchParams.set("start", start);
  upstream.searchParams.set("end", end);
  upstream.searchParams.set("duration", String(duration));
  upstream.searchParams.set("timeZone", timeZone);

  try {
    const res = await fetch(upstream.toString(), {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "cal-api-version": "2024-09-04",
      },
    });

    if (!res.ok) {
      return json({ error: "Unable to load available times right now." }, 502);
    }

    const payload = (await res.json()) as { data?: Record<string, Array<{ start: string }>> };
    const data = payload?.data && typeof payload.data === "object" ? payload.data : {};

    return json(
      { ok: true, duration, timeZone, data },
      200,
      { "Cache-Control": "private, max-age=30" }
    );
  } catch {
    return json({ error: "Failed to reach booking service." }, 502);
  }
};
