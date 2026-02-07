import { connectDB } from "../_lib/db.js";
import { json, error } from "../_lib/response.js";
import { requireAuth } from "../_lib/auth.js";
import StudySession from "../models/StudySession.js";

export default async function handler(req, res) {
  try {
    if (req.method !== "GET") return error(res, 405, "Method not allowed");

    await connectDB();
    const auth = requireAuth(req);

    const url = new URL(req.url, `http://${req.headers.host}`);
    const dayKey = url.searchParams.get("dayKey"); // optional

    const match = { userId: auth.userId, status: "COMPLETED" };
    if (dayKey) match.dayKey = dayKey;

    // Aggregation for performance: compute total minutes in DB.
    const result = await StudySession.aggregate([
      { $match: match },
      { $group: { _id: null, totalMinutes: { $sum: "$durationMinutes" } } },
    ]);

    const totalMinutes = result?.[0]?.totalMinutes || 0;
    const totalHours = Math.round((totalMinutes / 60) * 100) / 100;

    return json(res, 200, { ok: true, totalMinutes, totalHours });
  } catch (err) {
    return error(res, err.statusCode || 500, "Failed to compute totals", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
