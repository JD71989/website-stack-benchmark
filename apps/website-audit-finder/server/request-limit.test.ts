import test from "node:test";
import assert from "node:assert/strict";
import type { IncomingMessage } from "node:http";
import { checkRequestLimit } from "./request-limit.js";

function request(ip: string, realIp?: string): IncomingMessage {
  return {
    headers: {
      "x-forwarded-for": ip,
      ...(realIp ? { "x-real-ip": realIp } : {}),
    },
    socket: { remoteAddress: ip },
  } as unknown as IncomingMessage;
}

test("allows ten requests per source in a one-minute window", () => {
  const req = request("198.51.100.44");
  for (let i = 0; i < 10; i++) assert.equal(checkRequestLimit(req, 1_000).allowed, true);
  const blocked = checkRequestLimit(req, 1_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.retryAfterSeconds, 60);
});

test("resets the source window after sixty seconds", () => {
  const req = request("203.0.113.12");
  for (let i = 0; i < 10; i++) checkRequestLimit(req, 5_000);
  assert.equal(checkRequestLimit(req, 65_001).allowed, true);
});

test("tracks different source addresses independently", () => {
  const first = request("192.0.2.10");
  const second = request("192.0.2.11");
  for (let i = 0; i < 10; i++) checkRequestLimit(first, 9_000);
  assert.equal(checkRequestLimit(first, 9_000).allowed, false);
  assert.equal(checkRequestLimit(second, 9_000).allowed, true);
});

test("prefers the edge-provided real IP over a spoofable forwarded value", () => {
  const edgeA = request("198.51.100.90", "203.0.113.90");
  const edgeB = request("198.51.100.90", "203.0.113.91");
  for (let i = 0; i < 10; i++) checkRequestLimit(edgeA, 12_000);
  assert.equal(checkRequestLimit(edgeA, 12_000).allowed, false);
  assert.equal(checkRequestLimit(edgeB, 12_000).allowed, true);
});
