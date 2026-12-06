"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BookingWidget } from "@/components/layout/BookingWidget";

const SLIDE_MS = 6000;

export function Hero({
  showBookingWidget = true,
  compact = false,
  title = "Explore, Dream, Travel",
  backgroundImage = "/images/resort/pool-cottages-hero.webp",
  images,
}) {
  // Several images = slideshow; one image = a single slowly panning photo.
  const slides = images?.length ? images : [backgroundImage];
  const isSlideshow = slides.length > 1;

  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = (e) => setReduceMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const goTo = (i) => {
    if (i === active) return;
    setPrev(active);
    setActive(i);
  };

  useEffect(() => {
    if (!isSlideshow || reduceMotion) return;
    const t = setTimeout(() => goTo((active + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, isSlideshow, reduceMotion, slides.length]);

  return (
    <>
      <section className={`relative overflow-hidden ${compact ? 'h-[40vh] min-h-[280px]' : 'h-[70vh] min-h-[460px] md:h-[92vh] md:min-h-[600px]'} flex flex-col items-center justify-center pt-24 pb-32`}>
        {/* Background photos */}
        <div className="absolute inset-0 z-0">
          {slides.map((src, i) => {
            const isActive = i === active;
            const isPrev = i === prev;
            // Only the visible (and fading-out) slide animates, so each slide's
            // pan-zoom restarts every time it comes back.
            const kb = !isSlideshow ? "kb-loop" : isActive || isPrev ? (i % 2 === 0 ? "kb-in" : "kb-out") : "";
            return (
              <div
                key={src}
                className="absolute inset-0 transition-opacity duration-[1500ms] ease-in-out"
                style={{ opacity: isActive ? 1 : 0 }}
                aria-hidden={!isActive}
              >
                <div className={`absolute inset-0 ${kb}`}>
                  <Image
                    src={src}
                    alt={isActive ? "The Exotica Agonda" : ""}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="object-cover object-[50%_40%]"
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="absolute inset-0 bg-black/20 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-black/40 z-20" />

        <div className="relative z-30 text-center px-4 w-full max-w-[1400px] mx-auto flex flex-col items-center mt-[-8vh]">
          <h1 className="text-4xl md:text-5xl lg:text-[4.5rem] xl:text-[5.5rem] md:whitespace-nowrap font-bold text-white mb-6 font-serif tracking-tight drop-shadow-2xl">
            {title}
          </h1>
        </div>

        {/* Slide dots */}
        {isSlideshow && (
          <div className={`absolute left-1/2 -translate-x-1/2 z-30 flex gap-2 ${showBookingWidget ? 'bottom-[110px] md:bottom-[196px]' : 'bottom-8'}`}>
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show photo ${i + 1} of ${slides.length}`}
                aria-current={i === active}
                className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'w-8 bg-white' : 'w-2 bg-white/60 hover:bg-white/90'}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Booking widget strip */}
      {showBookingWidget && (
        <div className="bg-[#A0E0EF] pt-1">
          <BookingWidget />
        </div>
      )}
    </>
  );
}
