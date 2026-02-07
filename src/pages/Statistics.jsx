import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext.jsx";
import { apiFetch } from "../api/client.js";
import Sidebar from "../components/Sidebar.jsx";

export default function Statistics() {
  const { token, email } = useAuth();
  
  const [sessions, setSessions] = useState([]);
  const [totals, setTotals] = useState({ totalMinutes: 0, totalHours: 0 });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Load all sessions for statistics
  const loadData = useCallback(async () => {
    setErr("");
    setLoading(true);
    try {
      // Load all sessions
      const s = await apiFetch(`/api/sessions/list`, { token });
      setSessions(s.sessions);

      // Load totals
      const t = await apiFetch(`/api/sessions/totals`, { token });
      setTotals({ totalMinutes: t.totalMinutes, totalHours: t.totalHours });
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calculate language statistics
  const getLanguageStats = () => {
    const languageMap = {};
    
    sessions.forEach((session) => {
      session.languages.forEach((lang) => {
        if (!languageMap[lang]) {
          languageMap[lang] = {
            count: 0,
            totalMinutes: 0,
          };
        }
        languageMap[lang].count += 1;
        languageMap[lang].totalMinutes += session.durationMinutes || 0;
      });
    });

    // Convert to array and sort by total time
    return Object.entries(languageMap)
      .map(([lang, data]) => ({
        language: lang,
        count: data.count,
        hours: Math.round((data.totalMinutes / 60) * 100) / 100,
      }))
      .sort((a, b) => b.hours - a.hours);
  };

  // Calculate daily statistics (last 7 days)
  const getDailyStats = () => {
    const dailyMap = {};
    
    sessions.forEach((session) => {
      const date = new Date(session.startedAt).toLocaleDateString();
      if (!dailyMap[date]) {
        dailyMap[date] = {
          count: 0,
          totalMinutes: 0,
        };
      }
      dailyMap[date].count += 1;
      dailyMap[date].totalMinutes += session.durationMinutes || 0;
    });

    return Object.entries(dailyMap)
      .map(([date, data]) => ({
        date,
        count: data.count,
        hours: Math.round((data.totalMinutes / 60) * 100) / 100,
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);
  };

  // Calculate average session duration
  const getAverageSessionDuration = () => {
    if (sessions.length === 0) return 0;
    const total = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    return Math.round((total / sessions.length / 60) * 100) / 100;
  };

  // Calculate completion rate
  const getCompletionRate = () => {
    if (sessions.length === 0) return 0;
    const completed = sessions.filter((s) => s.status === "COMPLETED").length;
    return Math.round((completed / sessions.length) * 100);
  };

  const languageStats = getLanguageStats();
  const dailyStats = getDailyStats();
  const avgDuration = getAverageSessionDuration();
  const completionRate = getCompletionRate();

  return (
    // Main layout with sidebar
    <div className="flex min-h-screen bg-spotify-darkgray">
      <Sidebar />
      
      {/* Main content area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Header section */}
        <header className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-1">Statistics</h2>
          <p className="text-spotify-offwhite">Insights into your study habits</p>
        </header>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green"></div>
          </div>
        )}

        {/* Error state */}
        {err && (
          <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded mb-6">
            {err}
          </div>
        )}

        {/* Content */}
        {!loading && !err && (
          <>
            {/* Overview cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total sessions */}
              <div className="card-spotify">
                <p className="text-spotify-offwhite text-sm mb-2">Total Sessions</p>
                <p className="text-4xl font-bold text-white">{sessions.length}</p>
              </div>

              {/* Total hours */}
              <div className="card-spotify">
                <p className="text-spotify-offwhite text-sm mb-2">Total Hours</p>
                <p className="text-4xl font-bold text-spotify-green">{totals.totalHours}</p>
              </div>

              {/* Average duration */}
              <div className="card-spotify">
                <p className="text-spotify-offwhite text-sm mb-2">Avg. Duration</p>
                <p className="text-4xl font-bold text-white">{avgDuration}h</p>
              </div>

              {/* Completion rate */}
              <div className="card-spotify">
                <p className="text-spotify-offwhite text-sm mb-2">Completion Rate</p>
                <p className="text-4xl font-bold text-white">{completionRate}%</p>
              </div>
            </div>

            {/* Language breakdown */}
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-white mb-4">Language Breakdown</h3>
              
              {languageStats.length === 0 ? (
                <div className="card-spotify text-center py-8">
                  <p className="text-spotify-offwhite">No language data yet. Start studying!</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {languageStats.map((stat) => (
                    <div key={stat.language} className="card-spotify">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-lg font-semibold text-white">{stat.language}</h4>
                        <span className="text-spotify-green font-bold">{stat.hours}h</span>
                      </div>
                      
                      <div className="flex justify-between items-center text-sm text-spotify-offwhite mb-2">
                        <span>{stat.count} sessions</span>
                        <span>{Math.round((stat.hours / totals.totalHours) * 100)}% of total</span>
                      </div>
                      
                      {/* Progress bar */}
                      <div className="w-full bg-spotify-lightgray rounded-full h-2">
                        <div
                          className="bg-spotify-green h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(stat.hours / totals.totalHours) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Daily activity (last 7 days) */}
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">Recent Activity (Last 7 Days)</h3>
              
              {dailyStats.length === 0 ? (
                <div className="card-spotify text-center py-8">
                  <p className="text-spotify-offwhite">No recent activity</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {dailyStats.map((stat, index) => (
                    <div key={stat.date} className="card-spotify">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-white font-semibold">
                            {index === 0 ? 'Today' : stat.date}
                          </p>
                          <p className="text-spotify-offwhite text-sm">
                            {stat.count} session{stat.count !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <p className="text-2xl font-bold text-spotify-green">{stat.hours}h</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
