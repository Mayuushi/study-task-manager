import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// If you're deploying to Vercel, frontend and /api live in same domain,
// so no proxy is required in production.
// For local dev, you can still call /api directly (Vite will serve it only if you run Vercel dev).
export default defineConfig({
  plugins: [react()],
});
