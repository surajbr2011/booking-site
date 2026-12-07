"use client";

// Old /booking links now forward to the LetsBook booking engine.
import { useEffect } from "react";
import { bookingUrl, BOOKING_ENGINE_URL } from "@/lib/booking-link";

export default function BookingRedirect() {
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    window.location.replace(
      bookingUrl({
        checkIn: p.get("checkIn") || p.get("checkin"),
        checkOut: p.get("checkOut") || p.get("checkout"),
        adults: p.get("adults"),
        children: p.get("children"),
      })
    );
  }, []);
  return (
    <main className="min-h-screen bg-[#A0E0EF] flex items-center justify-center px-6 text-center">
      <p className="text-[#1e293b] font-semibold">
        Taking you to our booking page… <a className="text-[#1e81b0] underline" href={BOOKING_ENGINE_URL}>Continue</a>
      </p>
    </main>
  );
}
