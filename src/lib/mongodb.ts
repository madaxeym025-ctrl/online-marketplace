import dns from "node:dns";
import mongoose from "mongoose";

const LOCAL_URI = "mongodb://127.0.0.1:27017/online_marketplace";

/**
 * One connection per server process. It is cached on globalThis so that hot reload in
 * development, and warm serverless instances in production, reuse it.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongoose = globalThis as typeof globalThis & { _mongoose?: MongooseCache };
const cache = (globalWithMongoose._mongoose ??= { conn: null, promise: null });

/**
 * On some Windows PCs Node misses the system's DNS servers and asks 127.0.0.1, where nothing
 * answers. An Atlas address (mongodb+srv) then fails with "querySrv ECONNREFUSED". Only in that
 * case, use public DNS servers.
 */
async function ensureDns(uri: string) {
  if (!uri.startsWith("mongodb+srv://") || !dns.getServers().every((s) => s === "127.0.0.1" || s === "::1")) return;
  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${new URL(uri).hostname}`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ECONNREFUSED") dns.setServers(["1.1.1.1", "8.8.8.8"]);
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn && cache.conn.connection.readyState === 1) return cache.conn;

  // Read here, not at import, so that `next build` works without a database.
  // Only `next dev` falls back to a local database. The live store and the scripts must name theirs.
  const uri = process.env.MONGODB_URI || (process.env.NODE_ENV === "development" ? LOCAL_URI : "");
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.");

  cache.promise ??= ensureDns(uri).then(() =>
    mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10_000,
    }),
  );

  try {
    cache.conn = await cache.promise;
  } finally {
    // Never keep a settled promise: a failed or dropped connection must be able to retry.
    cache.promise = null;
  }
  return cache.conn;
}
