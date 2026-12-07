"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/api";

export default function ContactForm() {
  const searchParams = useSearchParams();
  const roomName = searchParams.get("room");
  const inquiryType = searchParams.get("type"); // "book" | "inquire" | null
  const service = searchParams.get("service"); // e.g. "water sports", "a taxi"

  const SERVICE_TEXT = {
    "water-sports": "I'd like to book water sports. Preferred date, activity and number of people: ",
    taxi: "I'd like to book a taxi. Pickup place, drop place, date/time and number of people: ",
  };

  const defaultInterest = roomName
    ? inquiryType === "book"
      ? `I'd like to book the ${roomName}`
      : `I'd like to inquire about the ${roomName}`
    : SERVICE_TEXT[service] || "";

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    interest: defaultInterest,
    website: "",
  });
  const [phoneError, setPhoneError] = useState(false);

  // Sync with URL params if they change while the component is mounted
  useEffect(() => {
    if (roomName) {
      const interest = inquiryType === "book"
        ? `I'd like to book the ${roomName}`
        : `I'd like to inquire about the ${roomName}`;
      setFormData(prev => ({ ...prev, interest }));
    } else if (SERVICE_TEXT[service]) {
      setFormData(prev => ({ ...prev, interest: SERVICE_TEXT[service] }));
    }
  }, [roomName, inquiryType, service]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "phone") {
      setPhoneError(false);
    }
  };

  const [status, setStatus] = useState({ busy: false, ok: false, error: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const phoneRegex = /^[+]?[\d\s\-().]{7,20}$/;
    if (!phoneRegex.test(formData.phone)) {
      setPhoneError(true);
      return;
    }
    setStatus({ busy: true, ok: false, error: "" });
    try {
      await api("contact", {
        body: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: roomName ? `Enquiry: ${roomName}` : service === "taxi" ? "Taxi booking request" : service === "water-sports" ? "Water sports request" : "Website enquiry",
          message: formData.interest || "(No message)",
          website: formData.website,
        },
      });
      setStatus({ busy: false, ok: true, error: "" });
      setFormData({ name: "", phone: "", email: "", interest: "", website: "" });
    } catch (err) {
      setStatus({ busy: false, ok: false, error: err.message });
    }
  };

  return (
    <div
      className="rounded-3xl p-8 shadow-2xl text-white"
      style={{ backgroundColor: "rgba(14, 120, 170, 0.92)" }}
    >
      <h2 className="text-[28px] font-bold mb-1">
        {inquiryType === "book" ? "Book Your Stay" : inquiryType === "inquire" ? "Inquire Now" : "Contact Us"}
      </h2>
      <p className="text-sm mb-7 opacity-90">
        {roomName
          ? `You&apos;re enquiring about: ${roomName}`
          : "Break the ice! Let us help you out"}
      </p>

      <form className="flex flex-col gap-0" onSubmit={handleSubmit}>
        <div className="border-b border-white/40 pb-3 mb-5">
          <label className="block text-[13.5px] font-medium opacity-90 mb-1">
            What&apos;s your name?*
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-transparent focus:outline-none text-white placeholder:text-white/40 text-[15px]"
            required
          />
        </div>

        <div className="border-b border-white/40 pb-3 mb-1">
          <label className="block text-[13.5px] font-medium opacity-90 mb-1">
            What&apos;s your phone number?*
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full bg-transparent focus:outline-none text-white placeholder:text-white/40 text-[15px]"
            required
          />
        </div>
        {phoneError && (
          <p className="text-[11px] opacity-80 mb-4 mt-1">
            Please enter a valid phone number.
          </p>
        )}
        {!phoneError && <div className="mb-4" />}

        <div className="border-b border-white/40 pb-3 mb-5">
          <label className="block text-[13.5px] font-medium opacity-90 mb-1">
            What&apos;s your email?*
          </label>
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="w-full bg-transparent focus:outline-none text-white placeholder:text-white/40 text-[15px]"
          />
        </div>

        <div className="border-b border-white/40 pb-3 mb-8">
          <label className="block text-[13.5px] font-medium opacity-90 mb-1">
            Describe your interest
          </label>
          <input
            type="text"
            name="interest"
            value={formData.interest}
            onChange={handleChange}
            className="w-full bg-transparent focus:outline-none text-white placeholder:text-white/40 text-[15px]"
          />
        </div>

        <input type="text" name="website" value={formData.website} onChange={handleChange} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        {status.ok && <p role="status" className="mb-4 text-sm font-semibold bg-white/15 rounded-2xl p-3">Thank you — your message has reached the resort. We reply within 24 hours.</p>}
        {status.error && <p role="alert" className="mb-4 text-sm font-semibold bg-red-500/30 rounded-2xl p-3">{status.error}</p>}
        <button
          type="submit"
          disabled={status.busy}
          className="w-full disabled:opacity-60 bg-white text-gray-800 font-semibold py-4 rounded-full hover:shadow-xl hover:-translate-y-0.5 transition-all text-[16px] tracking-wide"
        >
          {status.busy ? "Sending…" : "Submit"}
        </button>
      </form>
    </div>
  );
}
