"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const DESTINATIONS = [
  { name: "Agonda Beach", img: "/assets/agonda-beach-sunset.webp", textColor: "text-white" },
  { name: "Palolem Beach", img: "/assets/Palelom Beach.png", textColor: "text-white" },
  { name: "Butterfly Beach", img: "/assets/Butterfly Beach.png", textColor: "text-white" },
  // To add a place: put a photo in public/assets and add a line here.
];

const AUTOPLAY_MS = 3500;

export function DestinationsSection() {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const cardStep = () => {
    const track = trackRef.current;
    const card = track?.querySelector("[data-card]");
    if (!card) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
    return card.offsetWidth + gap;
  };

  const goTo = useCallback((i) => {
    const track = trackRef.current;
    if (!track) return;
    const n = DESTINATIONS.length;
    const idx = ((i % n) + n) % n;
    track.scrollTo({ left: idx * cardStep(), behavior: "smooth" });
  }, []);

  const step = useCallback(
    (dir) => {
      const track = trackRef.current;
      if (!track) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      const atStart = track.scrollLeft <= 8;
      if (dir > 0 && atEnd) return goTo(0); // loop back to the start
      if (dir < 0 && atStart) return goTo(DESTINATIONS.length - 1);
      track.scrollBy({ left: dir * cardStep(), behavior: "smooth" });
    },
    [goTo]
  );

  // Track which card is in view (for the dots)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const s = cardStep();
      if (!s) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      setActive(atEnd ? DESTINATIONS.length - 1 : Math.round(track.scrollLeft / s));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  // Autoplay (pauses on hover/touch and when the user prefers reduced motion)
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => step(1), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, step]);

  const arrowCls =
    "w-11 h-11 rounded-full flex items-center justify-center bg-white/80 text-[#1e293b] hover:bg-[#1f73b7] hover:text-white transition-colors shadow-md";

  return (
    <section className="py-24 bg-[#F8F6F0] overflow-hidden" aria-roledescription="carousel" aria-label="Destinations near the resort">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-8 items-center lg:items-stretch">
          {/* Left Content */}
          <div className="w-full lg:w-1/3 flex flex-col justify-center lg:py-8">
            <h2 className="text-4xl lg:text-[44px] font-extrabold text-[#2a303c] leading-[1.2] mb-6">
              Destinations You <br className="hidden lg:block" />
              Shouldn&apos;t Miss
            </h2>
            <p className="text-[#334155] text-[17px] leading-relaxed mb-8 max-w-[320px]">
              Beautiful beaches a short drive from the resort. Ask our front desk to arrange a taxi.
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={() => step(-1)} className={arrowCls} aria-label="Previous destination">
                <ChevronLeft size={22} />
              </button>
              <button type="button" onClick={() => step(1)} className={arrowCls} aria-label="Next destination">
                <ChevronRight size={22} />
              </button>
            </div>
          </div>

          {/* Carousel */}
          <div
            className="w-full lg:w-2/3"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
            onTouchEnd={() => setTimeout(() => setPaused(false), 4000)}
          >
            <div ref={trackRef} className="flex gap-6 overflow-x-auto pb-4 pt-4 snap-x snap-mandatory no-scrollbar">
              {DESTINATIONS.map((dest, i) => (
                <div
                  key={dest.name}
                  data-card
                  role="group"
                  aria-label={`${i + 1} of ${DESTINATIONS.length}: ${dest.name}`}
                  className="w-[72%] sm:w-[46%] lg:w-[40%] shrink-0 aspect-[1/1.45] rounded-[40px] overflow-hidden relative group shadow-lg snap-start"
                >
                  <Image
                    src={dest.img}
                    alt={dest.name}
                    fill
                    sizes="(max-width: 640px) 72vw, (max-width: 1024px) 46vw, 340px"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-7 flex justify-center bg-gradient-to-t from-black/35 via-transparent to-transparent">
                    <h3 className={`font-bold text-xl whitespace-nowrap ${dest.textColor} drop-shadow-md`}>{dest.name}</h3>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center gap-2 mt-4">
              {DESTINATIONS.map((d, i) => (
                <button key={d.name} type="button" onClick={() => goTo(i)} className="p-2 -m-1" aria-label={`Show ${d.name}`}>
                  <span className={`block rounded-full transition-all duration-300 ${active === i ? "w-7 h-2.5 bg-[#1a7ca3]" : "w-2.5 h-2.5 bg-[#334155]/60"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
