"use client";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { usePathname } from "next/navigation";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

export default function ClientLayout({ children }) {
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  const isRoomDetail = pathname?.startsWith("/room/") && pathname !== "/room";

  return (
    <>
      {!isRoomDetail && <Header />}
      <main className="flex-grow">{children}</main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
