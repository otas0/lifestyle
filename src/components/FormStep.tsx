"use client";

import type { ReactNode } from "react";

export function FormStep({ children }: { children: ReactNode }) {
  return (
    <div className="app-pad h-full overflow-y-auto pb-2 pt-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:pt-7">
      <div className="w-full space-y-7 md:space-y-8">{children}</div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-3 text-[11px] tracking-[0.14em] text-muted">{label}</p>
      {children}
    </div>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-3 py-2 text-[13px] tracking-wide ${
        active
          ? "border-ink bg-ink text-[color:var(--bg)]"
          : "border-black/15 text-ink hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

export function NumberRow({
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        className="border border-black/15 px-3 py-2 text-[14px] text-ink"
        onClick={() => onChange(Math.max(min, Math.round((value - step) * 10) / 10))}
      >
        −
      </button>
      <span className="min-w-[5rem] text-center text-[22px] font-medium tabular-nums tracking-[-0.02em] text-ink">
        {value}
        {suffix ? (
          <span className="ml-1 text-[12px] font-normal text-muted">{suffix}</span>
        ) : null}
      </span>
      <button
        type="button"
        className="border border-black/15 px-3 py-2 text-[14px] text-ink"
        onClick={() => onChange(Math.min(max, Math.round((value + step) * 10) / 10))}
      >
        +
      </button>
    </div>
  );
}
