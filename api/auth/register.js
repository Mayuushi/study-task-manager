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

    // Basic validation (keep it simple but safe).
    if (!email || !password) return error(res, 400, "Email and password are required");
    if (typeof email !== "string" || typeof password !== "string") return error(res, 400, "Invalid input types");
    if (password.length < 8) return error(res, 400, "Password must be at least 8 characters");

    const existing = await User.findOne({ email: email.toLowerCase().trim() }).lean();
    if (existing) return error(res, 409, "Email already registered");

    // Password hashing best practice:
    // - bcrypt cost 10-12 is common. 10 is OK for serverless performance.
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
    });

    const token = createToken({ userId: user._id.toString(), email: user.email });

    return json(res, 201, { ok: true, token, user: { email: user.email } });
  } catch (err) {
    return error(res, err.statusCode || 500, "Registration failed", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
