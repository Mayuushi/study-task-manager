import { connectDB } from "../_lib/db.js";
import { json, error } from "../_lib/response.js";
import { requireAuth } from "../_lib/auth.js";
import StudySession from "../models/StudySession.js";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") return error(res, 405, "Method not allowed");

    await connectDB();
    const auth = requireAuth(req);

    // Handle both parsed object and string body
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { languages, plannedHours, dayKey } = body;

    // Validation
    if (!Array.isArray(languages) || languages.length === 0) return error(res, 400, "Select at least one language");
    const cleanedLanguages = [...new Set(languages.map((x) => String(x).trim()).filter(Boolean))];
    if (cleanedLanguages.length === 0) return error(res, 400, "Invalid languages");

    const ph = Number(plannedHours);
    if (!Number.isFinite(ph)) return error(res, 400, "plannedHours must be a number");
    if (ph <= 0 || ph > 2) return error(res, 400, "plannedHours must be > 0 and <= 2");

    // dayKey should be YYYY-MM-DD passed from client (user local day).
    // This avoids timezone surprises on serverless.
    if (!dayKey || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return error(res, 400, "Invalid dayKey");

    // Edge case: prevent multiple active sessions
    const existingActive = await StudySession.findOne({ userId: auth.userId, status: "ACTIVE" }).lean();
    if (existingActive) {
      return error(res, 409, "You already have an active session. Time out first.");
    }

    const session = await StudySession.create({
      userId: auth.userId,
      languages: cleanedLanguages,
      plannedHours: ph,
      startedAt: new Date(),
      dayKey,
      status: "ACTIVE",
    });

    return json(res, 201, { ok: true, session });
  } catch (err) {
    return error(res, err.statusCode || 500, "Time-in failed", process.env.NODE_ENV === "development" ? err.message : null);
  }
}
