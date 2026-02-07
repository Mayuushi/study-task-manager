import React, { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [email, setEmail] = useState(() => localStorage.getItem("email") || "");

  const value = useMemo(() => ({
    token,
    email,
    isAuthed: Boolean(token),
    login: ({ token, email }) => {
      setToken(token);
      setEmail(email);
      localStorage.setItem("token", token);
      localStorage.setItem("email", email);
    },
    logout: () => {
      setToken("");
      setEmail("");
      localStorage.removeItem("token");
      localStorage.removeItem("email");
    },
  }), [token, email]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
