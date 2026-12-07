// Exotica Agonda booking API — Netlify Function served at /api/*
import cfg from "../../../booking.config.mjs";
import { HttpError, fail, json, checkOrigin, readBody, str, email, phone, password, clientIp } from "./http.mjs";
import { getDb, throttleCheck, throttleFail, throttleClear } from "./db.mjs";
import { hashPassword, verifyPassword, sessionCookie, clearCookie, currentUser, requireUser, publicUser } from "./auth.mjs";
import { createOrder, verifyPaymentSignature, verifyWebhookSignature } from "./razorpay.mjs";
import { sendMail } from "./mail.mjs";
import { buildQuote, publicQuote, getRoom, isAvailable, withRoomLock, Unavailable, newReference, publicBooking, markPaid } from "./booking.mjs";

const routes = {
  "GET rooms": async () => ({
    rooms: Object.keys(cfg.rooms)
      .map(getRoom)
      .filter((r) => r.open)
      .map((r) => ({ id: r.id, name: r.name, max_guests: r.maxGuests, bookable: r.ratePaise > 0 })),
  }),

  "POST quote": async ({ db, body }) => {
    const q = buildQuote(body);
    return { quote: publicQuote(q), available: await isAvailable(db, q.room, q.checkIn, q.checkOut) };
  },

  /* ---------- guest accounts ---------- */
  "POST auth/register": async ({ req, db, body, ip }) => {
    const name = str(body, "name", 120);
    const mail = email(body);
    const tel = phone(body, "phone", false);
    const pw = password(body);
    if (pw.length < 8) fail(400, "Password must be at least 8 characters");
    if (!(await throttleCheck(db, "register", ip, ip, { perKey: 10 }))) fail(429, "Too many attempts. Please wait 15 minutes.");
    const users = db.collection("users");
    if (await users.findOne({ email: mail })) {
      await throttleFail(db, "register", ip, ip);
      fail(409, "An account with this email already exists. Please sign in.");
    }
    const { insertedId } = await users.insertOne({ name, email: mail, phone: tel || null, passwordHash: hashPassword(pw), createdAt: new Date() });
    await db.collection("bookings").updateMany({ userId: null, guestEmail: mail }, { $set: { userId: insertedId } });
    const user = await users.findOne({ _id: insertedId });
    return [{ user: publicUser(user) }, 201, { "Set-Cookie": sessionCookie(insertedId, req) }];
  },

  "POST auth/login": async ({ req, db, body, ip }) => {
    const mail = email(body);
    const pw = password(body);
    if (!(await throttleCheck(db, "login", mail, ip))) fail(429, "Too many attempts. Please wait 15 minutes and try again.");
    const user = await db.collection("users").findOne({ email: mail });
    if (!user || !verifyPassword(pw, user.passwordHash)) {
      await throttleFail(db, "login", mail, ip);
      fail(401, "Incorrect email or password");
    }
    await throttleClear(db, "login", mail);
    return [{ user: publicUser(user) }, 200, { "Set-Cookie": sessionCookie(user._id, req) }];
  },

  "POST auth/logout": async ({ req }) => [{ ok: true }, 200, { "Set-Cookie": clearCookie(req) }],

  "GET auth/me": async ({ req, db }) => ({ user: publicUser(await currentUser(db, req)) }),

  /* ---------- bookings ---------- */
  "POST bookings/create": async ({ req, client, db, body }) => {
    const q = buildQuote(body);
    const guestName = str(body, "name", 120);
    const guestEmail = email(body);
    const guestPhone = phone(body, "phone", true);
    const specialRequests = str(body, "special_requests", 1000, false);
    const user = await currentUser(db, req);
    const col = db.collection("bookings");

    const recent = await col.countDocuments({ guestEmail, status: "pending", createdAt: { $gt: new Date(Date.now() - 3600e3) } });
    if (recent >= 5) fail(429, "Too many unfinished bookings. Please complete payment or try again later.");

    const now = new Date();
    const doc = {
      reference: newReference(),
      userId: user?._id || null,
      roomId: q.roomId,
      roomName: q.room.name,
      checkIn: q.checkIn,
      checkOut: q.checkOut,
      nights: q.nights,
      adults: q.adults,
      children: q.children,
      guestName,
      guestEmail,
      guestPhone,
      specialRequests: specialRequests || null,
      ratePaise: q.ratePaise,
      subtotalPaise: q.subtotalPaise,
      taxPaise: q.taxPaise,
      totalPaise: q.totalPaise,
      status: "pending",
      paymentStatus: "unpaid",
      holdExpiresAt: new Date(now.getTime() + cfg.holdMinutes * 60000),
      razorpayOrderId: null,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await withRoomLock(client, db, q.roomId, async (session) => {
        if (!(await isAvailable(db, q.room, q.checkIn, q.checkOut, { session }))) throw new Unavailable();
        await col.insertOne(doc, { session });
      });
    } catch (e) {
      if (e instanceof Unavailable) fail(409, "Sorry, this room is no longer available for those dates. Please choose other dates.");
      throw e;
    }

    let order;
    try {
      order = await createOrder(q.totalPaise, doc.reference, { booking_reference: doc.reference, room: q.room.name, dates: `${q.checkIn} to ${q.checkOut}` });
    } catch (e) {
      console.error(e.message);
      await col.updateOne({ _id: doc._id }, { $set: { status: "expired", holdExpiresAt: new Date() } });
      fail(502, "Payment gateway is not reachable right now. Please try again in a few minutes.");
    }
    await col.updateOne({ _id: doc._id }, { $set: { razorpayOrderId: order.id } });
    return [{
      booking: publicBooking(doc),
      hold_minutes: cfg.holdMinutes,
      razorpay: {
        key: process.env.RAZORPAY_KEY_ID,
        order_id: order.id,
        amount: q.totalPaise,
        currency: "INR",
        name: cfg.resortName,
        description: `${q.room.name} · ${q.nights} night(s)`,
        prefill: { name: guestName, email: guestEmail, contact: guestPhone },
      },
    }, 201];
  },

  "POST bookings/verify": async ({ client, db, body }) => {
    const orderId = str(body, "razorpay_order_id", 64);
    const paymentId = str(body, "razorpay_payment_id", 64);
    const signature = str(body, "razorpay_signature", 128);
    if (!verifyPaymentSignature(orderId, paymentId, signature)) fail(400, "Payment could not be verified");
    const b = await markPaid(client, db, orderId, paymentId);
    if (!b) fail(404, "Booking not found");
    return { booking: publicBooking(b) };
  },

  "POST bookings/release": async ({ db, body }) => {
    const orderId = str(body, "order_id", 64);
    await db.collection("bookings").updateOne(
      { razorpayOrderId: orderId, status: "pending", paymentStatus: { $in: ["unpaid", "failed"] } },
      { $set: { status: "expired", holdExpiresAt: new Date(), updatedAt: new Date() } }
    );
    return { ok: true };
  },

  "POST bookings/lookup": async ({ db, body, ip }) => {
    const reference = str(body, "reference", 20).toUpperCase();
    const mail = email(body);
    if (!(await throttleCheck(db, "lookup", ip, ip, { perKey: 10 }))) fail(429, "Too many attempts. Please wait 15 minutes.");
    const b = await db.collection("bookings").findOne({ reference });
    if (!b || b.guestEmail !== mail) {
      await throttleFail(db, "lookup", ip, ip);
      fail(404, "No booking found for that reference and email");
    }
    return { booking: publicBooking(b) };
  },

  "GET bookings/mine": async ({ req, db }) => {
    const u = await requireUser(db, req);
    const rows = await db
      .collection("bookings")
      .find({ $or: [{ userId: u._id }, { guestEmail: u.email }], paymentStatus: { $in: ["paid", "refunded"] } })
      .sort({ checkIn: -1 })
      .limit(200)
      .toArray();
    return { bookings: rows.map(publicBooking) };
  },

  /* ---------- contact ---------- */
  "POST contact": async ({ db, body, ip }) => {
    if (body.website) return { ok: true }; // honeypot
    const name = str(body, "name", 120);
    const mail = email(body);
    const tel = phone(body, "phone", false);
    const subject = str(body, "subject", 200, false);
    const message = str(body, "message", 5000);
    if (!(await throttleCheck(db, "contact", ip, ip, { perKey: 5, minutes: 60 }))) fail(429, "Too many messages. Please try again later.");
    await throttleFail(db, "contact", ip, ip);
    await db.collection("contacts").insertOne({ name, email: mail, phone: tel || null, subject: subject || null, message, ip, createdAt: new Date() });
    await sendMail(process.env.RESORT_EMAIL, `Website enquiry: ${subject || name}`, `From: ${name} <${mail}>${tel ? ` / ${tel}` : ""}\n\n${message}`);
    return { ok: true };
  },
};

async function webhook(req) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature"))) fail(400, "Invalid signature");
  let evt;
  try { evt = JSON.parse(raw); } catch { fail(400, "Bad payload"); }
  const { client, db } = await getDb();
  const p = evt?.payload?.payment?.entity || {};
  if (["payment.captured", "order.paid"].includes(evt.event)) {
    const orderId = p.order_id || evt?.payload?.order?.entity?.id;
    if (orderId && p.id) await markPaid(client, db, orderId, p.id, Number.isInteger(p.amount) ? p.amount : -1);
  } else if (evt.event === "payment.failed" && p.order_id) {
    await db.collection("bookings").updateOne({ razorpayOrderId: p.order_id, paymentStatus: "unpaid" }, { $set: { paymentStatus: "failed" } });
  }
  return json({ ok: true });
}

export default async (req, context) => {
  try {
    const path = new URL(req.url).pathname.replace(/^\/(\.netlify\/functions\/)?api\/?/, "").replace(/\/$/, "");
    if (req.method === "POST" && path === "payments/webhook") return await webhook(req);
    const route = routes[`${req.method} ${path}`];
    if (!route) {
      const known = Object.keys(routes).some((k) => k.endsWith(` ${path}`));
      return json({ error: known ? "Method not allowed" : "Not found" }, known ? 405 : 404);
    }
    if (req.method !== "GET") checkOrigin(req);
    const body = req.method === "POST" ? await readBody(req) : {};
    const { client, db } = await getDb();
    const out = await route({ req, client, db, body, ip: clientIp(req, context) });
    return Array.isArray(out) ? json(out[0], out[1], out[2]) : json(out);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error("[api]", e);
    return json({ error: "Server error. Please try again." }, 500);
  }
};

export const config = { path: ["/api/*"] };
