import { CalendarCheck, Mail, MessageCircle, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";

// Resort contact details, as listed in the site footer and About page.
const RESORT_WHATSAPP = "918088369946";
const RESORT_PHONE = "+91 8088369946";
const RESORT_EMAIL = "info@exoticaagonda.com";

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "---";

export function BookingSuccess({ formData, selectedRoom, nights, reference }) {
  const guests = Number(formData.guests);
  const message = [
    `Booking request ${reference}`,
    `Room: ${selectedRoom?.title}`,
    `Check in: ${fmt(formData.checkIn)}`,
    `Check out: ${fmt(formData.checkOut)} (${nights} ${nights === 1 ? "night" : "nights"})`,
    `Guests: ${guests}`,
    `Name: ${formData.firstName} ${formData.lastName}`.trim(),
    `Email: ${formData.email}`,
    `Phone: ${formData.phone}`,
  ].join("\n");

  const whatsappUrl = `https://wa.me/${RESORT_WHATSAPP}?text=${encodeURIComponent(message)}`;
  const mailUrl = `mailto:${RESORT_EMAIL}?subject=${encodeURIComponent(`Booking request ${reference} – ${selectedRoom?.title}`)}&body=${encodeURIComponent(message)}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div className="bg-white rounded-[32px] md:rounded-[40px] p-6 sm:p-10 md:p-14 text-center shadow-xl border border-gray-100 mb-8">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-sm">
          <CalendarCheck className="w-10 h-10 text-[#1e81b0]" strokeWidth={2.5} />
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-[#1e293b] mb-3">One last step: send your request</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto font-medium">
          Send these details to the resort on WhatsApp or by email. Our team will reply to confirm availability and the rate for your stay.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 py-4 rounded-3xl font-bold bg-[#25D366] hover:bg-[#1ebe5b] text-white transition-colors"
          >
            <MessageCircle size={20} /> Send on WhatsApp
          </a>
          <a
            href={mailUrl}
            className="flex-1 inline-flex items-center justify-center gap-2 py-4 rounded-3xl font-bold bg-[#1e81b0] hover:bg-[#15648a] text-white transition-colors"
          >
            <Mail size={20} /> Send by Email
          </a>
        </div>

        <div className="bg-[#f8fafc] rounded-3xl p-6 md:p-8 text-left border border-gray-100/50">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200/50 gap-4">
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Your Request</span>
            <span className="text-base md:text-lg font-black text-[#1e81b0]">{reference}</span>
          </div>
          <div className="space-y-3 text-sm">
            {[
              ["Guest", `${formData.firstName} ${formData.lastName}`.trim()],
              ["Room", selectedRoom?.title],
              ["Dates", `${fmt(formData.checkIn)} → ${fmt(formData.checkOut)}`],
              ["Stay", `${nights} ${nights === 1 ? "night" : "nights"}, ${guests} ${guests === 1 ? "guest" : "guests"}`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <span className="text-gray-500 font-medium">{label}</span>
                <span className="text-gray-800 font-bold text-right">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm text-gray-500 flex items-center justify-center gap-2">
          <Phone size={14} /> Prefer to call? <a href={`tel:${RESORT_PHONE.replace(/\s/g, "")}`} className="font-bold text-[#1e81b0]">{RESORT_PHONE}</a>
        </p>
      </div>

      <Button onClick={() => (window.location.href = "/")} className="w-full bg-white border-2 border-gray-200 text-gray-600 py-5 text-lg rounded-3xl hover:bg-gray-50">
        Return to Home
      </Button>
    </motion.div>
  );
}
