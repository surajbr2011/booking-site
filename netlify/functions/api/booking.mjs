import crypto from "node:crypto";
import cfg from "../../../booking.config.mjs";
import { fail, int, isoDate, todayIST, addMonths, nightsBetween } from "./http.mjs";
import { sendMail } from "./mail.mjs";

export class Unavailable extends Error {}

export function getRoom(id) {
  const r = cfg.rooms[id];
  if (!r) return null;
  return { id: Number(id), name: r.name, ratePaise: Math.round(Number(r.rate || 0) * 100), units: Number(r.units ?? 1), maxGuests: Number(r.maxGuests ?? 3), open: r.open !== false };
}

/** Validate dates/guests and price a stay (prices in paise). */
export function buildQuote(input) {
  const roomId = int(input, "room_id", 1, 1000);
  const checkIn = isoDate(input, "check_in");
  const checkOut = isoDate(input, "check_out");
  const adults = int(input, "adults", 1, 20, 2);
  const children = int(input, "children", 0, 20, 0);

  const today = todayIST();
  if (checkIn < today) fail(400, "Check-in date cannot be in the past");
  if (checkIn > addMonths(today, cfg.bookAheadMonths)) fail(400, `Bookings open up to ${cfg.bookAheadMonths} months ahead`);
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) fail(400, "Check-out must be after check-in");
  if (nights > cfg.maxNights) fail(400, `For stays longer than ${cfg.maxNights} nights please contact us`);

  const room = getRoom(roomId);
  if (!room || !room.open) fail(404, "This room is not available for booking");
  if (adults + children > room.maxGuests) fail(400, `This room fits up to ${room.maxGuests} guests`);
  if (room.ratePaise <= 0) fail(409, "Online booking for this room is not open yet. Please contact the resort.");

  const subtotal = room.ratePaise * nights;
  const tax = Math.round((subtotal * Number(cfg.taxPercent || 0)) / 100);
  return { room, roomId, checkIn, checkOut, nights, adults, children, ratePaise: room.ratePaise, subtotalPaise: subtotal, taxPaise: tax, totalPaise: subtotal + tax };
}

export const publicQuote = (q) => ({
  room_id: q.roomId,
  room_name: q.room.name,
  check_in: q.checkIn,
  check_out: q.checkOut,
  nights: q.nights,
  adults: q.adults,
  children: q.children,
  rate_per_night: q.ratePaise / 100,
  subtotal: q.subtotalPaise / 100,
  tax_percent: Number(cfg.taxPercent || 0),
  tax: q.taxPaise / 100,
  total: q.totalPaise / 100,
  currency: "INR",
});

/** Bookings that occupy a room for the range: confirmed, or pending with a live hold. */
export const overlapFilter = (roomId, checkIn, checkOut, excludeId) => ({
  roomId,
  checkIn: { $lt: checkOut },
  checkOut: { $gt: checkIn },
  $or: [{ status: "confirmed" }, { status: "pending", holdExpiresAt: { $gt: new Date() } }],
  ...(excludeId ? { _id: { $ne: excludeId } } : {}),
});

/**
 * Run fn inside a transaction that first writes the room's lock document.
 * Two transactions for the same room conflict on that write, so MongoDB makes one retry
 * after the other commits — the retry then sees the new booking. No double booking.
 */
export async function withRoomLock(client, db, roomId, fn) {
  const session = client.startSession();
  try {
    let out;
    await session.withTransaction(async () => {
      await db.collection("roomlocks").updateOne({ _id: roomId }, { $inc: { v: 1 } }, { upsert: true, session });
      out = await fn(session);
    }, { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
    return out;
  } finally {
    await session.endSession();
  }
}

export async function isAvailable(db, room, checkIn, checkOut, { session, excludeId } = {}) {
  const taken = await db.collection("bookings").countDocuments(overlapFilter(room.id, checkIn, checkOut, excludeId), { session });
  return taken < room.units;
}

export const newReference = () => `EXO-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

export function publicBooking(b) {
  return {
    reference: b.reference,
    room_id: b.roomId,
    room_name: b.roomName,
    check_in: b.checkIn,
    check_out: b.checkOut,
    nights: b.nights,
    adults: b.adults,
    children: b.children,
    guest_name: b.guestName,
    guest_email: b.guestEmail,
    guest_phone: b.guestPhone,
    special_requests: b.specialRequests || null,
    rate_per_night: b.ratePaise / 100,
    subtotal: b.subtotalPaise / 100,
    tax: b.taxPaise / 100,
    total: b.totalPaise / 100,
    currency: "INR",
    status: b.status,
    payment_status: b.paymentStatus,
    paid_at: b.paidAt || null,
    created_at: b.createdAt,
  };
}

/** Mark a booking paid (idempotent). Confirms it, or flags 'conflict' if the room was taken meanwhile. */
export async function markPaid(client, db, orderId, paymentId, amountPaise = -1) {
  const col = db.collection("bookings");
  const first = await col.findOne({ razorpayOrderId: orderId });
  if (!first) return null;
  if (first.paymentStatus === "paid") return first;

  const room = getRoom(first.roomId) || { id: first.roomId, units: 1 };
  let changed = false;
  await withRoomLock(client, db, first.roomId, async (session) => {
    const b = await col.findOne({ _id: first._id }, { session });
    if (b.paymentStatus === "paid") return;
    let status = "conflict";
    let note = null;
    if (amountPaise >= 0 && amountPaise !== b.totalPaise) {
      note = `Paid amount ${amountPaise / 100} did not match booking total ${b.totalPaise / 100}.`;
    } else if (["pending", "expired"].includes(b.status) && (await isAvailable(db, room, b.checkIn, b.checkOut, { session, excludeId: b._id }))) {
      status = "confirmed";
    } else {
      note = "Payment received after the hold expired and the room was taken — refund from the Razorpay dashboard or move the guest.";
    }
    await col.updateOne(
      { _id: b._id },
      { $set: { paymentStatus: "paid", razorpayPaymentId: paymentId, paidAt: new Date(), status, ...(note ? { note } : {}), updatedAt: new Date() } },
      { session }
    );
    changed = true;
  });
  const b = await col.findOne({ _id: first._id });
  if (changed) await notifyPaid(b);
  return b;
}

const fmt = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export async function notifyPaid(b) {
  const name = cfg.resortName;
  const lines = [
    `Booking reference: ${b.reference}`,
    `Room: ${b.roomName}`,
    `Check-in: ${fmt(b.checkIn)} (from 12:00 pm)`,
    `Check-out: ${fmt(b.checkOut)} (by 11:00 am)`,
    `Nights: ${b.nights}   Guests: ${b.adults} adult(s), ${b.children} child(ren)`,
    `Amount paid: INR ${(b.totalPaise / 100).toFixed(2)}`,
  ].join("\n");
  const site = process.env.SITE_URL || process.env.URL || "";
  const jobs = [];
  if (b.status === "confirmed") {
    jobs.push(sendMail(b.guestEmail, `Your stay at ${name} is confirmed — ${b.reference}`,
      `Dear ${b.guestName},\n\nThank you for booking with ${name}. Your stay is confirmed.\n\n${lines}\n\nWe look forward to welcoming you.\n\n${name}\n${site}`));
  }
  const flag = b.status === "confirmed" ? "NEW BOOKING" : "ACTION NEEDED";
  jobs.push(sendMail(process.env.RESORT_EMAIL, `[${flag}] ${b.reference} — ${b.guestName}`,
    `${lines}\n\nGuest: ${b.guestName} / ${b.guestEmail} / ${b.guestPhone}\nRequests: ${b.specialRequests || "-"}\nRazorpay payment: ${b.razorpayPaymentId}\n${b.note ? `Note: ${b.note}\n` : ""}`));
  await Promise.all(jobs);
}
