"use client";

import { motion } from "framer-motion";

interface Props {
  title: string;
  progress: number;
  onBack?: () => void;
  showBack?: boolean;
}

export function ProgressHeader({
  title,
  progress,
  onBack,
  showBack = true,
}: Props) {
  return (
    <header className="relative z-20 shrink-0 px-4 pt-3">
      <div className="mb-3 h-1 overflow-hidden rounded-full bg-black/6">
        <motion.div
          className="h-full rounded-full bg-sage"
          initial={false}
          animate={{ width: `${Math.max(4, progress * 100)}%` }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="flex items-center justify-between">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="返回"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] text-ink transition hover:bg-black/[0.07]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : (
          <span className="h-10 w-10" />
        )}
        <h1 className="text-[17px] font-bold tracking-tight text-ink">
          {title}
        </h1>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] text-muted">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="5" cy="12" r="1.6" />
            <circle cx="12" cy="12" r="1.6" />
            <circle cx="19" cy="12" r="1.6" />
          </svg>
        </span>
      </div>
    </header>
  );
}
