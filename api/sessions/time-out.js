import { connectDB } from "../_lib/db.js";
import { json, error } from "../_lib/response.js";
import { requireAuth } from "../_lib/auth.js";
import StudySession from "../models/StudySession.js";

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return error(res, 405, "Method not allowed");

    await connectDB();
    const auth = requireAuth(req);

    // Handle both parsed object and string body
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { learnings } = body;
    if (typeof learnings !== "string") return error(res, 400, "learnings must be a string");

    // Find active session (only one allowed)
    const session = await StudySession.findOne({ userId: auth.userId, status: "ACTIVE" });
    if (!session) return error(res, 404, "No active session found. Time in first.");

    const endedAt = new Date();
    const startedAt = session.startedAt;

    // Compute actual duration
    const diffMs = endedAt.getTime() - startedAt.getTime();

    // Edge case: system clock weirdness / negative duration
    const diffMinutes = diffMs <= 0 ? 0 : Math.floor(diffMs / 60000);

    // Enforce maximum 2 hours AND also enforce plannedHours as an upper bound.
    // This prevents accidentally counting more time if the user forgets to time out.
    const maxMinutes = Math.floor(clamp(session.plannedHours, 0, 2) * 60);
    const durationMinutes = clamp(diffMinutes, 0, maxMinutes);

    session.endedAt = endedAt;
    session.learnings = learnings.trim();
    session.durationMinutes = durationMinutes;
    session.status = "COMPLETED";

    await session.save();

    return json(res, 200, { ok: true, session });
  } catch (err) {
    return error(res, err.statusCode || 500, "Time-out failed", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
