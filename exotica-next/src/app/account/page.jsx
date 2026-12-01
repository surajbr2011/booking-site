"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, LogOut, Mail, Phone, Users, BedDouble } from "lucide-react";
import { useGuestAuth } from "@/lib/guest-auth-context";

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";
const fmtMoney = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

const STATUS_STYLES = {
  confirmed: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  cancelled: "bg-red-100 text-red-600",
  completed: "bg-slate-100 text-slate-600",
  paid: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-600",
  refunded: "bg-slate-100 text-slate-600",
};

function Badge({ value, prefix }) {
  const v = String(value || "pending").toLowerCase();
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[v] || "bg-gray-100 text-gray-600"}`}>
      {prefix ? `${prefix}: ` : ""}
      {v}
    </span>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const { guest, isLoading, logout } = useGuestAuth();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoading && !guest) router.replace("/login?next=/account");
  }, [isLoading, guest, router]);

  useEffect(() => {
    if (!guest) return;
    fetch("/api/guest/bookings", { credentials: "same-origin" })
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = await res.json();
        setBookings(data.data || []);
      })
      .catch(() => {
        setError("We couldn't load your bookings right now. Please try again later.");
        setBookings([]);
      });
  }, [guest]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (isLoading || !guest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7f9]">
        <Loader2 className="animate-spin text-[#1e81b0]" size={32} />
      </div>
    );
  }

  return (
    <main className="bg-[#f4f7f9] min-h-screen">
      {/* Banner */}
      <section className="relative h-[300px] flex items-end">
        <Image src="/images/resort/pool-garden-1.webp" alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/30" />
        <div className="relative z-10 max-w-5xl w-full mx-auto px-6 pb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-white/70 text-sm font-semibold uppercase tracking-widest mb-1">My account</p>
            <h1 className="text-3xl md:text-4xl font-black text-white">Hello, {guest.fullName.split(" ")[0]}</h1>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur px-4 h-11 text-white font-bold text-sm transition"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-10 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Profile */}
        <aside className="bg-white rounded-3xl shadow-sm p-6 h-fit space-y-4">
          <h2 className="text-lg font-black text-[#1e293b]">Your details</h2>
          <div className="space-y-3 text-sm text-[#334155]">
            <p className="font-bold text-base">{guest.fullName}</p>
            <p className="flex items-center gap-2 break-all"><Mail size={16} className="text-[#1e81b0] shrink-0" /> {guest.email}</p>
            {guest.phone && <p className="flex items-center gap-2"><Phone size={16} className="text-[#1e81b0] shrink-0" /> {guest.phone}</p>}
          </div>
          <Link
            href="/booking"
            className="block text-center w-full rounded-xl bg-[#1e81b0] hover:bg-[#176a91] text-white font-bold h-11 leading-[44px] transition"
          >
            Book a new stay
          </Link>
        </aside>

        {/* Bookings */}
        <section>
          <h2 className="text-xl font-black text-[#1e293b] mb-4">Your bookings</h2>

          {bookings === null && (
            <div className="bg-white rounded-3xl p-10 flex justify-center"><Loader2 className="animate-spin text-[#1e81b0]" /></div>
          )}

          {error && <p className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">{error}</p>}

          {bookings && bookings.length === 0 && !error && (
            <div className="bg-white rounded-3xl p-10 text-center shadow-sm">
              <BedDouble className="mx-auto text-gray-300 mb-3" size={40} />
              <p className="font-bold text-[#1e293b]">No bookings yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Bookings made with <span className="font-semibold">{guest.email}</span> will show up here.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {bookings?.map((b) => (
              <article key={b.id} className="bg-white rounded-3xl shadow-sm overflow-hidden flex flex-col sm:flex-row">
                <div className="relative sm:w-44 h-36 sm:h-auto shrink-0 bg-gray-100">
                  <Image src={b.roomImage || "/images/resort/deluxe-room-2.webp"} alt={b.roomName} fill className="object-cover" sizes="200px" />
                </div>
                <div className="p-5 flex-1 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-black text-[#1e293b] text-lg">{b.roomName}</h3>
                      <p className="text-xs font-mono text-gray-400">{b.bookingReference}</p>
                    </div>
                    <p className="font-black text-[#1e81b0] text-lg">{fmtMoney(b.totalAmount)}</p>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#475569]">
                    <span className="flex items-center gap-1.5"><CalendarDays size={15} /> {fmtDate(b.checkInDate)} → {fmtDate(b.checkOutDate)}</span>
                    <span className="flex items-center gap-1.5"><Users size={15} /> {b.numberOfGuests} guest{b.numberOfGuests === 1 ? "" : "s"}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge value={b.bookingStatus} />
                    <Badge value={b.paymentStatus} prefix="payment" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
