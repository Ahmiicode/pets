// Opens the MongoDB connection when the server boots, so the first visitor
// doesn't pay the ~1s Atlas connect + TLS handshake.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.MONGODB_URI) return;
  const { connectDB } = await import("./lib/db.js");
  connectDB().catch(() => {});
}
