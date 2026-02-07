import React, { useState } from "react";
import { apiFetch } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const auth = useAuth();
  const nav = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");

    // Client-side validation: check if passwords match
    if (password !== confirmPassword) {
      setErr("Passwords do not match");
      return;
    }

    // Client-side validation: minimum password length
    if (password.length < 8) {
      setErr("Password must be at least 8 characters");
      return;
    }

    setBusy(true);

    try {
      const data = await apiFetch("/api/auth/register", {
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
          <p className="text-spotify-offwhite">Start tracking your study journey</p>
        </div>

        {/* Register card with Spotify-style dark theme */}
        <div className="bg-spotify-gray rounded-lg p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6">Create your account</h2>
          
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
                minLength={8}
                className="input-spotify"
                placeholder="Create a password (min 8 characters)"
                disabled={busy}
              />
            </div>

            {/* Confirm Password input field */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Confirm Password
              </label>
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                required
                minLength={8}
                className="input-spotify"
                placeholder="Re-enter your password"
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
              {busy ? "Creating account..." : "Sign Up"}
            </button>
          </form>

          {/* Terms and conditions notice */}
          <p className="text-xs text-spotify-offwhite text-center mt-4">
            By signing up, you agree to our Terms of Service and Privacy Policy.
          </p>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-spotify-lightgray"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-spotify-gray text-spotify-offwhite">
                Already have an account?
              </span>
            </div>
          </div>

          {/* Login link */}
          <Link
            to="/login"
            className="block text-center text-spotify-green hover:text-spotify-lightgreen font-semibold transition-colors"
          >
            Log in to Study Tracker
          </Link>
        </div>
      </div>
    </div>
  );
}
