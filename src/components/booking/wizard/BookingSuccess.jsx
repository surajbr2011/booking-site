import Link from "next/link";
import { CheckCircle2, AlertTriangle, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { inr, fmtDate } from "@/lib/api";

const RESORT_PHONE = "+91 8088369946";

export function BookingSuccess({ booking }) {
  const confirmed = booking.status === "confirmed";
  const rows = [
    ["Guest", booking.guest_name],
    ["Room", booking.room_name],
    ["Check in", `${fmtDate(booking.check_in)} · from 12:00 pm`],
    ["Check out", `${fmtDate(booking.check_out)} · by 11:00 am`],
    ["Stay", `${booking.nights} night${booking.nights > 1 ? "s" : ""}, ${booking.adults + booking.children} guest${booking.adults + booking.children > 1 ? "s" : ""}`],
    ["Amount paid", inr(booking.total)],
  ];

  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="max-w-3xl mx-auto">
      <div className="bg-white rounded-[32px] md:rounded-[40px] p-6 sm:p-10 md:p-14 text-center shadow-xl border border-gray-100 mb-6">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${confirmed ? "bg-green-50" : "bg-amber-50"}`}>
          {confirmed ? <CheckCircle2 className="w-11 h-11 text-green-600" /> : <AlertTriangle className="w-11 h-11 text-amber-600" />}
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-[#1e293b] mb-3">
          {confirmed ? "Your stay is confirmed!" : "Payment received — we’ll be in touch"}
        </h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          {confirmed
            ? `A confirmation has been sent to ${booking.guest_email}. We look forward to welcoming you to Exotica Agonda.`
            : "Your payment went through, but the room was taken while you were paying. Our team will contact you shortly to offer other dates or a full refund."}
        </p>

        <div className="bg-[#f8fafc] rounded-3xl p-6 md:p-8 text-left border border-gray-100">
          <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-200/60 gap-4">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Booking reference</span>
            <span className="text-lg font-black text-[#1e81b0]">{booking.reference}</span>
          </div>
          <div className="space-y-3 text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <span className="text-gray-500">{k}</span>
                <span className="text-gray-800 font-bold text-right">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm text-gray-600 flex items-center justify-center gap-2">
          <Phone size={14} /> Questions? Call <a href={`tel:${RESORT_PHONE.replace(/\s/g, "")}`} className="font-bold text-[#1e81b0]">{RESORT_PHONE}</a>
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/account/" className="flex-1 text-center bg-[#1e81b0] text-white py-4 rounded-3xl font-bold">View my bookings</Link>
        <Link href="/" className="flex-1 text-center bg-white border-2 border-gray-200 text-gray-700 py-4 rounded-3xl font-bold">Return to Home</Link>
      </div>
    </motion.div>
  );
}
