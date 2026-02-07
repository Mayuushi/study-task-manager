import React, { useState } from "react";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const auth = useAuth();
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);

    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });

      auth.login({ token: data.token, email: data.user.email });
      nav("/", { replace: true });
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    // Main container with Spotify dark background and centered content
    <div className="min-h-screen bg-spotify-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Study Tracker</h1>
          <p className="text-spotify-offwhite">Track your study sessions efficiently</p>
        </div>

        {/* Login card with Spotify-style dark theme */}
        <div className="bg-spotify-gray rounded-lg p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Log in to your account</h2>
          
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Email input field */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Email address
              </label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                className="input-spotify"
                placeholder="Enter your email"
                disabled={busy}
              />
            </div>

            {/* Password input field */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Password
              </label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                required
                className="input-spotify"
                placeholder="Enter your password"
                disabled={busy}
              />
            </div>

            {/* Error message display */}
            {err && (
              <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
                {err}
              </div>
            )}

            {/* Submit button with Spotify green */}
            <button
              type="submit"
              disabled={busy}
              className="btn-spotify w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? "Logging in..." : "Log In"}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-spotify-lightgray"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-spotify-gray text-spotify-offwhite">
                Don't have an account?
              </span>
            </div>
          </div>

          {/* Register link */}
          <Link
            to="/register"
            className="block text-center text-spotify-green hover:text-spotify-lightgreen font-semibold transition-colors"
          >
            Sign up for Study Tracker
          </Link>
        </div>
      </div>
    </div>
  );
}
