// Standard response helpers for consistent API responses.
// Keeps payload shape predictable and easier to debug on frontend.

export function json(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

export function error(res, statusCode, message, details = null) {
  // Never leak internal stack traces in production.
  json(res, statusCode, { ok: false, message, details });
}
