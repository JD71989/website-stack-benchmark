import type { IncomingMessage } from "node:http";

type WindowEntry = { count: number; resetAt: number };
const windows = new Map<string, WindowEntry>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;
const MAX_KEYS = 10_000;

/**
 * Best-effort per-process throttle. Serverless instances do not share memory,
 * so this is defence in depth only; it is not a durable/global rate limiter.
 */
export function checkRequestLimit(req: IncomingMessage, now = Date.now()): {
  allowed: boolean; remaining: number; retryAfterSeconds: number;
} {
  const forwarded = req.headers["x-forwarded-for"];
  const rawIp = typeof forwarded === "string" ? forwarded.split(",")[0]?.trim() : "";
  const ip = rawIp || req.socket.remoteAddress || "unknown";
  let entry = windows.get(ip);

  if (!entry || entry.resetAt <= now) {
    if (windows.size >= MAX_KEYS) {
      for (const [key, value] of windows) {
        if (value.resetAt <= now) windows.delete(key);
      }
      if (windows.size >= MAX_KEYS) {
        const oldest = windows.keys().next().value;
        if (oldest) windows.delete(oldest);
      }
    }
    entry = { count: 0, resetAt: now + WINDOW_MS };
    windows.set(ip, entry);
  }

  if (entry.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS - entry.count),
    retryAfterSeconds: 0,
  };
}
