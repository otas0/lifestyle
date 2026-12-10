"use client";

import { useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { useSnapWheel } from "@/hooks/useSnapWheel";

const ITEM_H = 52;
const MIN_AGE = 14;
const MAX_AGE = 70;

interface Props {
  value: number;
  onChange: (age: number) => void;
  yearsLabel: string;
}

export function AgeWheelPicker({ value, onChange, yearsLabel }: Props) {
  const ages = useMemo(
    () => Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i),
    [],
  );
  const agesRef = useRef(ages);
  agesRef.current = ages;

  const startIndex = Math.max(
    0,
    ages.indexOf(value) >= 0 ? ages.indexOf(value) : ages.indexOf(28),
  );

  const {
    scrollerRef,
    onScroll,
    scheduleSettle,
    scrollToIndex,
    progress,
    pad,
  } = useSnapWheel({
    itemCount: ages.length,
    itemHeight: ITEM_H,
    initialIndex: startIndex,
    onIndexChange: (i) => onChange(agesRef.current[i]),
  });

  const index = Math.max(0, Math.min(ages.length - 1, Math.round(progress)));
  const age = ages[index];

  return (
    <div className="app-pad flex h-full flex-col pt-2">
      <div className="shrink-0 text-center">
        <motion.p
          key={age}
          initial={{ opacity: 0.45, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="text-[72px] font-bold leading-none tracking-tight text-ink md:text-[88px]"
        >
          {age}
        </motion.p>
        <p className="mt-1 text-[16px] font-medium text-muted md:text-[18px]">
          {yearsLabel}
        </p>
      </div>

      <div className="relative mx-auto mt-6 min-h-0 w-full max-w-md flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1/2 z-10 mx-auto h-12 w-24 -translate-y-1/2 rounded-full bg-black/[0.035]"
        />
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onTouchEnd={scheduleSettle}
          onPointerCancel={scheduleSettle}
          className="h-full overflow-y-auto overscroll-y-contain [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden"
          style={{
            paddingTop: pad,
            paddingBottom: pad,
          }}
        >
          {ages.map((a, i) => {
            const dist = Math.abs(progress - i);
            const opacity = Math.max(0.18, 1 - dist * 0.42);

            return (
              <button
                key={a}
                type="button"
                onClick={() => scrollToIndex(i)}
                className="flex h-[52px] w-full shrink-0 items-center justify-center"
              >
                <span
                  className="text-[24px] tracking-[-0.02em] text-ink"
                  style={{
                    opacity,
                    fontWeight: dist < 0.4 ? 500 : 400,
                  }}
                >
                  {a}
                </span>
              </button>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-bg to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg to-transparent" />
      </div>
    </div>
  );
}
