import jwt from "jsonwebtoken";

// Auth helpers.
// - createToken: issue signed JWT
// - requireAuth: verify Authorization header and return user payload

export function createToken(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET env var");

  // Keep token small: store only necessary fields.
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export function requireAuth(req) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET env var");

  const auth = req.headers.authorization || "";
  const [, token] = auth.split(" ");

  if (!token) {
    const err = new Error("Missing token");
    err.statusCode = 401;
    throw err;
  }

  try {
    // Returns payload we signed (e.g. { userId, email }).
    return jwt.verify(token, secret);
  } catch {
    const err = new Error("Invalid or expired token");
    err.statusCode = 401;
    throw err;
  }
}
