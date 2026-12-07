// Exotica Agonda — booking settings (not secret). Edit, commit and push: Netlify redeploys.
// Secrets (database, Razorpay, email) go in Netlify → Site configuration → Environment variables.
export default {
  resortName: "Exotica Agonda",

  // Room ids must match src/lib/rooms.js.
  // rate: nightly price in INR (0 = online booking closed for that room)
  // units: how many rooms of this type the resort has
  rooms: {
    1: { name: "Deluxe Garden & Pool View Room", rate: 0, units: 1, maxGuests: 3, open: true },
    2: { name: "Superior King Room with Pool View", rate: 0, units: 1, maxGuests: 3, open: true },
  },

  taxPercent: 0, // e.g. 12 for 12% GST added on top of the rate
  holdMinutes: 15, // room is held this long while the guest pays
  maxNights: 30,
  bookAheadMonths: 18,
};
