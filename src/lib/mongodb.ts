import mongoose from "mongoose";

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

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn && cache.conn.connection.readyState === 1) return cache.conn;

  // Read here, not at import, so that `next build` works without a database.
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.");

  cache.promise ??= mongoose.connect(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
  });

  try {
    cache.conn = await cache.promise;
  } finally {
    // Never keep a settled promise: a failed or dropped connection must be able to retry.
    cache.promise = null;
  }
  return cache.conn;
}
