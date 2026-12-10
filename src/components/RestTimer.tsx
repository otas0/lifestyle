"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  seconds?: number;
  onClose: () => void;
  labels: {
    rest: string;
    pause: string;
    resume: string;
    reset: string;
    close: string;
  };
}

export function RestTimer({ seconds = 90, onClose, labels }: Props) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      return;
    }
    const id = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left, running]);

  const m = Math.floor(left / 60);
  const s = left % 60;

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/30 p-0 md:items-center md:p-5">
      <div className="app-modal border border-black/10 bg-bg p-6 md:p-8">
        <p className="text-[11px] tracking-[0.14em] text-muted">{labels.rest}</p>
        <p className="mt-4 text-[48px] font-medium tabular-nums tracking-[-0.04em] text-ink">
          {m}:{String(s).padStart(2, "0")}
        </p>
        <div className="mt-6 flex gap-4 text-[12px] tracking-wide">
          <button
            type="button"
            className="text-ink"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? labels.pause : labels.resume}
          </button>
          <button
            type="button"
            className="text-muted"
            onClick={() => {
              setLeft(seconds);
              setRunning(true);
            }}
          >
            {labels.reset}
          </button>
          <button type="button" className="ml-auto text-muted" onClick={onClose}>
            {labels.close}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
