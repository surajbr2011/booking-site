"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
  { id: 1, name: "John", text: "A wonderful place with a premium feel." },
  { id: 2, name: "Reema", text: "A very premium stay, thank you The Exotica Agonda." },
  { id: 3, name: "Sarah", text: "The greenery all around is very relaxing." },
  { id: 4, name: "Alex", text: "A truly unforgettable experience here." },
];

const AUTOPLAY_MS = 5000;
const n = testimonials.length;
const at = (i) => testimonials[((i % n) + n) % n];

function Avatar({ name, size = "md" }) {
  const cls = size === "lg" ? "w-[84px] h-[84px] text-3xl -top-[42px]" : "w-[64px] h-[64px] text-2xl -top-[32px]";
  return (
    <div className={`absolute left-1/2 -translate-x-1/2 ${cls} rounded-full bg-[#1a7ca3] text-white font-bold flex items-center justify-center shadow-lg ring-4 ring-white`}>
      {name.charAt(0)}
    </div>
  );
}

export function TestimonialCarousel() {
  const [[index, dir], setState] = useState([0, 1]);
  const [paused, setPaused] = useState(false);

  const go = useCallback((delta) => setState(([i]) => [((i + delta) % n + n) % n, delta >= 0 ? 1 : -1]), []);
  const goTo = (i) => setState(([cur]) => [i, i >= cur ? 1 : -1]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, go]);

  const current = at(index);
  const side = "hidden lg:flex absolute top-1/2 -translate-y-1/2 bg-white/80 w-[400px] rounded-[36px] px-10 pt-12 pb-8 min-h-[200px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex-col items-center justify-center text-center cursor-pointer transition-opacity hover:opacity-100 opacity-70";

  return (
    <section
      className="py-24 px-6 bg-[#F8F6F0] overflow-hidden relative"
      aria-roledescription="carousel"
      aria-label="Guest reviews"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <h2 className="text-3xl md:text-[40px] font-bold text-[#1a7ca3] text-center mb-24 tracking-tight">What Customers Say About Us</h2>

      <div className="relative w-full max-w-[1400px] mx-auto h-[300px] md:h-[280px]">
        {/* Side previews (desktop) */}
        <button type="button" className={`${side} right-[calc(50%+330px)]`} onClick={() => go(-1)} aria-label={`Previous review by ${at(index - 1).name}`}>
          <Avatar name={at(index - 1).name} />
          <h4 className="font-bold text-[17px] mb-3 text-gray-900">{at(index - 1).name}</h4>
          <p className="text-[#334155] text-[16px] font-medium leading-[1.6]">{at(index - 1).text}</p>
        </button>
        <button type="button" className={`${side} left-[calc(50%+330px)]`} onClick={() => go(1)} aria-label={`Next review by ${at(index + 1).name}`}>
          <Avatar name={at(index + 1).name} />
          <h4 className="font-bold text-[17px] mb-3 text-gray-900">{at(index + 1).name}</h4>
          <p className="text-[#334155] text-[16px] font-medium leading-[1.6]">{at(index + 1).text}</p>
        </button>

        {/* Main card: swipe or drag to change */}
        <div className="absolute inset-0 flex items-center justify-center">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={current.id}
            custom={dir}
            variants={{
              enter: (d) => ({ x: d * 120, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d) => ({ x: d * -120, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: "easeOut" }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1);
              else if (info.offset.x > 60) go(-1);
            }}
            className="relative bg-white rounded-[40px] px-8 pt-16 pb-12 shadow-[0_16px_40px_rgba(0,0,0,0.08)] flex flex-col items-center text-center w-[92%] md:w-[620px] min-h-[240px] z-10 cursor-grab active:cursor-grabbing select-none"
            role="group"
            aria-label={`Review ${index + 1} of ${n}`}
          >
            <Avatar name={current.name} size="lg" />
            <Quote className="text-[#1a7ca3]/30 mb-2" size={28} />
            <p className="text-[#1e293b] text-[18px] md:text-[21px] font-medium leading-[1.5] mb-5">{current.text}</p>
            <h4 className="font-bold text-[17px] text-[#1e293b]">{current.name}</h4>
          </motion.div>
        </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center items-center gap-5 mt-12 relative z-20">
        <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="w-10 h-10 rounded-full bg-white/80 hover:bg-[#1a7ca3] hover:text-white flex items-center justify-center shadow transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div className="flex gap-2">
          {testimonials.map((t, i) => (
            <button key={t.id} type="button" onClick={() => goTo(i)} className="p-2 -m-1" aria-label={`Go to review ${i + 1}`}>
              <span className={`block rounded-full transition-all duration-300 ${index === i ? "w-7 h-2.5 bg-[#1a7ca3]" : "w-2.5 h-2.5 bg-[#334155]/60"}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next review" className="w-10 h-10 rounded-full bg-white/80 hover:bg-[#1a7ca3] hover:text-white flex items-center justify-center shadow transition-colors">
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
}
