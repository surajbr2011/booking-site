"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, CalendarCheck, Search } from "lucide-react";
import { useGuestAuth } from "@/lib/guest-auth-context";
import { api, inr, fmtDate } from "@/lib/api";

const STATUS = {
  confirmed: ["Confirmed", "bg-green-100 text-green-700"],
  cancelled: ["Cancelled", "bg-gray-200 text-gray-700"],
  conflict: ["Under review", "bg-amber-100 text-amber-800"],
  pending: ["Awaiting payment", "bg-blue-100 text-blue-700"],
  expired: ["Not completed", "bg-gray-200 text-gray-700"],
};

function BookingCard({ b }) {
  const [label, cls] = STATUS[b.status] || [b.status, "bg-gray-100"];
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
      <div className="flex flex-wrap justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{b.reference}</p>
          <h3 className="font-black text-lg text-[#1e293b]">{b.room_name}</h3>
        </div>
        <span className={`self-start text-xs font-bold px-3 py-1 rounded-full ${cls}`}>{label}</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
        <div><p className="text-gray-500">Check in</p><p className="font-bold">{fmtDate(b.check_in)}</p></div>
        <div><p className="text-gray-500">Check out</p><p className="font-bold">{fmtDate(b.check_out)}</p></div>
        <div><p className="text-gray-500">Guests</p><p className="font-bold">{b.adults + b.children}</p></div>
        <div><p className="text-gray-500">{b.payment_status === "refunded" ? "Refunded" : "Paid"}</p><p className="font-bold">{inr(b.total)}</p></div>
      </div>
    </div>
  );
}

function Lookup() {
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [found, setFound] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(""); setFound(null);
    try {
      const { booking } = await api("bookings/lookup.php", { body: { reference: ref.trim(), email: email.trim() } });
      setFound(booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const field = "h-12 rounded-2xl border border-gray-300 bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e81b0]";
  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="bg-white rounded-3xl p-6 shadow-sm grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3">
        <input className={field} placeholder="Booking reference (EXO-…)" required value={ref} onChange={(e) => setRef(e.target.value)} />
        <input className={field} placeholder="Email used to book" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <button disabled={busy} className="h-12 px-6 rounded-full bg-[#1e81b0] text-white font-bold flex items-center justify-center gap-2">
          {busy ? <Loader2 className="animate-spin" size={18} /> : <><Search size={18} /> Find</>}
        </button>
      </form>
      {error && <p className="text-sm text-red-700 bg-red-50 rounded-2xl p-3">{error}</p>}
      {found && <BookingCard b={found} />}
    </div>
  );
}

export default function AccountPage() {
  const { user, isLoading } = useGuestAuth();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    api("bookings/mine.php").then((d) => setBookings(d.bookings)).catch((e) => setError(e.message));
  }, [user]);

  return (
    <main className="min-h-screen bg-[#A0E0EF] pt-32 pb-20 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-3xl md:text-4xl font-black text-[#1e293b]">{user ? `Hello, ${user.name.split(" ")[0]}` : "Your booking"}</h1>
        {isLoading ? (
          <Loader2 className="animate-spin text-[#1e81b0]" />
        ) : user ? (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#1e293b]">My bookings</h2>
            {error && <p className="text-sm text-red-700">{error}</p>}
            {bookings === null && !error && <Loader2 className="animate-spin text-[#1e81b0]" />}
            {bookings?.length === 0 && (
              <div className="bg-white rounded-3xl p-8 text-center">
                <CalendarCheck className="mx-auto text-[#1e81b0] mb-3" />
                <p className="text-gray-600 mb-4">No bookings yet.</p>
                <Link href="/booking/" className="inline-block bg-[#1e81b0] text-white font-bold px-6 py-3 rounded-full">Book a stay</Link>
              </div>
            )}
            {bookings?.map((b) => <BookingCard key={b.reference} b={b} />)}
          </section>
        ) : (
          <section className="space-y-4">
            <p className="text-gray-700">
              <Link href="/login/" className="font-bold text-[#1e81b0] underline">Sign in</Link> to see all your bookings, or look one up with its reference.
            </p>
            <Lookup />
          </section>
        )}
      </div>
    </main>
  );
}
