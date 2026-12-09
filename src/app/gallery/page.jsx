"use client";

import { Hero } from "@/components/layout/Hero";
import dynamic from "next/dynamic";
const TourSection = dynamic(() => import("@/components/layout/TourSection").then(mod => mod.TourSection));
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, ZoomIn, Sun, Moon } from "lucide-react";

// view: "day" | "night"; w/h keep the photo's real shape in the masonry grid
const L = { w: 1616, h: 1080 };
const galleryImages = [
  { id: 1, src: "/images/resort/pool-cottages-hero.webp", title: "Pool & Garden Cottages", category: "Pool", view: "day", ...L },
  { id: 2, src: "/images/resort/pool-garden-1.webp", title: "Poolside Garden", category: "Pool", view: "day", ...L },
  { id: 3, src: "/images/resort/pool-closeup-1.webp", title: "Swimming Pool", category: "Pool", view: "day", ...L },
  { id: 4, src: "/images/resort/pool-closeup-2.webp", title: "Pool & Jacuzzi", category: "Pool", view: "day", ...L },
  { id: 5, src: "/images/resort/pool-garden-2.webp", title: "Raised Pool Deck", category: "Pool", view: "day", ...L },
  { id: 6, src: "/images/resort/deluxe-room-1.webp", title: "Deluxe Room", category: "Rooms", view: "day", ...L },
  { id: 7, src: "/images/resort/deluxe-room-2.webp", title: "Four-Poster Bed", category: "Rooms", view: "day", ...L },
  { id: 8, src: "/images/resort/cottage-room-1.webp", title: "Garden Cottage", category: "Rooms", view: "day", ...L },
  { id: 9, src: "/images/resort/cottage-room-2.webp", title: "Cottage Bedroom", category: "Rooms", view: "day", ...L },
  { id: 10, src: "/images/resort/cottage-room-3.webp", title: "Cottage Room", category: "Rooms", view: "day", ...L },
  { id: 11, src: "/images/resort/cottage-room-4.webp", title: "Work Desk & Tea Station", category: "Interior", view: "day", ...L },
  { id: 12, src: "/images/resort/cottage-room-5.webp", title: "Wardrobe & Dressing Area", category: "Interior", view: "day", ...L },
  { id: 13, src: "/images/resort/cottage-room-mirror.webp", title: "Cottage Interior", category: "Interior", view: "day", ...L },
  { id: 14, src: "/images/resort/bathroom-vanity-1.webp", title: "Bathroom Vanity", category: "Interior", view: "day", ...L },
  { id: 15, src: "/images/resort/decor-sailboat.webp", title: "Coastal Decor", category: "Interior", view: "day", ...L },
  { id: 16, src: "/images/resort/cottage-verandah-1.webp", title: "Cottage Verandah", category: "Exterior", view: "day", ...L },
  { id: 17, src: "/images/resort/cottage-verandah-swing.webp", title: "Cane Swing", category: "Exterior", view: "day", ...L },
  { id: 18, src: "/images/resort/cottage-verandah-2.webp", title: "Private Sit-out", category: "Exterior", view: "day", ...L },

  { id: 19, src: "/images/resort/night-pool-mango-tree.webp", title: "Pool Under the Lights", category: "Pool", view: "night", w: 1600, h: 1200 },
  { id: 20, src: "/images/resort/night-cottage-walkway.webp", title: "Cottage Walkway", category: "Exterior", view: "night", w: 1200, h: 1600 },
  { id: 21, src: "/images/resort/night-restaurant-deck.webp", title: "Restaurant Deck", category: "Dining", view: "night", w: 1200, h: 1600 },
  { id: 22, src: "/images/resort/night-courtyard-cottages.webp", title: "Garden Courtyard", category: "Exterior", view: "night", w: 1600, h: 1200 },
  { id: 23, src: "/images/resort/night-garden-path.webp", title: "Garden Path to Reception", category: "Exterior", view: "night", w: 1200, h: 1600 },
  { id: 24, src: "/images/resort/night-pool-deck.webp", title: "Raised Pool Deck", category: "Pool", view: "night", w: 1600, h: 1200 },
  { id: 25, src: "/images/resort/night-cottage-garden.webp", title: "Cottages & Palms", category: "Exterior", view: "night", w: 1200, h: 1600 },
  { id: 26, src: "/images/resort/night-palm-uplights.webp", title: "Lit Palm Grove", category: "Garden", view: "night", w: 1200, h: 1600 },
  { id: 27, src: "/images/resort/night-restaurant-entrance.webp", title: "Reception & Restaurant", category: "Dining", view: "night", w: 1200, h: 1600 },
];

const VIEWS = [
  { id: "day", label: "Day View", icon: Sun },
  { id: "night", label: "Night View", icon: Moon },
];

export default function GalleryPage() {
  const [view, setView] = useState("day");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const filtered = galleryImages.filter((img) => img.view === view);

  const openLightbox = (idx) => setLightboxIndex(idx);
  const closeLightbox = () => setLightboxIndex(null);
  const prevImage = () => setLightboxIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
  const nextImage = () => setLightboxIndex((prev) => (prev + 1) % filtered.length);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (lightboxIndex === null) return;
    if (e.key === "ArrowLeft") prevImage();
    if (e.key === "ArrowRight") nextImage();
    if (e.key === "Escape") closeLightbox();
  };

  return (
    <main className="bg-[#F8F6F0]" onKeyDown={handleKeyDown} tabIndex={-1}>
      <Hero 
        title="Gallery" 
        backgroundImage="/images/resort/pool-closeup-1.webp"
        showBookingWidget={false}
      />

      <section className="py-20 px-6 max-w-6xl mx-auto">


        {/* Day / Night switch */}
        <div className="flex justify-center mb-10">
          <div role="tablist" aria-label="Gallery view" className="inline-flex bg-white/70 backdrop-blur rounded-full p-1.5 shadow-md">
            {VIEWS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={view === id}
                onClick={() => { setView(id); setLightboxIndex(null); }}
                className={`flex items-center gap-2 px-5 sm:px-7 py-2.5 rounded-full text-sm sm:text-[15px] font-bold transition-all ${
                  view === id
                    ? id === "night" ? "bg-[#0f172a] text-[#F5B50F] shadow" : "bg-[#1e81b0] text-white shadow"
                    : "text-[#1e293b] hover:bg-white"
                }`}
              >
                <Icon size={18} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid (masonry: keeps portrait and landscape shapes) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="columns-1 sm:columns-2 lg:columns-3 gap-5"
          >
            {filtered.map((img, idx) => (
              <button
                type="button"
                key={img.id}
                className="relative group block w-full mb-5 break-inside-avoid rounded-[1.5rem] overflow-hidden shadow-md cursor-pointer"
                onClick={() => openLightbox(idx)}
                aria-label={`Open ${img.title}`}
              >
                <Image
                  src={img.src}
                  alt={img.title}
                  width={img.w}
                  height={img.h}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full h-auto transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center gap-2">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40">
                      <ZoomIn className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-white font-bold text-sm drop-shadow">{img.title}</span>
                    <span className="text-white/70 text-[11px] font-semibold uppercase tracking-widest">{img.category}</span>
                  </div>
                </div>
              </button>
            ))}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 w-11 h-11 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full flex items-center justify-center text-white transition-all z-10"
            >
              <X size={20} />
            </button>

            {/* Prev Button */}
            <button
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              className="absolute left-4 md:left-10 w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full flex items-center justify-center text-white transition-all z-10"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Image */}
            <motion.div
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl w-full max-h-[80vh] flex flex-col items-center gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`relative w-full max-h-[72vh] ${filtered[lightboxIndex]?.h > filtered[lightboxIndex]?.w ? "h-[72vh]" : "h-[60vh] md:h-[600px]"}`}>
                <Image
                  src={filtered[lightboxIndex]?.src || "/images/resort/pool-cottages-hero.webp"}
                  alt={filtered[lightboxIndex]?.title || "Gallery Image"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 900px"
                  className="rounded-2xl object-contain shadow-2xl"
                />
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-lg">{filtered[lightboxIndex]?.title}</p>
                <p className="text-white/50 text-xs font-semibold uppercase tracking-widest mt-1">
                  {view === "night" ? "Night" : "Day"} · {filtered[lightboxIndex]?.category} · {lightboxIndex + 1} / {filtered.length}
                </p>
              </div>
            </motion.div>

            {/* Next Button */}
            <button
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              className="absolute right-4 md:right-10 w-12 h-12 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full flex items-center justify-center text-white transition-all z-10"
            >
              <ChevronRight size={24} />
            </button>

            {/* Dot Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
              {filtered.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setLightboxIndex(i); }}
                  className={`rounded-full transition-all duration-300 ${
                    i === lightboxIndex ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/40"
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <TourSection />
    </main>
  );
}
