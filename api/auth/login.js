import bcrypt from "bcryptjs";
import { connectDB } from "../_lib/db.js";
import { json, error } from "../_lib/response.js";
import User from "../models/User.js";
import { createToken } from "../_lib/auth.js";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return error(res, 405, "Method not allowed");

    await connectDB();

    // Handle both parsed object and string body
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { email, password } = body;
    if (!email || !password) return error(res, 400, "Email and password are required");

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    // Avoid revealing whether email exists: use generic message.
    if (!user) return error(res, 401, "Invalid email or password");

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return error(res, 401, "Invalid email or password");

    const token = createToken({ userId: user._id.toString(), email: user.email });

    return json(res, 200, { ok: true, token, user: { email: user.email } });
  } catch (err) {
    return error(res, err.statusCode || 500, "Login failed", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
