import mongoose from "mongoose";

const g = globalThis;
const cache = (g.__pawpointMongoose ||= { conn: null, promise: null });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local and fill it in.");
  if (cache.conn) return cache.conn;
  cache.promise ||= mongoose.connect(uri, {
    bufferCommands: false,
    maxPoolSize: 10,
    minPoolSize: 2,            // keep sockets warm: no TLS handshake on the next request
    maxIdleTimeMS: 5 * 60_000,
    serverSelectionTimeoutMS: 8000,
    autoIndex: process.env.NODE_ENV !== "production",
  });
  try {
    cache.conn = await cache.promise;
  } catch (e) {
    cache.promise = null;
    throw e;
  }
  return cache.conn;
}
