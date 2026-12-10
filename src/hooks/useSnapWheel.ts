"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Vertical snap wheel.
 * Centers items with pixel padding from measured height (CSS % padding is width-based).
 */
export function useSnapWheel({
  itemCount,
  itemHeight,
  initialIndex,
  onIndexChange,
}: {
  itemCount: number;
  itemHeight: number;
  initialIndex: number;
  onIndexChange: (index: number) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(initialIndex);
  const onChangeRef = useRef(onIndexChange);
  const snappingRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(initialIndex);
  const [pad, setPad] = useState(0);
  const didInitRef = useRef(false);
  const initialIndexRef = useRef(initialIndex);

  onChangeRef.current = onIndexChange;

  const clamp = useCallback(
    (i: number) => Math.max(0, Math.min(itemCount - 1, i)),
    [itemCount],
  );

  const emitChange = useCallback(
    (index: number) => {
      if (indexRef.current === index) return;
      indexRef.current = index;
      onChangeRef.current(index);
    },
    [],
  );

  const snapTo = useCallback(
    (raw: number, behavior: ScrollBehavior = "smooth") => {
      const el = scrollerRef.current;
      if (!el) return;
      const index = clamp(Math.round(raw));
      const target = index * itemHeight;
      snappingRef.current = true;
      setProgress(index);
      emitChange(index);

      if (Math.abs(el.scrollTop - target) < 1.5) {
        el.scrollTop = target;
        snappingRef.current = false;
        return;
      }

      el.scrollTo({ top: target, behavior });
      const done = () => {
        if (!scrollerRef.current) return;
        scrollerRef.current.scrollTop = target;
        setProgress(index);
        snappingRef.current = false;
      };

      if (behavior === "auto") {
        done();
        return;
      }

      const onEnd = () => {
        el.removeEventListener("scrollend", onEnd);
        done();
      };
      el.addEventListener("scrollend", onEnd, { once: true });
      window.setTimeout(done, 280);
    },
    [clamp, emitChange, itemHeight],
  );

  const settle = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || snappingRef.current) return;
    snapTo(el.scrollTop / itemHeight, "smooth");
  }, [itemHeight, snapTo]);

  const scheduleSettle = useCallback(() => {
    if (idleTimerRef.current != null) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      settle();
    }, 90);
  }, [settle]);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const raw = el.scrollTop / itemHeight;
    setProgress(raw);
    if (!snappingRef.current) {
      const nearest = clamp(Math.round(raw));
      emitChange(nearest);
      scheduleSettle();
    }
  }, [clamp, emitChange, itemHeight, scheduleSettle]);

  // Measure height → correct vertical pad in px
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const measure = () => {
      const next = Math.max(0, el.clientHeight / 2 - itemHeight / 2);
      setPad(next);
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [itemHeight]);

  // Initial position once pad is measured — do not re-run when value changes
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || pad <= 0 || didInitRef.current) return;
    didInitRef.current = true;
    const i = clamp(initialIndexRef.current);
    el.scrollTop = i * itemHeight;
    indexRef.current = i;
    setProgress(i);
  }, [pad, clamp, itemHeight]);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current != null) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  const scrollToIndex = useCallback(
    (index: number) => snapTo(index, "smooth"),
    [snapTo],
  );

  return {
    scrollerRef,
    onScroll,
    scheduleSettle,
    scrollToIndex,
    progress,
    pad,
  };
}
