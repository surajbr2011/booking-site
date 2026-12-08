"use client";

import { useState } from "react";
import Link from "next/link";
import { Instagram, Twitter, Facebook, Youtube, Chrome } from "lucide-react";
import Image from "next/image";
import { submitForm } from "@/lib/forms";
import { PHONE_DISPLAY, PHONE_TEL, EMAIL, whatsappLink } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export function Footer() {
  const [enquiry, setEnquiry] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ busy: false, msg: "", ok: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!enquiry.trim()) return;
    setState({ busy: true, msg: "", ok: false });
    try {
      await submitForm("enquiry", { email, message: enquiry });
      setEnquiry("");
      setEmail("");
      setState({ busy: false, msg: "Thanks! We'll reply within 24 hours.", ok: true });
    } catch (err) {
      setState({ busy: false, msg: err.message, ok: false });
    }
  };


  return (
    <footer className="bg-[#F8F6F0]">

      <div className="max-w-[1400px] mx-auto px-6 py-20 flex flex-col lg:flex-row gap-12 lg:gap-8 justify-between">
        
        {/* Stay Connected */}
        <div className="flex flex-col gap-5 max-w-xs">
          <Image
            src="/images/brand/exotica-logo-gold.png"
            alt="The Exotica Agonda by Raghaleela Group"
            width={660}
            height={654}
            sizes="140px"
            className="w-[130px] md:w-[140px] h-auto -mt-2"
          />
          <h4 className="text-xl font-bold text-[#2a303c] mb-1">Stay Connected</h4>
          <p className="text-[15px] text-[#4a5568] leading-snug">
            Val 101/5 - Agonda Beach Rd, Agonda,<br />
            Goa 403702.
          </p>
          <p className="text-[15px] text-[#4a5568]">
            Phone: <a href={`tel:${PHONE_TEL}`} className="hover:text-[#1e81b0]">{PHONE_DISPLAY}</a>
          </p>
          <p className="text-[15px] text-[#4a5568] break-all">
            Email: <a href={`mailto:${EMAIL}`} className="hover:text-[#1e81b0]">{EMAIL}</a>
          </p>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            className="mt-2 self-start inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white text-[14px] font-bold px-4 py-2 rounded-full transition-colors"
          >
            <WhatsAppIcon size={18} /> WhatsApp Enquiry
          </a>
          
          <div className="mt-4">
            <h5 className="font-bold text-[15px] mb-3 text-[#2a303c]">Follow us on social media</h5>
            <div className="flex gap-2.5">
              {[
                { icon: <Instagram key="insta" className="w-4 h-4 text-white" />, href: "https://www.instagram.com" },
                { icon: <Twitter key="twit" className="w-4 h-4 text-white" />, href: "https://twitter.com" },
                { icon: <Facebook key="fb" className="w-4 h-4 text-white" />, href: "https://www.facebook.com" },
                { icon: <Youtube key="yt" className="w-4 h-4 text-white" />, href: "https://www.youtube.com" },
                { icon: <Chrome key="google" className="w-4 h-4 text-white" />, href: "https://www.google.com" }
              ].map((item, idx) => (
                <Link key={idx} href={item.href} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-[#2a303c] rounded-[6px] flex items-center justify-center hover:bg-[#1e81b0] transition-colors">
                  {item.icon}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xl font-bold text-[#2a303c] mb-2">Quick Links</h4>
          <nav className="flex flex-col gap-3.5 mt-1">
            <Link href="#about" className="text-[15px] text-[#4a5568] hover:text-[#1e81b0] transition-colors">About Us</Link>
            <Link href="#room" className="text-[15px] text-[#4a5568] hover:text-[#1e81b0] transition-colors">Rooms</Link>
            <Link href="#attractions" className="text-[15px] text-[#4a5568] hover:text-[#1e81b0] transition-colors">Attractions</Link>
            <Link href="#gallery" className="text-[15px] text-[#4a5568] hover:text-[#1e81b0] transition-colors">Gallery</Link>
            <Link href="#policies" className="text-[15px] text-[#4a5568] hover:text-[#1e81b0] transition-colors">Policies</Link>
          </nav>
        </div>

        {/* On Instagram */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xl font-bold text-[#2a303c] mb-2">On Instagram</h4>
          <div className="grid grid-cols-3 gap-3 mt-1">
            {[
              "/images/resort/pool-closeup-1.webp",
              "/images/resort/cottage-room-1.webp",
              "/images/resort/cottage-verandah-swing.webp",
              "/images/resort/deluxe-room-2.webp",
              "/images/resort/pool-cottages-hero.webp",
              "/images/resort/decor-sailboat.webp"
            ].map((imgUrl, i) => (
              <div key={i} className="relative w-[60px] h-[60px] md:w-[68px] md:h-[68px] rounded-full overflow-hidden shadow-sm">
                <Image src={imgUrl} alt="Resort photo" fill sizes="68px" className="object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Enquiry */}
        <div className="flex flex-col gap-4 w-full md:max-w-xs">
          <h4 className="text-xl font-bold text-[#2a303c] mb-2">Enquiry</h4>
          <div className="mt-1 flex flex-col gap-4">
            <p className="text-[15px] text-[#4a5568]">Get Response Within 24hrs.</p>
            <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
              <input
                type="email"
                placeholder="Your email"
                aria-label="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-gray-300 bg-white placeholder:text-gray-400 text-[15px] focus:outline-none focus:border-[#1e81b0] focus:ring-1 focus:ring-[#1e81b0]"
                required
              />
              <input
                type="text"
                placeholder="Type your question…"
                aria-label="Your enquiry"
                value={enquiry}
                onChange={(e) => setEnquiry(e.target.value)}
                className="w-full px-5 py-3 rounded-full border border-gray-300 bg-white placeholder:text-gray-400 text-[15px] focus:outline-none focus:border-[#1e81b0] focus:ring-1 focus:ring-[#1e81b0]"
                required
              />
              <button
                type="submit"
                disabled={state.busy}
                className="w-full bg-[#1e81b0] disabled:opacity-60 text-white text-[15px] font-medium py-3 rounded-full hover:bg-[#155a7a] transition-colors focus:outline-none"
              >
                {state.busy ? "Sending…" : "Send"}
              </button>
              {state.msg && <p role="status" className={`text-sm ${state.ok ? "text-green-700" : "text-red-700"}`}>{state.msg}</p>}
            </form>
          </div>
        </div>

      </div>
      
      {/* Copyright Bar */}
      <div className="bg-[#2a303c] text-gray-300 pt-3 pb-20 sm:pb-3 px-6 sm:pr-[260px] text-[13px] border-t border-[#3a4150]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center">
          <p>Copyright © The Exotica Agonda {new Date().getFullYear()}. All rights reserved.</p>
          <p>
            Powered by <span className="font-semibold text-white">Trinix IT Solutions Pvt. Ltd.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

