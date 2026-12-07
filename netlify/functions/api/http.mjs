export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const fail = (status, message) => {
  throw new HttpError(status, message);
};

const baseHeaders = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

export function json(data, status = 200, headers = {}) {
  const h = new Headers({ ...baseHeaders, ...headers });
  return new Response(JSON.stringify(data), { status, headers: h });
}

/** Block cross-site state-changing requests (CSRF). */
export function checkOrigin(req) {
  let origin = req.headers.get("origin") || "";
  if (!origin) {
    const ref = req.headers.get("referer");
    if (ref) {
      try { origin = new URL(ref).origin; } catch { /* ignore */ }
    }
  }
  if (!origin) fail(403, "Missing origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const allowed = new Set([`https://${host}`, `http://${host}`]);
  for (const u of [process.env.SITE_URL, process.env.URL, process.env.DEPLOY_PRIME_URL]) {
    if (!u) continue;
    try {
      const o = new URL(u);
      allowed.add(o.origin);
      const alt = o.hostname.startsWith("www.") ? o.hostname.slice(4) : `www.${o.hostname}`;
      allowed.add(`${o.protocol}//${alt}`);
    } catch { /* ignore */ }
  }
  if (!allowed.has(origin.replace(/\/$/, ""))) fail(403, "Cross-site request blocked");
}

export async function readBody(req) {
  const text = await req.text();
  if (!text) return {};
  try {
    const j = JSON.parse(text);
    if (j && typeof j === "object" && !Array.isArray(j)) return j;
  } catch { /* fallthrough */ }
  fail(400, "Invalid JSON body");
}

/* ---------- validation ---------- */
export function str(src, key, max = 255, required = true) {
  const v = src[key] == null || typeof src[key] === "object" ? "" : String(src[key]).trim();
  if (required && !v) fail(400, `Field '${key}' is required`);
  if (v.length > max) fail(400, `Field '${key}' is too long`);
  return v;
}
export function int(src, key, min, max, def) {
  const raw = src[key];
  if (raw === undefined || raw === null || raw === "") {
    if (def === undefined) fail(400, `Field '${key}' is required`);
    return def;
  }
  const n = Number(raw);
  if (!Number.isInteger(n)) fail(400, `Field '${key}' must be a whole number`);
  if (n < min || n > max) fail(400, `Field '${key}' must be between ${min} and ${max}`);
  return n;
}
export function email(src, key = "email") {
  const v = str(src, key, 190).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) fail(400, "Please enter a valid email address");
  return v;
}
export function phone(src, key = "phone", required = true) {
  const v = str(src, key, 30, required);
  if (v && !/^\+?[0-9 ()-]{7,20}$/.test(v)) fail(400, "Please enter a valid phone number");
  return v;
}
export function isoDate(src, key) {
  const v = str(src, key, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) fail(400, `Field '${key}' must be a date (YYYY-MM-DD)`);
  const d = new Date(`${v}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) fail(400, `Field '${key}' must be a date (YYYY-MM-DD)`);
  return v;
}
export function password(src, key = "password") {
  const v = typeof src[key] === "string" ? src[key] : "";
  if (v.length > 200) fail(400, "Password is too long");
  return v;
}

export const clientIp = (req, context) =>
  (context?.ip || req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for") || "0.0.0.0").split(",")[0].trim().slice(0, 45);

/** Today's date in India as YYYY-MM-DD */
export function todayIST() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}
export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function addMonths(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
}
export const nightsBetween = (a, b) => Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 86400000);
