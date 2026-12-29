import type { IncomingMessage } from "node:http";

type WindowEntry = { count: number; resetAt: number };
const windows = new Map<string, WindowEntry>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;
const MAX_KEYS = 10_000;

function sourceKey(req: IncomingMessage): string {
  // Vercel supplies x-real-ip at the edge. Prefer it over the client-controlled
  // left-most X-Forwarded-For value, which can be spoofed by direct callers.
  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) return realIp.trim().slice(0, 128);
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    const candidate = forwarded.split(",").at(-1)?.trim();
    if (candidate && candidate.length <= 128) return candidate;
  }
  return req.socket.remoteAddress || "unknown";
}

/**
 * Best-effort per-process throttle. Serverless instances do not share memory,
 * so this is defence in depth only; it is not a durable/global rate limiter.
 * Public launch remains blocked until shared abuse controls are configured.
 */
export function checkRequestLimit(req: IncomingMessage, now = Date.now()): {
  allowed: boolean; remaining: number; retryAfterSeconds: number;
} {
  const ip = sourceKey(req);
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
