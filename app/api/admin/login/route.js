import { NextResponse } from "next/server";
import { ADMIN_COOKIE, ADMIN_PENDING_COOKIE, createAdminSession, isAdminTwoFactorPending, makeSignedToken, revokeAdminSession, validAdminPassword } from "../../../../lib/admin-auth";
import { getAdminTotpSecret, verifyTotp } from "../../../../lib/totp";
import { pool } from "../../../../lib/db";
import crypto from "node:crypto";

const MAX_AGE = 60 * 60 * 4;
const PENDING_AGE = 5 * 60;
const LOGIN_WINDOW_SECONDS = 10 * 60;
const MAX_FAILED_ATTEMPTS = 5;
const MAX_BODY_BYTES = 4096;
const json = (body, status=200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function requestIp(request) {
  return request.headers.get("x-real-ip")?.trim() || "";
}
function hashIp(ip) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Admin login throttling is not configured.");
  return crypto.createHmac("sha256", secret).update(ip).digest("hex");
}
function clearCookie(response, name) {
  response.cookies.set(name, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}

export async function POST(request) {
  const totpSecret = getAdminTotpSecret();
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32 || !totpSecret) {
    return json({ error: "Admin authenticator is not configured yet." }, 503);
  }
  const ip = requestIp(request);
  if (!ip) return json({ error: "Admin sign-in is temporarily unavailable. Please try again." }, 503);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) return json({ error: "The sign-in request is too large." }, 413);
  let rawBody;
  try { rawBody = await request.text(); }
  catch { return json({ error: "Please provide your password and current authenticator code." }, 400); }
  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) return json({ error: "The sign-in request is too large." }, 413);

  let body;
  try { body = JSON.parse(rawBody); }
  catch { return json({ error: "Please provide your password and current authenticator code." }, 400); }

  const normalizedTotpSecret = String(totpSecret).replace(/\s+/g, "").replace(/=+$/g, "").toUpperCase();
  if (!/^[A-Z2-7]+$/.test(normalizedTotpSecret) || normalizedTotpSecret.length < 16) {
    return json({ error: "The server's ADMIN_TOTP_SECRET is not a valid Base32 setup key. Correct the Production value in Vercel and redeploy before trying again." }, 503);
  }

  const code = typeof body?.code === "string" ? body.code.replace(/\s+/g, "") : "";
  const password = body?.password;
  const ipHash = hashIp(ip);
  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    // Serialize attempts per client IP so concurrent requests cannot race the limit.
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [ipHash]);
    await client.query("DELETE FROM admin_login_attempts WHERE created_at < NOW() - INTERVAL '1 hour'");
    const recent = await client.query(
      "SELECT COUNT(*)::int AS count FROM admin_login_attempts WHERE ip_hash=$1 AND created_at >= NOW() - ($2 * INTERVAL '1 second')",
      [ipHash, LOGIN_WINDOW_SECONDS]
    );
    if (recent.rows[0].count >= MAX_FAILED_ATTEMPTS) {
      await client.query("ROLLBACK");
      return json({ error: "Too many unsuccessful sign-in attempts. Please try again later." }, 429);
    }

    if (!code) {
      if (!validAdminPassword(password)) {
        await client.query("INSERT INTO admin_login_attempts (ip_hash) VALUES ($1)", [ipHash]);
        await client.query("COMMIT");
        return json({ error: "Incorrect password." }, 401);
      }
      const response = json({ ok: true, requiresAuthenticator: true });
      response.cookies.set(ADMIN_PENDING_COOKIE, makeSignedToken(PENDING_AGE), {
        httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: PENDING_AGE
      });
      await client.query("COMMIT");
      return response;
    }

    if (!isAdminTwoFactorPending(request)) {
      await client.query("INSERT INTO admin_login_attempts (ip_hash) VALUES ($1)", [ipHash]);
      await client.query("COMMIT");
      return json({ error: "Your sign-in session has expired. Please return to the password step and sign in again." }, 401);
    }
    if (!verifyTotp(totpSecret, code)) {
      await client.query("INSERT INTO admin_login_attempts (ip_hash) VALUES ($1)", [ipHash]);
      await client.query("COMMIT");
      return json({ error: "The authenticator code does not match the current VSI Admin setup key. Check that your app entry was added from the latest setup key, then try the current 6-digit code." }, 401);
    }

    await client.query("DELETE FROM admin_login_attempts WHERE ip_hash=$1", [ipHash]);
    await client.query("COMMIT");
    const sessionToken = makeSignedToken(MAX_AGE);
    await createAdminSession(sessionToken, request, MAX_AGE);
    const response = json({ ok: true, authenticated: true });
    response.cookies.set(ADMIN_COOKIE, sessionToken, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE
    });
    clearCookie(response, ADMIN_PENDING_COOKIE);
    return response;
  } catch (error) {
    if (client) await client.query("ROLLBACK").catch(() => {});
    console.error("Admin login error:", error);
    return json({ error: "Unable to sign in." }, 500);
  } finally {
    client?.release();
  }
}

export async function DELETE(request) {
  try { await revokeAdminSession(request); }
  catch (error) { console.error("Admin session revocation failed:", error); return json({ error: "Unable to securely end the administrator session. Please try again." }, 500); }
  const response = json({ ok: true });
  clearCookie(response, ADMIN_COOKIE);
  clearCookie(response, ADMIN_PENDING_COOKIE);
  return response;
}
