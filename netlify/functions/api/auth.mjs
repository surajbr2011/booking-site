import crypto from "node:crypto";
import { fail } from "./http.mjs";

const COOKIE = "exo_session";
const MAX_AGE = 30 * 24 * 3600; // 30 days

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ random characters)");
  return s;
}
const b64u = (buf) => Buffer.from(buf).toString("base64url");

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${b64u(salt)}$${b64u(hash)}`;
}
export function verifyPassword(pw, stored) {
  const [alg, salt, hash] = String(stored || "").split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64url");
  const got = crypto.scryptSync(pw, Buffer.from(salt, "base64url"), want.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(want, got);
}

/** Signed, httpOnly session cookie (no server-side session store needed). */
export function sessionCookie(userId, req) {
  const payload = b64u(JSON.stringify({ uid: String(userId), exp: Math.floor(Date.now() / 1000) + MAX_AGE }));
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
  return cookieString(`${payload}.${sig}`, MAX_AGE, req);
}
export const clearCookie = (req) => cookieString("", 0, req);

function cookieString(value, maxAge, req) {
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

export function sessionUserId(req) {
  const raw = (req.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return null;
  const [payload, sig] = raw.slice(COOKIE.length + 1).split(".");
  if (!payload || !sig) return null;
  const want = crypto.createHmac("sha256", secret()).update(payload).digest();
  const got = Buffer.from(sig, "base64url");
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  try {
    const { uid, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return exp > Date.now() / 1000 ? uid : null;
  } catch {
    return null;
  }
}

export const publicUser = (u) => (u ? { id: String(u._id), name: u.name, email: u.email, phone: u.phone || null, created_at: u.createdAt } : null);

export async function currentUser(db, req) {
  const uid = sessionUserId(req);
  if (!uid) return null;
  const { ObjectId } = await import("mongodb");
  if (!ObjectId.isValid(uid)) return null;
  return db.collection("users").findOne({ _id: new ObjectId(uid) });
}
export async function requireUser(db, req) {
  const u = await currentUser(db, req);
  if (!u) fail(401, "Please sign in");
  return u;
}
