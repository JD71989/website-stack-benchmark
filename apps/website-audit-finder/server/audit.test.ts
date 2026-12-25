import test from "node:test";
import assert from "node:assert/strict";
import { auditWebsite, isPublicAddress } from "./audit.js";

test("rejects plain HTTP URLs", async () => {
  await assert.rejects(() => auditWebsite("http://example.com"), /HTTPS/);
});
test("rejects literal loopback IP addresses", async () => {
  await assert.rejects(() => auditWebsite("https://127.0.0.1"), /public domain/);
});
test("rejects localhost hostnames", async () => {
  await assert.rejects(() => auditWebsite("https://localhost"), /public domain/);
});
test("rejects URL credentials", async () => {
  await assert.rejects(() => auditWebsite("https://user:pass@example.com"), /Credentials/);
});
test("rejects non-standard ports", async () => {
  await assert.rejects(() => auditWebsite("https://example.com:8443"), /non-standard ports/);
});

test("rejects reserved IPv4 documentation and benchmarking ranges", () => {
  for (const ip of ["192.0.2.1", "198.51.100.10", "203.0.113.5", "198.18.0.1", "192.88.99.1"]) {
    assert.equal(isPublicAddress(ip), false, ip);
  }
});
test("rejects IPv6 documentation addresses", () => {
  assert.equal(isPublicAddress("2001:db8::1"), false);
});
test("allows ordinary globally-routable test addresses", () => {
  assert.equal(isPublicAddress("8.8.8.8"), true);
  assert.equal(isPublicAddress("2606:4700:4700::1111"), false);
});
