import React from "react";

export default function TotalsCard({ totalHours, totalMinutes, todayHours, todayMinutes }) {
  return (
    // Card container with Spotify styling
    <div className="card-spotify">
      <h3 className="text-xl font-bold text-white mb-4">Study Time</h3>
      
      {/* Today's stats */}
      <div className="mb-4 pb-4 border-b border-spotify-lightgray">
        <p className="text-spotify-offwhite text-sm mb-1">Today</p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-spotify-green">{todayHours}</span>
          <span className="text-spotify-offwhite">hrs</span>
          <span className="text-spotify-offwhite text-sm">({todayMinutes} mins)</span>
        </div>
      </div>
      
      {/* All-time stats */}
      <div className="mb-4">
        <p className="text-spotify-offwhite text-sm mb-1">All time</p>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white">{totalHours}</span>
          <span className="text-spotify-offwhite">hrs</span>
          <span className="text-spotify-offwhite text-sm">({totalMinutes} mins)</span>
        </div>
      </div>
      
      {/* Info note */}
      <p className="text-xs text-spotify-offwhite">
        💡 Sessions are capped by your planned hours (max 2 hours)
      </p>
    </div>
  );
}
