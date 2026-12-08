import "server-only";
import { connectDB, isDbConfigured } from "./mongodb";
import { RateLimit } from "@/models/RateLimit";

const memory = new Map<string, { count: number; expires: number }>();

/** Fixed-window limiter. Mongo-backed so limits hold across serverless instances. */
export async function rateLimit(name: string, id: string, limit: number, windowSec: number) {
  const now = Date.now();
  const windowStart = Math.floor(now / (windowSec * 1000));
  const key = `${name}:${id}:${windowStart}`;
  const expiresAt = new Date((windowStart + 1) * windowSec * 1000);

  if (isDbConfigured()) {
    try {
      await connectDB();
      const doc = await RateLimit.findOneAndUpdate(
        { key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
        { upsert: true, returnDocument: "after", projection: { count: 1 } }
      ).lean();
      return { ok: (doc?.count ?? 1) <= limit, retryAfter: Math.ceil((expiresAt.getTime() - now) / 1000) };
    } catch {
      /* fall through to memory */
    }
  }
  const entry = memory.get(key) ?? { count: 0, expires: expiresAt.getTime() };
  entry.count += 1;
  memory.set(key, entry);
  for (const [k, v] of memory) if (v.expires < now) memory.delete(k);
  return { ok: entry.count <= limit, retryAfter: Math.ceil((entry.expires - now) / 1000) };
}

/** Reads the current window's count without incrementing it. */
export async function isRateLimited(name: string, id: string, limit: number, windowSec: number) {
  const windowStart = Math.floor(Date.now() / (windowSec * 1000));
  const key = `${name}:${id}:${windowStart}`;
  if (isDbConfigured()) {
    try {
      await connectDB();
      const doc = await RateLimit.findOne({ key }, { count: 1 }).lean();
      return (doc?.count ?? 0) >= limit;
    } catch {
      /* fall through */
    }
  }
  return (memory.get(key)?.count ?? 0) >= limit;
}
