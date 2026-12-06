"use client";

import { Hero } from "@/components/layout/Hero";
import { TourSection } from "@/components/layout/TourSection";
import { rooms } from "@/lib/rooms";
import RoomCard from "@/components/room/RoomCard";

export default function RoomPage() {
  return (
    <main className="bg-[#f8fafc] min-h-screen">
      <Hero
        title="Rooms"
        backgroundImage="/images/resort/deluxe-room-1.webp"
      />

      <section className="py-12 md:py-16 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-10 md:mb-12">
          <h1 className="text-[28px] md:text-[36px] font-bold text-[#1e293b] tracking-tight">Choose Your Room</h1>
          <p className="mt-3 text-[15px] md:text-[16px] text-[#64748b] max-w-xl mx-auto">
            Two room categories, both looking out over our pool. Send us your dates and we&apos;ll confirm availability and rates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {rooms.map((room, idx) => (
            <RoomCard key={room.id} room={room} idx={idx} />
          ))}
        </div>
      </section>

      <TourSection />
    </main>
  );
}
