"use client";

import { motion } from "framer-motion";
import type { Recommendation } from "@/lib/types";

interface Props {
  data: Recommendation;
  onRestart: () => void;
}

export function ResultView({ data, onRestart }: Props) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-28 pt-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[12px] font-semibold tracking-[0.16em] text-sage">
            你的专属方案
          </p>
          <h2 className="mt-2 text-[34px] font-bold leading-[1.15] tracking-tight text-ink">
            {data.title}
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">
            {data.summary}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-sage-soft px-3 py-1 text-[12px] font-medium text-sage"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>

        <Section delay={0.08} title={data.diet.title} points={data.diet.points}>
          <div className="mt-4 rounded-2xl bg-ink/3 p-4">
            <p className="text-[12px] font-semibold tracking-wide text-muted">
              示例一日食谱
            </p>
            <ul className="mt-2 space-y-2">
              {data.diet.sampleDay.map((line) => (
                <li
                  key={line}
                  className="text-[14px] leading-relaxed text-ink"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section
          delay={0.16}
          title={data.workout.title}
          points={data.workout.points}
        >
          <div className="mt-4 space-y-2">
            {data.workout.weekly.map((line, i) => (
              <div
                key={line}
                className="flex gap-3 rounded-2xl border border-black/5 bg-white/70 px-3 py-3"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[12px] font-bold text-sage">
                  {i + 1}
                </span>
                <p className="text-[14px] leading-relaxed text-ink">
                  {line}
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          delay={0.24}
          title={data.lifestyle.title}
          points={data.lifestyle.points}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-paper via-paper/95 to-transparent px-5 pb-6 pt-10">
        <button
          type="button"
          onClick={onRestart}
          className="pointer-events-auto w-full rounded-full bg-ink py-4 text-[15px] font-semibold text-white shadow-[0_14px_36px_rgba(20,28,24,0.22)] transition active:scale-[0.98]"
        >
          重新评估
        </button>
      </div>
    </div>
  );
}

function Section({
  title,
  points,
  delay,
  children,
}: {
  title: string;
  points: string[];
  delay: number;
  children?: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mt-8"
    >
      <h3 className="text-[20px] font-bold text-ink">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {points.map((p) => (
          <li key={p} className="flex gap-2.5 text-[14px] leading-relaxed text-ink/88">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
      {children}
    </motion.section>
  );
}
