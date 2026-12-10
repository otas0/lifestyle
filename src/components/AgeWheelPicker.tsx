"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

const ITEM_H = 56;
const MIN_AGE = 14;
const MAX_AGE = 70;

interface Props {
  value: number;
  onChange: (age: number) => void;
}

export function AgeWheelPicker({ value, onChange }: Props) {
  const ages = useMemo(
    () => Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i),
    [],
  );
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(() =>
    Math.max(0, ages.indexOf(value) >= 0 ? ages.indexOf(value) : ages.indexOf(28)),
  );
  const [progress, setProgress] = useState(index);
  const ticking = useRef(false);

  const age = ages[index];

  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const raw = el.scrollTop / ITEM_H;
    setProgress(raw);
    const nearest = Math.round(raw);
    const clamped = Math.max(0, Math.min(ages.length - 1, nearest));
    if (clamped !== index) {
      setIndex(clamped);
      onChange(ages[clamped]);
    }
  }, [ages, index, onChange]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const start = ages.indexOf(value);
    const i = start >= 0 ? start : ages.indexOf(28);
    el.scrollTop = i * ITEM_H;
    setIndex(i);
    setProgress(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    const nearest = Math.round(el.scrollTop / ITEM_H);
    const clamped = Math.max(0, Math.min(ages.length - 1, nearest));
    el.scrollTo({ top: clamped * ITEM_H, behavior: "smooth" });
    setIndex(clamped);
    onChange(ages[clamped]);
  };

  return (
    <div className="grid h-full grid-cols-[1.05fr_0.95fr] items-center gap-2 px-4 sm:px-8">
      <div className="pl-2">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-muted">
          当前年龄
        </p>
        <motion.p
          key={age}
          initial={{ opacity: 0.4, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="mt-3 text-[72px] font-bold leading-none tracking-tight text-ink sm:text-[88px]"
        >
          {age}
        </motion.p>
        <p className="mt-2 text-[18px] font-medium text-muted">岁</p>
        <p className="mt-8 max-w-[14rem] text-[13px] leading-relaxed text-muted">
          滑动右侧滚轮选择，年龄会用于调整训练强度与营养建议。
        </p>
      </div>

      <div className="relative h-[320px]">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/[0.04]"
        />
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onTouchEnd={snap}
          onMouseUp={snap}
          className="h-full snap-y snap-mandatory overflow-y-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            paddingTop: `calc(50% - ${ITEM_H / 2}px)`,
            paddingBottom: `calc(50% - ${ITEM_H / 2}px)`,
          }}
        >
          {ages.map((a, i) => {
            const dist = Math.abs(progress - i);
            const opacity = Math.max(0.12, 1 - dist * 0.35);
            const scale = Math.max(0.78, 1 - dist * 0.07);
            const rotateX = Math.min(48, dist * 22) * (progress - i > 0 ? 1 : -1);
            const blur = Math.min(4, dist * 2);

            return (
              <button
                key={a}
                type="button"
                onClick={() => {
                  scrollerRef.current?.scrollTo({
                    top: i * ITEM_H,
                    behavior: "smooth",
                  });
                  setIndex(i);
                  onChange(a);
                }}
                className="flex h-[56px] w-full snap-center items-center justify-center"
                style={{
                  opacity,
                  filter: `blur(${blur}px)`,
                  transform: `perspective(500px) rotateX(${rotateX}deg) scale(${scale})`,
                  fontWeight: dist < 0.4 ? 700 : 500,
                }}
              >
                <span className="text-[28px] text-ink sm:text-[32px]">
                  {a}
                </span>
              </button>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-paper to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-paper to-transparent" />
      </div>
    </div>
  );
}
