import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { RateLimit } from "@/models";
import { HttpError } from "./errors";
import { connectToDatabase } from "./mongodb";

const idFor = (key: string) => createHash("sha256").update(key).digest("base64url");

/**
 * Trust this only behind a host that sets x-forwarded-for itself, as Vercel does. Elsewhere a
 * client can fake it, so limits that protect an account also need a key of their own.
 * Mobile networks put many customers behind one address, so keep limits per IP generous.
 */
export const clientIp = (request: NextRequest) =>
  request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/** Counts one attempt, and throws 429 when there were more than `limit` in the window. */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  await connectToDatabase();
  const _id = idFor(key);
  const now = Date.now();
  // MongoDB clears expired counters only about once a minute.
  await RateLimit.deleteOne({ _id, expiresAt: { $lte: new Date(now) } });
  const count = () =>
    RateLimit.findOneAndUpdate(
      { _id },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(now + windowSeconds * 1000) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
  // Two first attempts at once can both try to insert. The loser then finds the counter.
  const counter = await count().catch(count);
  if (counter && counter.count > limit) throw new HttpError(429, "Too many attempts. Try again later.");
}

export async function clearRateLimit(key: string) {
  await RateLimit.deleteOne({ _id: idFor(key) });
}
