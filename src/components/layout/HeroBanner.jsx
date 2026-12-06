"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palmtree } from "lucide-react";

const SLIDE_MS = 6500;
const GOLD = "#F5B50F";

/**
 * Homepage hero slideshow: full-width photos with a slow pan-zoom, and the
 * headline/subtext as real text on top (stays a sensible size on every screen).
 *
 * slide = { src, alt, title: [whitePart, goldPart], text, highlight, after?, position? }
 */
export function HeroBanner({ slides, srTitle }) {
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
    if (slides.length < 2 || reduceMotion) return;
    const t = setTimeout(() => goTo((active + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, reduceMotion, slides.length]);

  const slide = slides[active];

  return (
    <section className="relative h-[78vh] min-h-[520px] md:h-[min(88vh,860px)] md:min-h-[560px] overflow-hidden bg-[#0b1220]">
      {srTitle && <h1 className="sr-only">{srTitle}</h1>}

      {/* Photos */}
      {slides.map((s, i) => {
        const isActive = i === active;
        const kb = isActive || i === prev ? (i % 2 === 0 ? "kb-in" : "kb-out") : "";
        return (
          <div
            key={s.src}
            className="absolute inset-0 transition-opacity duration-[1500ms] ease-in-out"
            style={{ opacity: isActive ? 1 : 0 }}
            aria-hidden={!isActive}
          >
            <div className={`absolute inset-0 ${kb}`}>
              <Image
                src={s.src}
                alt={isActive ? s.alt : ""}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: s.position || "50% 50%" }}
              />
            </div>
          </div>
        );
      })}

      {/* Shading so the text stays readable: from the left on desktop, from the bottom on phones */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-t from-black/85 via-black/35 to-black/30 md:bg-gradient-to-r md:from-black/80 md:via-black/35 md:to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 z-10 pointer-events-none bg-gradient-to-b from-black/45 to-transparent" />

      {/* Text */}
      <div className="relative z-20 h-full max-w-[1300px] mx-auto px-5 sm:px-8 md:px-12 flex items-end md:items-center pb-16 md:pb-0 pt-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="max-w-[560px] text-white"
          >
            <div className="flex items-center gap-4 mb-4 md:mb-5">
              <Palmtree className="w-9 h-9 md:w-11 md:h-11" style={{ color: GOLD }} strokeWidth={1.6} aria-hidden="true" />
              <span className="h-[3px] w-16 md:w-24 rounded-full" style={{ backgroundColor: GOLD }} />
            </div>

            <p className="font-serif italic font-bold leading-[1.05] tracking-tight text-[38px] sm:text-[46px] md:text-[56px] lg:text-[64px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
              <span className="block text-white">{slide.title[0]}</span>
              <span className="block" style={{ color: GOLD }}>{slide.title[1]}</span>
            </p>

            <span className="block h-[3px] w-16 md:w-24 rounded-full my-5 md:my-6" style={{ backgroundColor: GOLD }} />

            <p className="text-[15px] sm:text-[17px] md:text-[19px] leading-relaxed text-white/95 max-w-[440px] drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
              {slide.text}{" "}
              <span className="font-bold" style={{ color: GOLD }}>{slide.highlight}</span>
              {slide.after && <> {slide.after}</>}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide dots */}
      {slides.length > 1 && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-5 md:bottom-8 z-30 flex gap-2">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show slide ${i + 1}: ${s.title.join(" ")}`}
              aria-current={i === active}
              className={`h-2 rounded-full shadow transition-all duration-300 ${i === active ? "w-8 bg-white" : "w-2 bg-white/60 hover:bg-white/90"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
