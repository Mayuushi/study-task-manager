import { connectDB } from "../_lib/db.js";
import { json, error } from "../_lib/response.js";
import { requireAuth } from "../_lib/auth.js";
import StudySession from "../models/StudySession.js";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return error(res, 405, "Method not allowed");

    await connectDB();
    const auth = requireAuth(req);

    // Optional filter by dayKey: /api/sessions/list?dayKey=YYYY-MM-DD
    const url = new URL(req.url, `http://${req.headers.host}`);
    const dayKey = url.searchParams.get("dayKey");

    const query = { userId: auth.userId };
    if (dayKey) query.dayKey = dayKey;

    // Lean improves performance by returning plain objects instead of Mongoose docs.
    const sessions = await StudySession.find(query)
      .sort({ startedAt: -1 })
      .limit(100) // safety guard
      .lean();

    return json(res, 200, { ok: true, sessions });
  } catch (err) {
    return error(res, err.statusCode || 500, "Failed to load sessions", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
