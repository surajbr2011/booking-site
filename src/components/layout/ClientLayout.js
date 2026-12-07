"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { usePathname } from "next/navigation";
import { GuestAuthProvider } from "@/lib/guest-auth-context";

export default function ClientLayout({ children }) {
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const isAdmin = pathname?.startsWith("/admin");
  const isRoomDetail = pathname?.startsWith("/room/") && pathname !== "/room";
  const isBooking = pathname === "/booking";

  return (
    <GuestAuthProvider>
      {!isAdmin && !isRoomDetail && !isBooking && <Header />}
      <main className="flex-grow">{children}</main>
      {!isAdmin && <Footer />}
    </GuestAuthProvider>
  );
}
