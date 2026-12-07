"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { Menu, X, UserCircle, LogOut, CalendarCheck } from "lucide-react";
import { useGuestAuth } from "@/lib/guest-auth-context";
import { motion, AnimatePresence } from "framer-motion";

const NAV = [
  { href: "/", label: "Home", mobile: "Home" },
  { href: "/about", label: "About us", mobile: "About Us" },
  { href: "/room", label: "Room", mobile: "Room" },
  { href: "/gallery", label: "Gallery", mobile: "Gallery" },
  { href: "/attraction", label: "Attraction", mobile: "Attraction" },
  { href: "/contact", label: "Contact Us", mobile: "Contact Us" },
];

export function Header() {
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const isAdmin = pathname?.startsWith("/admin");
  const { user, logout } = useGuestAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isLightPage = ["/booking", "/login", "/account"].includes(pathname);

  // Header stays fixed at the top; it turns solid once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu when the page changes
  useEffect(() => {
    setIsOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Stop the page scrolling behind the open mobile menu
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (isAdmin) return null;

  const solid = scrolled && !isOpen;
  const darkText = solid || isLightPage;

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <header
      className={cn(
        "fixed top-0 left-0 w-full z-50 transition-all duration-300",
        solid ? "bg-white/95 backdrop-blur-md shadow-[0_2px_20px_rgba(0,0,0,0.08)]" : "bg-transparent"
      )}
    >
      <div
        className={cn(
          "max-w-[1400px] mx-auto px-4 sm:px-6 flex justify-between items-center transition-all duration-300",
          solid ? "py-2" : "py-4 md:py-6"
        )}
      >
        <Logo size={solid ? "xs" : "md"} />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-5 lg:gap-8 ml-auto mr-6 lg:mr-10">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "transition-colors text-[14px] tracking-wide whitespace-nowrap hover:text-[#1e81b0]",
                isActive(item.href) ? "font-bold" : "font-medium",
                darkText ? "text-[#1e293b]" : "text-white drop-shadow-sm",
                isActive(item.href) && solid && "text-[#1e81b0]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <div className="relative">
            {user ? (
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                className={cn("flex items-center gap-2 text-[14px] font-semibold", darkText ? "text-[#1e293b]" : "text-white drop-shadow-sm")}
              >
                <UserCircle size={22} /> <span className="max-w-[110px] truncate">{user.name.split(" ")[0]}</span>
              </button>
            ) : (
              <Link href="/login/" className={cn("flex items-center gap-2 text-[14px] font-semibold hover:text-[#1e81b0]", darkText ? "text-[#1e293b]" : "text-white drop-shadow-sm")}>
                <UserCircle size={22} /> Sign in
              </Link>
            )}
            {user && menuOpen && (
              <div className="absolute right-0 mt-3 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 text-sm text-[#1e293b]">
                <Link href="/account/" className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50"><CalendarCheck size={16} /> My bookings</Link>
                <button type="button" onClick={() => { setMenuOpen(false); logout(); }} className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-red-600"><LogOut size={16} /> Sign out</button>
              </div>
            )}
          </div>
          <Link href="/booking/" className="bg-[#1e81b0] hover:bg-[#15648a] text-white text-[14px] font-bold px-5 py-2.5 rounded-full shadow-md transition-colors">
            Book Now
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className={cn(
            "md:hidden relative z-[60] p-2 -mr-2 transition-colors",
            isOpen ? "text-white" : darkText ? "text-[#1e293b]" : "text-white"
          )}
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 h-[100dvh] bg-black/95 text-white flex flex-col items-center justify-center gap-8 z-[55]"
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn("text-2xl hover:text-[#1e81b0] transition-colors", isActive(item.href) && "text-[#7dd3fc]")}
              >
                {item.mobile}
              </Link>
            ))}
            <Link href={user ? "/account/" : "/login/"} onClick={() => setIsOpen(false)} className="text-2xl hover:text-[#1e81b0]">
              {user ? "My Bookings" : "Sign In"}
            </Link>
            {user && (
              <button type="button" onClick={() => { setIsOpen(false); logout(); }} className="text-lg text-white/70">Sign out</button>
            )}
            <Link href="/booking/" onClick={() => setIsOpen(false)} className="mt-2 bg-[#1e81b0] text-white text-xl font-bold px-10 py-3 rounded-full">
              Book Now
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
