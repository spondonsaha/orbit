import { createHash, createHmac } from "node:crypto";
import { getServerEnv } from "./env";

type RateEntry = { hits: number; resetAt: number };

const store = new Map<string, RateEntry>();
const MAX_ENTRIES = 10_000;

function prune(now: number): void {
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (!oldest) break;
    store.delete(oldest);
  }
}

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function checkRateLimit(
  key: string,
  options: { limit?: number; windowMs?: number; now?: number } = {},
): RateLimitResult {
  const limit = options.limit ?? 5;
  const windowMs = options.windowMs ?? 60 * 60 * 1000;
  const now = options.now ?? Date.now();
  prune(now);
  const entry = store.get(key);
  if (!entry || entry.resetAt <= now) {
    store.set(key, { hits: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) };
  }
  if (entry.hits >= limit) {
    return {
      success: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.hits += 1;
  return {
    success: true,
    remaining: Math.max(0, limit - entry.hits),
    retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
  };
}

export function hashIp(ip: string): string {
  const secret = getServerEnv().AUTH_SECRET;
  return createHmac("sha256", secret).update(ip).digest("hex");
}

export function fingerprint(value: string): string {
  return createHash("sha256").update(value).digest("hex").slice(0, 32);
}

export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return headers.get("x-real-ip") ?? "unknown";
}
