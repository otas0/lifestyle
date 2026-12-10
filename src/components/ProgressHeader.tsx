"use client";

import { motion } from "framer-motion";

interface Props {
  title: string;
  progress: number;
  onBack?: () => void;
  showBack?: boolean;
  backLabel?: string;
}

export function ProgressHeader({
  title,
  progress,
  onBack,
  showBack = true,
  backLabel = "Back",
}: Props) {
  return (
    <header className="app-pad relative z-20 shrink-0 pt-4 md:pt-5">
      <div className="mb-4 h-px overflow-hidden bg-line">
        <motion.div
          className="h-full bg-ink"
          initial={false}
          animate={{ width: `${Math.max(2, progress * 100)}%` }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="grid grid-cols-[minmax(4.5rem,1fr)_auto_minmax(4.5rem,1fr)] items-center">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="justify-self-start text-[13px] font-medium tracking-wide text-ink"
          >
            {backLabel}
          </button>
        ) : (
          <span />
        )}
        <h1 className="text-center text-[13px] font-medium tracking-wide text-ink">
          {title}
        </h1>
        <span aria-hidden />
      </div>
    </header>
  );
}
