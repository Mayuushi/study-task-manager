import React, { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch, getLocalDayKey } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";
import TimeInModal from "../components/TimeInModal.jsx";
import TimeOutModal from "../components/TimeOutModal.jsx";
import SessionList from "../components/SessionList.jsx";
import TotalsCard from "../components/TotalsCard.jsx";
import Sidebar from "../components/Sidebar.jsx";

export default function Dashboard() {
  const { token, email } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [showIn, setShowIn] = useState(false);
  const [showOut, setShowOut] = useState(false);

  const [totals, setTotals] = useState({ totalMinutes: 0, totalHours: 0 });
  const [todayTotals, setTodayTotals] = useState({ totalMinutes: 0, totalHours: 0 });

  const todayKey = useMemo(() => getLocalDayKey(), []);

  const loadAll = useCallback(async () => {
    setErr("");
    setBusy(true);
    try {
      // Load sessions
      const s = await apiFetch(`/api/sessions/list`, { token });
      setSessions(s.sessions);

      // Detect active session in UI (server already prevents >1)
      const active = s.sessions.find((x) => x.status === "ACTIVE");
      setActiveSession(active || null);

      // Load totals (all time)
      const t = await apiFetch(`/api/sessions/totals`, { token });
      setTotals({ totalMinutes: t.totalMinutes, totalHours: t.totalHours });

      // Load totals (today)
      const td = await apiFetch(`/api/sessions/totals?dayKey=${todayKey}`, { token });
      setTodayTotals({ totalMinutes: td.totalMinutes, totalHours: td.totalHours });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }, [token, todayKey]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const onTimeIn = useCallback(async ({ languages, plannedHours }) => {
    setErr("");
    setBusy(true);
    try {
      await apiFetch("/api/sessions/time-in", {
        method: "POST",
        token,
        body: { languages, plannedHours, dayKey: todayKey },
      });
      setShowIn(false);
      await loadAll();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }, [token, todayKey, loadAll]);

  const onTimeOut = useCallback(async ({ learnings }) => {
    setErr("");
    setBusy(true);
    try {
      await apiFetch("/api/sessions/time-out", {
        method: "POST",
        token,
        body: { learnings },
      });
      setShowOut(false);
      await loadAll();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }, [token, loadAll]);

  return (
    // Main layout with sidebar
    <div className="flex min-h-screen bg-spotify-darkgray">
      <Sidebar />
      
      {/* Main content area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header section */}
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-1">Dashboard</h2>
          <p className="text-spotify-offwhite">Welcome back, {email}</p>
        </header>

        {/* Stats cards grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <TotalsCard
            totalHours={totals.totalHours}
            totalMinutes={totals.totalMinutes}
            todayHours={todayTotals.totalHours}
            todayMinutes={todayTotals.totalMinutes}
          />

          {/* Actions card with Spotify styling */}
          <div className="card-spotify">
            <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>

            {/* Time In button - disabled if active session exists */}
            <button
              disabled={busy || Boolean(activeSession)}
              onClick={() => setShowIn(true)}
              className="btn-spotify w-full mb-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {activeSession ? "Session In Progress" : "Time In"}
            </button>

            {/* Time Out button - disabled if no active session */}
            <button
              disabled={busy || !activeSession}
              onClick={() => setShowOut(true)}
              className="w-full px-8 py-3 rounded-full border-2 border-spotify-green text-spotify-green font-bold hover:bg-spotify-green hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-spotify-green"
            >
              Time Out
            </button>

            {/* Active session indicator */}
            {activeSession && (
              <div className="mt-4 p-3 bg-spotify-green/10 border border-spotify-green rounded-lg">
                <p className="text-spotify-green text-sm font-medium">
                  ✓ Active session started at {new Date(activeSession.startedAt).toLocaleTimeString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Error message display */}
        {err && (
          <div className="mb-6 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
            {err}
          </div>
        )}

        {/* Loading indicator */}
        {busy && (
          <div className="mb-6 text-spotify-offwhite flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-spotify-green"></div>
            Working...
          </div>
        )}

        {/* Session list */}
        <SessionList sessions={sessions} />

        {/* Modals */}
        <TimeInModal
          open={showIn}
          onClose={() => setShowIn(false)}
          onSubmit={onTimeIn}
        />

        <TimeOutModal
          open={showOut}
          onClose={() => setShowOut(false)}
          onSubmit={onTimeOut}
        />
      </main>
    </div>
  );
}
