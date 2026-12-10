"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Dict } from "@/lib/i18n";
import { shouldSuggestDeload } from "@/lib/recommendations";
import { buildShareUrl, copyText, formatPlanText } from "@/lib/share";
import { nextSwap } from "@/lib/swaps";
import type {
  Answers,
  AppSettings,
  CheckedMap,
  DayLog,
  Intensity,
  PlanCard,
  PlanMode,
  PlanSnapshot,
  Recommendation,
  ShoppingItem,
} from "@/lib/types";
import { RestTimer } from "./RestTimer";
import { ToolsPanel } from "./ToolsPanel";

interface Props {
  data: Recommendation;
  answers: Answers;
  checked: CheckedMap;
  weeksCompleted: number;
  settings: AppSettings;
  logs: DayLog[];
  history: PlanSnapshot[];
  shopping: ShoppingItem[];
  swaps: Record<string, string>;
  coachView: boolean;
  dict: Dict;
  onToggleCheck: (id: string) => void;
  onIntensity: (next: Intensity) => void;
  onMode: (mode: PlanMode) => void;
  onKeepWeek: () => void;
  onRestart: () => void;
  onSettings: (patch: Partial<AppSettings>) => void;
  onAnswers: (patch: Partial<Answers>) => void;
  onLogs: (logs: DayLog[]) => void;
  onShopping: (items: ShoppingItem[]) => void;
  onRestore: (snap: PlanSnapshot) => void;
  onSwap: (itemId: string, label: string) => void;
}

export function ResultView({
  data,
  answers,
  checked,
  weeksCompleted,
  settings,
  logs,
  history,
  shopping,
  swaps,
  coachView,
  dict,
  onToggleCheck,
  onIntensity,
  onMode,
  onKeepWeek,
  onRestart,
  onSettings,
  onAnswers,
  onLogs,
  onShopping,
  onRestore,
  onSwap,
}: Props) {
  const [openId, setOpenId] = useState<PlanCard["id"] | null>("move");
  const [sharePreview, setSharePreview] = useState<string | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);

  const total = useMemo(
    () => data.cards.reduce((n, c) => n + c.items.length, 0),
    [data.cards],
  );
  const done = useMemo(
    () =>
      data.cards.reduce(
        (n, c) => n + c.items.filter((i) => checked[i.id]).length,
        0,
      ),
    [checked, data.cards],
  );
  const weekClear = total > 0 && done === total;
  const progressPct = total === 0 ? 0 : (done / total) * 100;
  const deloadHint = shouldSuggestDeload(weeksCompleted, logs);

  const share = async (mode: "text" | "link") => {
    const text =
      mode === "text"
        ? formatPlanText(data)
        : buildShareUrl(answers, data.intensity, data.mode);
    const ok = await copyText(text);
    if (!ok) {
      setSharePreview("Copy failed");
      window.setTimeout(() => setSharePreview(null), 2000);
      return;
    }
    if (mode === "link") {
      let host = "link";
      try {
        host = new URL(text).host || "link";
      } catch {
        host = "link";
      }
      setSharePreview(`Link copied · ${host}`);
    } else {
      setSharePreview(text.split("\n").filter(Boolean).slice(0, 2).join(" · "));
    }
    window.setTimeout(() => setSharePreview(null), 2600);
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <div className="app-pad min-h-0 flex-1 overflow-y-auto pb-28 pt-2 md:pb-32">
        <header className="mx-auto w-full max-w-2xl pb-8 md:pb-10">
          <h2 className="text-[28px] font-medium leading-[1.15] tracking-[-0.03em] text-ink md:text-[34px]">
            {data.title}
            {coachView ? ` · ${dict.coach}` : ""}
          </h2>
          <p className="mt-3 max-w-[20rem] text-[14px] leading-[1.55] text-muted md:max-w-lg md:text-[15px]">
            {data.why}
          </p>

          {deloadHint && data.mode !== "deload" && !coachView && (
            <button
              type="button"
              onClick={() => onMode("deload")}
              className="mt-4 text-[12px] tracking-wide text-ink underline underline-offset-4"
            >
              {dict.deload}?
            </button>
          )}

          <div className="mt-6 flex items-center gap-3">
            <div className="h-px min-w-0 flex-1 bg-line">
              <motion.div
                className="h-px bg-ink"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: settings.reduceMotion ? 0 : 0.35 }}
              />
            </div>
            <span className="text-[11px] tabular-nums tracking-wide text-muted">
              {done}/{total}
            </span>
          </div>

          {!weekClear && !coachView && (
            <div className="mt-4 flex gap-4 text-[12px] tracking-wide text-muted">
              {(
                [
                  ["easier", dict.easier],
                  ["default", dict.default],
                  ["harder", dict.harder],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onIntensity(value)}
                  className={
                    data.intensity === value
                      ? "text-ink underline underline-offset-4"
                      : "hover:text-ink"
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </header>

        {weekClear && !coachView && (
          <div className="mx-auto mb-8 w-full max-w-2xl border-y border-line py-5">
            <p className="text-[14px] font-medium text-ink">{dict.weekClear}</p>
            <div className="mt-3 flex gap-4 text-[12px] tracking-wide">
              <button type="button" onClick={() => onIntensity("easier")} className="text-muted hover:text-ink">
                {dict.loosen}
              </button>
              <button type="button" onClick={onKeepWeek} className="text-ink underline underline-offset-4">
                {dict.keep}
              </button>
              <button type="button" onClick={() => onIntensity("harder")} className="text-muted hover:text-ink">
                {dict.tighten}
              </button>
            </div>
          </div>
        )}

        <div className="mx-auto w-full max-w-2xl border-t border-line">
          {data.cards.map((card) => {
            const open = openId === card.id;
            const cardDone = card.items.filter((item) => checked[item.id]).length;

            return (
              <section key={`${card.id}-${data.intensity}-${data.mode}`} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : card.id)}
                  className="flex w-full items-baseline justify-between gap-4 py-5 text-left"
                >
                  <span className="text-[20px] font-medium tracking-[-0.02em] text-ink">
                    {card.label}
                  </span>
                  <span className="text-[12px] tabular-nums text-muted">
                    {cardDone}/{card.items.length}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={settings.reduceMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={settings.reduceMotion ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: settings.reduceMotion ? 0 : 0.22 }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-1 pb-5">
                        {card.items.map((item) => {
                          const on = Boolean(checked[item.id]);
                          return (
                            <li key={item.id}>
                              <div className="flex items-start gap-3 py-2">
                                <button
                                  type="button"
                                  disabled={coachView}
                                  onClick={() => onToggleCheck(item.id)}
                                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                                >
                                  <span
                                    className={`mt-[3px] flex h-[14px] w-[14px] shrink-0 items-center justify-center border border-ink ${
                                      on ? "bg-ink" : "bg-transparent"
                                    }`}
                                  >
                                    {on && (
                                      <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                                        <path
                                          d="M2 6l3 3 5-5"
                                          stroke="var(--bg)"
                                          strokeWidth="1.8"
                                          strokeLinecap="round"
                                        />
                                      </svg>
                                    )}
                                  </span>
                                  <span
                                    className={`text-[14px] leading-relaxed ${
                                      on ? "text-muted line-through" : "text-ink"
                                    }`}
                                  >
                                    {swaps[item.id] ?? item.label}
                                  </span>
                                </button>
                                {!coachView && item.swapGroup && (
                                  <button
                                    type="button"
                                    className="shrink-0 pt-0.5 text-[11px] tracking-wide text-muted hover:text-ink"
                                    onClick={() =>
                                      onSwap(
                                        item.id,
                                        nextSwap(
                                          item.swapGroup!,
                                          swaps[item.id] ?? item.label,
                                          settings.locale,
                                        ),
                                      )
                                    }
                                  >
                                    {dict.swaps}
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            );
          })}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 border-t border-line bg-bg">
        <div className="app-pad mx-auto w-full max-w-2xl py-4 md:py-5">
        {sharePreview && (
          <p className="mb-3 line-clamp-2 text-[11px] leading-snug tracking-wide text-muted">
            {sharePreview}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] tracking-wide md:text-[13px]">
          {!coachView && (
            <>
              <button type="button" onClick={() => share("text")} className="text-ink">
                {dict.copy}
              </button>
              <button type="button" onClick={() => share("link")} className="text-muted hover:text-ink">
                {dict.link}
              </button>
              <button type="button" onClick={() => setTimerOpen(true)} className="text-muted hover:text-ink">
                {dict.timer}
              </button>
            </>
          )}
          <button type="button" onClick={() => setToolsOpen(true)} className="text-muted hover:text-ink">
            {dict.tools}
          </button>
          {!coachView && (
            <button type="button" onClick={onRestart} className="ml-auto text-muted hover:text-ink">
              {dict.reset}
            </button>
          )}
        </div>
        </div>
      </div>

      {timerOpen && (
        <RestTimer
          onClose={() => setTimerOpen(false)}
          labels={{
            rest: dict.rest,
            pause: dict.pause,
            resume: dict.resume,
            reset: dict.reset,
            close: dict.close,
          }}
        />
      )}

      <ToolsPanel
        open={toolsOpen}
        onClose={() => setToolsOpen(false)}
        dict={dict}
        plan={data}
        answers={answers}
        settings={settings}
        logs={logs}
        history={history}
        shopping={shopping}
        coachView={coachView}
        onSettings={onSettings}
        onAnswers={onAnswers}
        onLogs={onLogs}
        onShopping={onShopping}
        onMode={onMode}
        onIntensity={onIntensity}
        onRestore={onRestore}
        onToast={(msg) => {
          setSharePreview(msg);
          window.setTimeout(() => setSharePreview(null), 2200);
        }}
      />
    </div>
  );
}
