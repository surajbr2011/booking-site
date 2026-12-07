"use client";
import { openBooking } from "@/lib/booking-link";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export default function RoomCard({ room, idx = 0 }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 flex flex-col group hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => router.push(`/room/${room.id}`)}
    >
      {/* Room Image */}
      <div className="w-full relative overflow-hidden aspect-[4/3]">
        <Image
          src={room.img}
          alt={room.title}
          fill
          sizes="(max-width: 768px) 100vw, 480px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-4 left-4 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider bg-white/90 text-[#1e81b0] shadow-sm">
          {room.view}
        </span>
      </div>

      {/* Room Content */}
      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <h3 className="text-lg sm:text-xl font-bold text-[#1e293b] mb-2">{room.title}</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{room.desc}</p>

        <ul className="space-y-1.5 mb-6">
          {room.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2 text-sm text-gray-600">
              <Check size={15} className="text-[#1e81b0] shrink-0" /> {h}
            </li>
          ))}
        </ul>

        <div className="flex flex-col sm:flex-row gap-3 mt-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              openBooking();
            }}
            className="flex-1 bg-[#1a6e96] hover:bg-[#155d80] text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
          >
            Book Now
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/room/${room.id}`);
            }}
            className="flex-1 border-2 border-gray-200 hover:border-[#1e81b0] hover:text-[#1e81b0] text-gray-600 text-sm font-semibold px-6 py-2 rounded-full transition-colors"
          >
            View Details
          </button>
        </div>
      </div>
    </motion.div>
  );
}
