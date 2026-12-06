"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SLIDE_MS = 6000;

/**
 * Homepage banner slideshow.
 * The banners have their headline text built into the image, so the whole
 * image is always shown (fixed 16:9 shape, never cropped to a tall phone
 * shape) and the pan-zoom is kept very gentle so text is never clipped.
 */
export function HeroBanner({ slides, title }) {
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

  return (
    <section className="relative bg-[#0b1220] pt-[108px] md:pt-0">
      {/* Page title for search engines and screen readers (the banners carry the visible headlines) */}
      <h1 className="sr-only">{title}</h1>

      {/* Phones: the banner fills the width at its own 16:9 shape.
          Desktop: height is capped so the text in the banner doesn't grow huge on wide
          screens; the banner is shown whole and the sides are filled with a blurred copy. */}
      <div className="relative w-full aspect-[1672/941] md:aspect-auto md:h-[min(70vh,620px)] md:min-h-[440px] overflow-hidden">
        {slides.map((slide, i) => {
          const isActive = i === active;
          const kb = isActive || i === prev ? "kb-soft" : "";
          return (
            <div
              key={slide.src}
              className="absolute inset-0 transition-opacity duration-[1500ms] ease-in-out"
              style={{ opacity: isActive ? 1 : 0 }}
              aria-hidden={!isActive}
            >
              {/* Blurred fill for the sides on wide screens */}
              <div className="hidden md:block absolute inset-0" aria-hidden="true">
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="40vw"
                  className="object-cover scale-110 blur-2xl brightness-[0.55]"
                />
              </div>
              <div className={`absolute inset-0 ${kb}`}>
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 768px) 100vw, 1100px"
                  className="object-cover md:object-contain"
                />
              </div>
            </div>
          );
        })}

        {/* Light shade at the top so the menu stays readable over bright banners (desktop) */}
        <div className="hidden md:block absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent pointer-events-none z-10" />

        {slides.length > 1 && (
          <div className="absolute left-1/2 -translate-x-1/2 bottom-2 md:bottom-5 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show banner ${i + 1} of ${slides.length}`}
                aria-current={i === active}
                className={`h-2 rounded-full shadow transition-all duration-300 ${i === active ? "w-8 bg-white" : "w-2 bg-white/60 hover:bg-white/90"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
