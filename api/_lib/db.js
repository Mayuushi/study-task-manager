import mongoose from "mongoose";

// Serverless best practice: cache the connection across invocations.
// Prevents creating too many connections during cold starts / bursts.
let cached = global.mongoose;
if (!cached) cached = global.mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("Missing MONGODB_URI env var");

    cached.promise = mongoose.connect(uri, {
      // Mongoose 7+ uses sensible defaults; keep options minimal.
      // You can add serverSelectionTimeoutMS if needed.
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
