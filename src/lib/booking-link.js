// Online booking is handled by the LetsBook booking engine.
export const BOOKING_ENGINE_URL = "https://letsbook.me/booking/666272";

const istToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const plusDays = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** LetsBook URL for the given stay. Missing/invalid dates default to tonight → tomorrow. */
export function bookingUrl({ checkIn, checkOut, adults = 2, children = 0 } = {}) {
  const today = istToday();
  const inDate = isDate(checkIn) && checkIn >= today ? checkIn : today;
  const outDate = isDate(checkOut) && checkOut > inDate ? checkOut : plusDays(inDate, 1);
  const q = new URLSearchParams({
    checkin: inDate,
    checkout: outDate,
    adults: String(Math.max(1, Number(adults) || 2)),
    children: String(Math.max(0, Number(children) || 0)),
  });
  return `${BOOKING_ENGINE_URL}?${q}`;
}

/** Open the booking engine in a new tab (falls back to same tab if pop-ups are blocked). */
export function openBooking(opts) {
  const url = bookingUrl(opts);
  // Note: window.open with "noopener" always returns null, so detach the opener manually.
  const w = window.open(url, "_blank");
  if (w) w.opener = null;
  else window.location.href = url;
}
