"use client";

import { useRef } from "react";
import type { FocusOption } from "@/lib/types";
import { useSnapWheel } from "@/hooks/useSnapWheel";

const ITEM_H = 64;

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
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const startIndex = (() => {
    const i = options.findIndex((o) => o.id === value);
    return i >= 0 ? i : Math.floor(options.length / 2);
  })();

  const {
    scrollerRef,
    onScroll,
    scheduleSettle,
    scrollToIndex,
    progress,
    pad,
  } = useSnapWheel({
    itemCount: options.length,
    itemHeight: ITEM_H,
    initialIndex: startIndex,
    onIndexChange: (i) => onChange(optionsRef.current[i].id),
  });

  return (
    <div className="relative h-full min-h-0">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        onTouchEnd={scheduleSettle}
        onPointerCancel={scheduleSettle}
        className="app-pad h-full overflow-y-auto overscroll-y-contain [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden"
        style={{
          paddingTop: pad,
          paddingBottom: pad,
        }}
      >
        {options.map((opt, i) => {
          const dist = Math.abs(progress - i);
          const opacity = Math.max(0.22, 1 - dist * 0.45);
          const weight = dist < 0.4 ? 500 : 400;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => scrollToIndex(i)}
              className="mx-auto flex h-[64px] w-full max-w-xl shrink-0 items-center text-left md:h-[72px]"
            >
              <span
                className="text-[26px] tracking-[-0.02em] text-ink md:text-[30px]"
                style={{ fontWeight: weight, opacity }}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-bg to-transparent" />
    </div>
  );
}
