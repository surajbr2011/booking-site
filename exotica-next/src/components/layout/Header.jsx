"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { Menu, X, UserRound, ShieldCheck, ChevronDown, LogOut, CalendarCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGuestAuth } from "@/lib/guest-auth-context";

function LoginMenu({ isLightPage }) {
  const { guest, isLoading, logout } = useGuestAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemClass =
    "flex items-center gap-3 px-4 py-3 text-sm font-semibold text-[#1e293b] hover:bg-[#1e81b0]/10 hover:text-[#1e81b0] transition-colors";

  return (
    <div ref={ref} className="relative">
      <button
        suppressHydrationWarning
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "flex items-center gap-2 rounded-full px-4 h-10 text-[14px] font-bold tracking-wide transition-colors border",
          isLightPage
            ? "border-[#1e293b]/20 text-[#1e293b] hover:bg-[#1e293b]/5"
            : "border-white/40 text-white bg-white/10 hover:bg-white/20 backdrop-blur"
        )}
      >
        <UserRound size={16} />
        {isLoading ? "Login" : guest ? guest.fullName.split(" ")[0] : "Login"}
        <ChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            role="menu"
            className="absolute right-0 mt-2 w-60 rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 overflow-hidden py-1"
          >
            {guest ? (
              <>
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-bold text-[#1e293b] truncate">{guest.fullName}</p>
                  <p className="text-xs text-gray-500 truncate">{guest.email}</p>
                </div>
                <Link href="/account" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                  <CalendarCheck size={16} /> My bookings
                </Link>
                <button
                  role="menuitem"
                  className={cn(itemClass, "w-full text-left")}
                  onClick={async () => {
                    setOpen(false);
                    await logout();
                    router.push("/");
                  }}
                >
                  <LogOut size={16} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                  <UserRound size={16} />
                  <span>
                    Guest login
                    <span className="block text-xs font-normal text-gray-500">View and manage your bookings</span>
                  </span>
                </Link>
                <Link href="/login?mode=register" role="menuitem" className={cn(itemClass, "pl-11 py-2 text-[13px]")} onClick={() => setOpen(false)}>
                  Create an account
                </Link>
                <div className="my-1 border-t border-gray-100" />
                <Link href="/admin/login" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
                  <ShieldCheck size={16} />
                  <span>
                    Admin login
                    <span className="block text-xs font-normal text-gray-500">Resort staff only</span>
                  </span>
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = pathname?.startsWith("/admin");
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isLightPageRaw = pathname === "/booking";
  const { guest, logout } = useGuestAuth();

  // Header stays fixed at the top; it turns solid once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (isAdmin) return null;

  const solid = scrolled && !isOpen;
  // Dark text on the solid (white) header and on light pages
  const isLightPage = solid || isLightPageRaw;

  const navClass = (bold) =>
    cn(
      "hover:text-[#1e81b0] transition-colors text-[14px] tracking-wide whitespace-nowrap",
      bold ? "font-bold" : "font-medium",
      isLightPage ? "text-[#1e293b]" : "text-white drop-shadow-sm"
    );

  const close = () => setIsOpen(false);

  return (
    <header suppressHydrationWarning className={cn(
      "fixed top-0 left-0 w-full z-50 transition-all duration-300",
      solid ? "bg-white/95 backdrop-blur-md shadow-[0_2px_20px_rgba(0,0,0,0.08)]" : "bg-transparent",
      isLightPage ? "text-[#1e293b]" : "text-white"
    )}>
      <div className={cn(
        "max-w-[1400px] mx-auto px-4 sm:px-6 flex justify-between items-center transition-all duration-300",
        solid ? "py-2" : "py-4 md:py-6"
      )}>

      <Logo size={solid ? "xs" : "md"} />

      {/* Desktop Navigation */}
      <div className="hidden md:flex items-center gap-6 lg:gap-8">
        <nav className="flex gap-6 lg:gap-8">
          <Link href="/" className={navClass(true)}>Home</Link>
          <Link href="/about" className={navClass()}>About us</Link>
          <Link href="/room" className={navClass()}>Room</Link>
          <Link href="/gallery" className={navClass()}>Gallery</Link>
          <Link href="/attraction" className={navClass()}>Attraction</Link>
          <Link href="/contact" className={navClass()}>Contact Us</Link>
        </nav>
        <LoginMenu isLightPage={isLightPage} />
      </div>

      {/* Mobile Menu Button */}
      <button
        suppressHydrationWarning
        className={cn("md:hidden relative z-[60] p-2 -mr-2", isLightPage && !isOpen ? "text-[#1e293b]" : "text-white")}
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
            className="fixed inset-0 h-[100dvh] bg-black/95 text-white flex flex-col items-center justify-center gap-7 z-[55]"
          >
            <Link href="/" onClick={close} className="text-2xl hover:text-[#1e81b0] transition-colors">Home</Link>
            <Link href="/about" onClick={close} className="text-2xl hover:text-[#1e81b0] transition-colors">About Us</Link>
            <Link href="/room" onClick={close} className="text-2xl hover:text-[#1e81b0] transition-colors">Room</Link>
            <Link href="/gallery" onClick={close} className="text-2xl hover:text-[#1e81b0] transition-colors">Gallery</Link>
            <Link href="/attraction" onClick={close} className="text-2xl hover:text-[#1e81b0] transition-colors">Attraction</Link>
            <Link href="/contact" onClick={close} className="text-2xl hover:text-[#1e81b0] transition-colors">Contact Us</Link>

            <div className="w-40 border-t border-white/20 my-1" />

            {guest ? (
              <>
                <Link href="/account" onClick={close} className="text-xl font-bold hover:text-[#1e81b0] transition-colors">My bookings</Link>
                <button
                  onClick={async () => { close(); await logout(); router.push("/"); }}
                  className="text-lg text-white/70 hover:text-white transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={close} className="text-xl font-bold hover:text-[#1e81b0] transition-colors">Guest login</Link>
                <Link href="/admin/login" onClick={close} className="text-base text-white/60 hover:text-white transition-colors">Admin login</Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
