"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CircleOption } from "@/lib/types";

const ITEM_W = 128;
const GAP = 20;
const STRIDE = ITEM_W + GAP;

interface Props<T extends string> {
  options: CircleOption<T>[];
  value: T | null;
  onChange: (id: T) => void;
}

export function HorizontalCircleCarousel<T extends string>({
  options,
  value,
  onChange,
}: Props<T>) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(() => {
    const i = options.findIndex((o) => o.id === value);
    return i >= 0 ? i : 0;
  });
  const [progress, setProgress] = useState(index);
  const ticking = useRef(false);

  const selected = options[index];

  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const raw = el.scrollLeft / STRIDE;
    setProgress(raw);
    const nearest = Math.round(raw);
    const clamped = Math.max(0, Math.min(options.length - 1, nearest));
    if (clamped !== index) {
      setIndex(clamped);
      onChange(options[clamped].id);
    }
  }, [index, onChange, options]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const pad = Math.max(0, (el.clientWidth - ITEM_W) / 2);
    el.style.setProperty("--carousel-pad", `${pad}px`);
    el.scrollLeft = index * STRIDE;
    setProgress(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onResize = () => {
      const el = scrollerRef.current;
      if (!el) return;
      const pad = Math.max(0, (el.clientWidth - ITEM_W) / 2);
      el.style.setProperty("--carousel-pad", `${pad}px`);
    };
    window.addEventListener("resize", onResize);
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onScroll = () => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      sync();
      ticking.current = false;
    });
  };

  const snap = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const nearest = Math.round(el.scrollLeft / STRIDE);
    const clamped = Math.max(0, Math.min(options.length - 1, nearest));
    el.scrollTo({ left: clamped * STRIDE, behavior: "smooth" });
    setIndex(clamped);
    onChange(options[clamped].id);
  };

  return (
    <div className="flex h-full flex-col justify-between pb-2 pt-4">
      <div className="px-6 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <h2 className="text-[40px] font-bold leading-none tracking-tight text-ink sm:text-[48px]">
              {selected.label}
            </h2>
            <p className="mt-3 text-[14px] text-muted">{selected.hint}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-8px] z-10 h-3 w-px -translate-x-1/2 bg-ink/25"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-8px] left-1/2 z-10 h-3 w-px -translate-x-1/2 bg-ink/25"
        />

        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onTouchEnd={snap}
          onMouseUp={snap}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            paddingLeft: "var(--carousel-pad, 24px)",
            paddingRight: "var(--carousel-pad, 24px)",
            gap: `${GAP}px`,
          }}
        >
          {options.map((opt, i) => {
            const dist = Math.abs(progress - i);
            const scale = Math.max(0.72, 1 - dist * 0.16);
            const opacity = Math.max(0.35, 1 - dist * 0.38);
            const blur = Math.min(4.5, dist * 2.4);
            const y = Math.min(28, dist * 14);

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  scrollerRef.current?.scrollTo({
                    left: i * STRIDE,
                    behavior: "smooth",
                  });
                  setIndex(i);
                  onChange(opt.id);
                }}
                className="relative shrink-0 snap-center"
                style={{
                  width: ITEM_W,
                  height: ITEM_W,
                  transform: `translateY(${y}px) scale(${scale})`,
                  opacity,
                  filter: `blur(${blur}px)`,
                }}
              >
                <span
                  className="absolute inset-0 rounded-full shadow-[0_18px_40px_rgba(20,28,24,0.18)]"
                  style={{ background: opt.gradient }}
                />
                <span className="absolute inset-[10px] rounded-full bg-white/12 ring-1 ring-white/30 backdrop-blur-[2px]" />
                <span className="absolute inset-0 flex items-center justify-center text-[34px] text-white/90 drop-shadow-sm">
                  {opt.glyph}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-8 pb-4">
        <div className="relative h-8 overflow-hidden">
          <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between">
            {Array.from({ length: 41 }).map((_, i) => {
              const mid = 20;
              const d = Math.abs(i - mid);
              const h = d === 0 ? 18 : d % 5 === 0 ? 12 : 7;
              return (
                <span
                  key={i}
                  className="w-px bg-ink/20"
                  style={{ height: h, opacity: 1 - d * 0.03 }}
                />
              );
            })}
          </div>
          <motion.div
            className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-white"
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </div>
    </div>
  );
}
