"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { SiteImage } from "@/components/shared/SiteImage";
import type { TestimonialItem } from "@/lib/content-types";

export function TestimonialCarousel({ items }: { items: TestimonialItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = items.length;

  useEffect(() => {
    if (n < 2 || paused || reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), 8000);
    return () => clearInterval(t);
  }, [n, paused, reduce]);

  const item = items[i];
  return (
    <div
      className="relative mx-auto max-w-3xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
    >
      <div className="card relative overflow-hidden px-6 py-10 text-center md:px-14 md:py-14">
        <Quote className="mx-auto h-10 w-10 text-gold" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <motion.figure
            key={item._id}
            initial={{ opacity: 0, y: reduce ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -10 }}
            transition={{ duration: 0.35 }}
            aria-live="polite"
          >
            <blockquote className="mt-6 font-serif text-[1.2rem] leading-relaxed text-ink md:text-[1.4rem]">“{item.content}”</blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-3">
              {item.image && (
                <span className="relative h-12 w-12 overflow-hidden rounded-full border border-gold/60">
                  <SiteImage src={item.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
              )}
              <span className="text-left">
                <span className="block font-semibold text-hunter">{item.customerName}</span>
                {item.serviceCategory && <span className="block text-sm text-muted">{item.serviceCategory}</span>}
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      {n > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={() => setI((i - 1 + n) % n)} className="grid h-11 w-11 place-items-center rounded-full border border-line text-hunter hover:bg-hunter hover:text-white" aria-label="Previous testimonial">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            {items.map((t, k) => (
              <button
                key={t._id}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Show testimonial ${k + 1} of ${n}`}
                aria-current={k === i}
                className="grid h-11 w-6 place-items-center"
              >
                <span className={k === i ? "h-2 w-6 rounded-full bg-gold" : "h-2 w-2 rounded-full bg-line"} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setI((i + 1) % n)} className="grid h-11 w-11 place-items-center rounded-full border border-line text-hunter hover:bg-hunter hover:text-white" aria-label="Next testimonial">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
