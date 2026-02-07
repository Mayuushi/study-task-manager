import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Sidebar() {
  const location = useLocation();
  const { email, logout } = useAuth();
  const navigate = useNavigate();

  // Helper function to determine if a link is active
  const isActive = (path) => location.pathname === path;

  // Handle logout with navigation
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    // Sidebar container with Spotify dark gray background
    <aside className="w-64 bg-spotify-gray min-h-screen flex flex-col">
      {/* Brand/Logo section */}
      <div className="p-6 border-b border-spotify-lightgray">
        <h1 className="text-2xl font-bold text-white">Study Tracker</h1>
        <p className="text-xs text-spotify-offwhite mt-1">{email}</p>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 p-4 space-y-2">
        {/* Dashboard link */}
        <Link
          to="/"
          className={`sidebar-link ${isActive("/") ? "active" : ""}`}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <span>Dashboard</span>
        </Link>

        {/* Study Goals link */}
        <Link
          to="/goals"
          className={`sidebar-link ${isActive("/goals") ? "active" : ""}`}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          <span>Study Goals</span>
        </Link>

        {/* Statistics link */}
        <Link
          to="/statistics"
          className={`sidebar-link ${isActive("/statistics") ? "active" : ""}`}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
          </svg>
          <span>Statistics</span>
        </Link>
      </nav>

      {/* Bottom section with logout */}
      <div className="p-4 border-t border-spotify-lightgray">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-md text-spotify-offwhite hover:text-white hover:bg-spotify-lightgray transition-colors w-full"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
          </svg>
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
