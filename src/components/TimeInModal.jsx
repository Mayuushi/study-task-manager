import React, { useMemo, useState } from "react";

// Simple modal (no UI lib yet). Keep it beginner-friendly.
export default function TimeInModal({ open, onClose, onSubmit }) {
  const languageOptions = useMemo(() => ([
    "JavaScript", "TypeScript", "Java", "C++", "Python", "C#", "Go", "PHP", "SQL"
  ]), []);

  const [selected, setSelected] = useState([]);
  const [plannedHours, setPlannedHours] = useState(1);
  const [err, setErr] = useState("");

  if (!open) return null;

  function toggle(lang) {
    setSelected((prev) => (
      prev.includes(lang) ? prev.filter((x) => x !== lang) : [...prev, lang]
    ));
  }

  async function submit() {
    setErr("");

    // Frontend validation for quick feedback.
    if (selected.length === 0) return setErr("Pick at least 1 language.");
    const ph = Number(plannedHours);
    if (!Number.isFinite(ph) || ph <= 0 || ph > 2) return setErr("Planned hours must be <= 2.");

    // Pass up to parent (which calls API).
    await onSubmit({ languages: selected, plannedHours: ph });
  }

  return (
    // Modal backdrop with blur effect
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Modal container */}
      <div className="w-full max-w-lg bg-spotify-gray border border-spotify-lightgray rounded-lg p-6 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-2">Time In</h3>
        <p className="text-spotify-offwhite mb-6">Select what you will study (max planned hours: 2)</p>

        {/* Language selection grid */}
        <div className="flex flex-wrap gap-2 mb-6">
          {languageOptions.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => toggle(lang)}
              className={`px-4 py-2 rounded-full border transition-all ${
                selected.includes(lang)
                  ? "bg-spotify-green border-spotify-green text-white font-medium"
                  : "border-spotify-lightgray text-spotify-offwhite hover:border-spotify-green hover:text-white"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        {/* Planned hours input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-white mb-2">
            Planned Hours (0.25 to 2)
          </label>
          <input
            type="number"
            step="0.25"
            min="0.25"
            max="2"
            value={plannedHours}
            onChange={(e) => setPlannedHours(e.target.value)}
            className="input-spotify"
          />
        </div>

        {/* Error message */}
        {err && (
          <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
            {err}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button onClick={submit} className="btn-spotify flex-1">
            Start Session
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
