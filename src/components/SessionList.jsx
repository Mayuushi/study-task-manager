import React, { memo } from "react";

// memo helps reduce re-renders if parent state changes frequently.
function SessionList({ sessions }) {
  return (
    <div className="mt-8">
      <h3 className="text-2xl font-bold text-white mb-4">Recent Sessions</h3>
      
      {/* Empty state */}
      {sessions.length === 0 && (
        <div className="card-spotify text-center py-8">
          <p className="text-spotify-offwhite">No sessions yet. Start your first study session!</p>
        </div>
      )}

      {/* Sessions grid */}
      <div className="grid gap-4">
        {sessions.map((s) => (
          <div key={s._id} className="card-spotify">
            {/* Header with status and duration */}
            <div className="flex justify-between items-start gap-4 mb-3">
              <div className="flex-1">
                {/* Status badge */}
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  s.status === "ACTIVE" 
                    ? "bg-spotify-green text-white" 
                    : "bg-spotify-lightgray text-spotify-offwhite"
                }`}>
                  {s.status}
                </span>
                <p className="text-spotify-offwhite text-sm mt-2">
                  {new Date(s.startedAt).toLocaleString()}
                </p>
              </div>
              
              {/* Duration display */}
              <div className="text-right">
                <p className="text-2xl font-bold text-white">
                  {Math.round((s.durationMinutes / 60) * 100) / 100}
                </p>
                <p className="text-spotify-offwhite text-sm">hours</p>
              </div>
            </div>

            {/* Languages */}
            <div className="mb-2">
              <span className="text-spotify-offwhite text-sm">Languages: </span>
              <span className="text-white font-medium">{s.languages.join(", ")}</span>
            </div>

            {/* Planned hours */}
            <div className="mb-2">
              <span className="text-spotify-offwhite text-sm">Planned: </span>
              <span className="text-white font-medium">{s.plannedHours} hrs</span>
            </div>

            {/* Learnings (if exists) */}
            {s.learnings && (
              <div className="mt-3 pt-3 border-t border-spotify-lightgray">
                <p className="text-spotify-offwhite text-sm mb-1">Learnings:</p>
                <p className="text-white">{s.learnings}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(SessionList);
