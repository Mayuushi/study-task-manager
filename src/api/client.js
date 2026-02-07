// Minimal API client wrapper around fetch.
// Adds token automatically and provides consistent error handling.

export async function apiFetch(path, { method = "GET", token, body } = {}) {
  const res = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  // Try to parse JSON even for errors.
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.details = data?.details || null;
    throw err;
  }

  return data;
}

// Utility: user local dayKey (YYYY-MM-DD) for timezone-safe per-day grouping.
export function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
