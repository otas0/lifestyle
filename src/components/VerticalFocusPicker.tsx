"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { FocusOption } from "@/lib/types";

const ITEM_H = 72;

interface Props<T extends string> {
  options: FocusOption<T>[];
  value: T | null;
  onChange: (id: T) => void;
}

export function VerticalFocusPicker<T extends string>({
  options,
  value,
  onChange,
}: Props<T>) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(() => {
    const i = options.findIndex((o) => o.id === value);
    return i >= 0 ? i : Math.floor(options.length / 2);
  });
  const [scrollProgress, setScrollProgress] = useState(index);
  const ticking = useRef(false);

  const selected = options[index];

  const syncFromScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const raw = el.scrollTop / ITEM_H;
    setScrollProgress(raw);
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
    el.scrollTop = index * ITEM_H;
    setScrollProgress(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const i = options.findIndex((o) => o.id === value);
    if (i >= 0 && i !== index && scrollerRef.current) {
      scrollerRef.current.scrollTo({ top: i * ITEM_H, behavior: "smooth" });
    }
  }, [value, options, index]);

  const onScroll = () => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      syncFromScroll();
      ticking.current = false;
    });
  };

  const onScrollEnd = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const nearest = Math.round(el.scrollTop / ITEM_H);
    const clamped = Math.max(0, Math.min(options.length - 1, nearest));
    el.scrollTo({ top: clamped * ITEM_H, behavior: "smooth" });
    setIndex(clamped);
    onChange(options[clamped].id);
  };

  return (
    <div className="relative flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-[72px] -translate-y-1/2"
        />
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onTouchEnd={onScrollEnd}
          onMouseUp={onScrollEnd}
          className="h-full snap-y snap-mandatory overflow-y-auto scroll-smooth px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            paddingTop: `calc(50% - ${ITEM_H / 2}px)`,
            paddingBottom: `calc(50% - ${ITEM_H / 2}px)`,
          }}
        >
          {options.map((opt, i) => {
            const dist = Math.abs(scrollProgress - i);
            const blur = Math.min(6, dist * 3.2);
            const opacity = Math.max(0.18, 1 - dist * 0.42);
            const scale = Math.max(0.86, 1 - dist * 0.08);
            const weight = dist < 0.35 ? 700 : 500;
            const active = dist < 0.45;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  scrollerRef.current?.scrollTo({
                    top: i * ITEM_H,
                    behavior: "smooth",
                  });
                  setIndex(i);
                  onChange(opt.id);
                }}
                className="flex h-[72px] w-full snap-center items-center gap-3 text-left"
                style={{
                  filter: `blur(${blur}px)`,
                  opacity,
                  transform: `scale(${scale})`,
                }}
              >
                <span
                  className="inline-flex w-5 justify-center text-lg transition-opacity"
                  style={{ opacity: active ? 1 : 0 }}
                >
                  →
                </span>
                <span
                  className="text-[28px] tracking-tight text-ink sm:text-[32px]"
                  style={{ fontWeight: weight }}
                >
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-paper to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-paper to-transparent" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mx-5 mb-5 rounded-2xl border border-black/6 bg-white/80 px-4 py-3 shadow-[0_12px_40px_rgba(28,36,28,0.08)] backdrop-blur-md"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-soft text-sm font-semibold text-sage">
              {selected.detailBadge.slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold text-ink">
                {selected.detailTitle}
              </p>
              <p className="truncate text-[12px] text-muted">
                {selected.detailSub}
              </p>
            </div>
            <div className="rounded-xl bg-ink px-2.5 py-1.5 text-[12px] font-medium text-white">
              {selected.detailBadge}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
