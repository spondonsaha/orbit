import { describe, expect, it } from "vitest";
import { checkRateLimit, fingerprint } from "@/lib/rate-limit";

describe("checkRateLimit", () => {
  it("allows five requests then blocks within the window", () => {
    const now = 1_000_000;
    const key = fingerprint("test-ip");
    for (let i = 0; i < 5; i += 1) {
      expect(checkRateLimit(key, { limit: 5, windowMs: 1000, now }).success).toBe(true);
    }
    const blocked = checkRateLimit(key, { limit: 5, windowMs: 1000, now });
    expect(blocked.success).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(checkRateLimit(key, { limit: 5, windowMs: 1000, now: now + 1001 }).success).toBe(true);
  });
});
