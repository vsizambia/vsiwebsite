import crypto from "node:crypto";
import { pool } from "./db";

export const ADMIN_COOKIE = "vsi_admin_session";
export const ADMIN_PENDING_COOKIE = "vsi_admin_2fa_pending";
const IDLE_TIMEOUT_MINUTES = 30;

function sign(value) {
  return crypto.createHmac("sha256", process.env.ADMIN_SESSION_SECRET).update(value).digest("hex");
}
function tokenHash(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function verifySignedToken(token) {
  if (!token || !process.env.ADMIN_SESSION_SECRET) return false;
  const [expires, nonce, signature, extra] = token.split(".");
  if (!expires || !nonce || !signature || extra || !/^\d+$/.test(expires) || !/^[a-f0-9]{32}$/.test(nonce) || Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  const expected = sign(expires + "." + nonce);
  if (signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

// Database-backed API authorization. Middleware signed-cookie checks are navigation-only.
function requestFingerprint(request) {
  const ip = request.headers.get("x-real-ip")?.trim() || "";
  const userAgent = request.headers.get("user-agent") || "";
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!ip || !secret || secret.length < 32 || !userAgent) return null;
  return {
    ipHash: crypto.createHmac("sha256", secret).update(ip).digest("hex"),
    userAgentHash: crypto.createHash("sha256").update(userAgent).digest("hex"),
  };
}

// The browser cookie is not accepted as a bearer credential on its own:
// its server-side record must still be active and match the sign-in network
// and browser fingerprint. The fingerprint is a risk-reduction control, not
// a substitute for MFA or protection of a compromised device.
export async function isAdminAuthenticated(request) {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifySignedToken(token)) return false;
  const fingerprint = requestFingerprint(request);
  if (!fingerprint) return false;
  const result = await pool.query(
    "UPDATE admin_sessions SET last_seen_at = NOW() WHERE token_hash = $1 AND ip_hash = $2 AND user_agent_hash = $3 AND revoked_at IS NULL AND expires_at > NOW() AND last_seen_at > NOW() - ($4 * INTERVAL '1 minute') RETURNING token_hash",
    [tokenHash(token), fingerprint.ipHash, fingerprint.userAgentHash, IDLE_TIMEOUT_MINUTES]
  );
  return result.rowCount === 1;
}

export function isAdminTwoFactorPending(request) {
  return verifySignedToken(request.cookies.get(ADMIN_PENDING_COOKIE)?.value);
}
export function makeSignedToken(maxAgeSeconds) {
  const expires = Math.floor(Date.now() / 1000) + maxAgeSeconds;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = expires + "." + nonce;
  return payload + "." + sign(payload);
}
export async function createAdminSession(token, request, maxAgeSeconds) {
  if (!verifySignedToken(token)) throw new Error("Refusing to store an invalid administrator session token.");
  const ip = request.headers.get("x-real-ip")?.trim() || "";
  const userAgent = request.headers.get("user-agent") || "";
  const secret = process.env.ADMIN_SESSION_SECRET;
  const ipHash = ip ? crypto.createHmac("sha256", secret).update(ip).digest("hex") : null;
  const userAgentHash = userAgent ? crypto.createHash("sha256").update(userAgent).digest("hex") : null;
  await pool.query(
    "INSERT INTO admin_sessions (token_hash, ip_hash, user_agent_hash, expires_at) VALUES ($1, $2, $3, NOW() + ($4 * INTERVAL '1 second'))",
    [tokenHash(token), ipHash, userAgentHash, maxAgeSeconds]
  );
}
export async function revokeAdminSession(request) {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return;
  await pool.query("UPDATE admin_sessions SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL", [tokenHash(token)]);
}

export function validAdminPassword(password) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string" || password.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(password), Buffer.from(expected));
}
