import mongoose from "mongoose";

const StudySessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },

    // "active" session means timeOut not yet completed.
    status: { type: String, enum: ["ACTIVE", "COMPLETED"], default: "ACTIVE", index: true },

    // What the user planned to study this session
    languages: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least 1 language is required",
      },
    },

    // Planned hours maximum is 2 hours as per your requirement.
    plannedHours: { type: Number, required: true, min: 0.25, max: 2 },

    // Time tracking
    startedAt: { type: Date, required: true, index: true },
    endedAt: { type: Date, default: null },

    // When time out, user writes learnings
    learnings: { type: String, default: "" },

    // Final duration in minutes (computed at time-out).
    durationMinutes: { type: Number, default: 0, min: 0 },

    // Day key for quick per-day totals without timezone confusion.
    // Use ISO date (YYYY-MM-DD) based on user’s local day if you pass it from frontend.
    dayKey: { type: String, required: true, index: true },
  },
  { timestamps: true }
);

// Common query needs: user sessions by date.
StudySessionSchema.index({ userId: 1, dayKey: 1, startedAt: -1 });

export default mongoose.models.StudySession || mongoose.model("StudySession", StudySessionSchema);
