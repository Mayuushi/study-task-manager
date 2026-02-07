import { connectDB } from "../_lib/db.js";
import { json, error } from "../_lib/response.js";
import User from "../models/User.js";
import { requireAuth } from "../_lib/auth.js";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return error(res, 405, "Method not allowed");
    await connectDB();

    const auth = requireAuth(req);
    const user = await User.findById(auth.userId).select("email").lean();
    if (!user) return error(res, 404, "User not found");

    return json(res, 200, { ok: true, user });
  } catch (err) {
    return error(res, err.statusCode || 500, "Failed to load user", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
