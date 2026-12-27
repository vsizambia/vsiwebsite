import crypto from "node:crypto";
import { verifyTotp } from "./totp";
import { safeguardingAdminPool } from "./db";

export const SAFEGUARDING_COOKIE = "vsi_safeguarding_session";
const ROLES = new Set(["safeguarding_lead", "case_officer", "read_only"]);

function sessionKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Admin session secret is not configured.");
  return crypto.createHash("sha256").update(secret + ":vsi-safeguarding-session-v1").digest();
}
function totpKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Admin session secret is not configured.");
  return crypto.createHash("sha256").update(secret + ":vsi-safeguarding-totp-v1").digest();
}
function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
export function hashSafeguardingPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return "scrypt$" + salt + "$" + derived;
}
export function verifySafeguardingPassword(password, stored) {
  if (typeof password !== "string" || typeof stored !== "string") return false;
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt" || !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{128}$/.test(parts[2])) return false;
  const derived = crypto.scryptSync(password, parts[1], 64);
  return safeEqual(derived.toString("hex"), parts[2]);
}
export function encryptSafeguardingTotp(secret) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", totpKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return [iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), encrypted.toString("base64url")].join(".");
}
export function decryptSafeguardingTotp(value) {
  const [ivText, tagText, dataText] = String(value || "").split(".");
  if (!ivText || !tagText || !dataText) throw new Error("Invalid stored authenticator secret.");
  const decipher = crypto.createDecipheriv("aes-256-gcm", totpKey(), Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8");
}
export function generateSafeguardingTotpSecret() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes = crypto.randomBytes(20);
  let bits = "", output = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  for (let i = 0; i < bits.length; i += 5) output += alphabet[parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];
  return output;
}
export function generateTemporaryPassword() {
  return crypto.randomBytes(18).toString("base64url") + "aA7!";
}
export function verifySafeguardingTotp(secret, code) {
  return verifyTotp(secret, code);
}
const SAFEGUARDING_IDLE_MINUTES = 15;
const SAFEGUARDING_ABSOLUTE_SECONDS = 60 * 60 * 4;
function tokenHash(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function sessionFingerprint(request) {
  const ip = request.headers.get("x-real-ip")?.trim() || "";
  const userAgent = request.headers.get("user-agent") || "";
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!ip || !userAgent || !secret || secret.length < 32) return null;
  return {
    ipHash: crypto.createHmac("sha256", secret).update(ip).digest("hex"),
    userAgentHash: crypto.createHash("sha256").update(userAgent).digest("hex"),
  };
}
export async function createSafeguardingSession(user, request) {
  if (!ROLES.has(user.role)) throw new Error("Invalid safeguarding role.");
  const fingerprint = sessionFingerprint(request);
  if (!fingerprint) throw new Error("Safeguarding session fingerprint is unavailable.");
  const token = crypto.randomBytes(32).toString("hex");
  await safeguardingAdminPool.query(
    "INSERT INTO safeguarding_sessions (user_id, token_hash, ip_hash, user_agent_hash, expires_at) VALUES ($1,$2,$3,$4,NOW() + ($5 * INTERVAL '1 second'))",
    [user.id, tokenHash(token), fingerprint.ipHash, fingerprint.userAgentHash, SAFEGUARDING_ABSOLUTE_SECONDS]
  );
  return token;
}
export async function readSafeguardingSession(request) {
  const token = request.cookies.get(SAFEGUARDING_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const fingerprint = sessionFingerprint(request);
  if (!fingerprint) return null;
  const result = await safeguardingAdminPool.query(
    `UPDATE safeguarding_sessions s
        SET last_seen_at=NOW()
       FROM safeguarding_users u
      WHERE s.token_hash=$1
        AND s.user_id=u.id
        AND s.ip_hash=$2
        AND s.user_agent_hash=$3
        AND s.revoked_at IS NULL
        AND s.expires_at>NOW()
        AND s.last_seen_at>NOW()-($4 * INTERVAL '1 minute')
        AND u.active=TRUE
      RETURNING u.id::text AS sub,u.username,u.display_name AS name,u.role,
                EXTRACT(EPOCH FROM s.expires_at)::integer AS exp`,
    [tokenHash(token), fingerprint.ipHash, fingerprint.userAgentHash, SAFEGUARDING_IDLE_MINUTES]
  );
  const session = result.rows[0] || null;
  if (!session || !ROLES.has(session.role)) return null;
  return session;
}
export async function revokeSafeguardingSession(request) {
  const token = request.cookies.get(SAFEGUARDING_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return;
  await safeguardingAdminPool.query(
    "UPDATE safeguarding_sessions SET revoked_at=NOW() WHERE token_hash=$1 AND revoked_at IS NULL",
    [tokenHash(token)]
  );
}
export async function revokeUserSafeguardingSessions(userId) {
  await safeguardingAdminPool.query(
    "UPDATE safeguarding_sessions SET revoked_at=NOW() WHERE user_id=$1 AND revoked_at IS NULL",
    [userId]
  );
}
export async function safeguardingPermission(request, permission) {
  const session = await readSafeguardingSession(request);
  if (!session) return { allowed: false, session: null };
  const allowed = session.role === "safeguarding_lead" ||
    (session.role === "case_officer" && ["read", "write_cases"].includes(permission)) ||
    (session.role === "read_only" && permission === "read");
  return { allowed, session };
}
export function safeguardingRoleLabels(role) {
  return ({ safeguarding_lead: "Safeguarding Lead", case_officer: "Case Officer", read_only: "Read-only Reviewer" })[role] || "Unknown role";
}
