import React, { useState } from "react";

export default function TimeOutModal({ open, onClose, onSubmit }) {
  const [learnings, setLearnings] = useState("");
  const [err, setErr] = useState("");

  if (!open) return null;

  async function submit() {
    setErr("");
    if (learnings.trim().length < 5) return setErr("Write at least a short learning (5+ chars).");
    await onSubmit({ learnings });
  }

  return (
    // Modal backdrop with blur effect
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Modal container */}
      <div className="w-full max-w-lg bg-spotify-gray border border-spotify-lightgray rounded-lg p-6 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-2">Time Out</h3>
        <p className="text-spotify-offwhite mb-6">What did you learn in this study session?</p>

        {/* Learnings textarea */}
        <textarea
          value={learnings}
          onChange={(e) => setLearnings(e.target.value)}
          rows={6}
          className="input-spotify resize-none mb-4"
          placeholder="Example: Learned about array methods: map, filter, reduce..."
        />

        {/* Error message */}
        {err && (
          <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
            {err}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button onClick={submit} className="btn-spotify flex-1">
            End Session
          </button>
          <button
            onClick={onClose}
            type="button"
            className="flex-1 px-8 py-3 rounded-full border-2 border-spotify-lightgray text-white font-bold hover:bg-spotify-lightgray transition-all duration-200"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
