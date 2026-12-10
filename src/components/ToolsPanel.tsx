"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { detectLocale, LOCALE_OPTIONS, type Dict } from "@/lib/i18n";
import {
  downloadIcs,
  openNearbyMarkets,
  printPlan,
} from "@/lib/export";
import { buildShareUrl, parseShareHash } from "@/lib/share";
import { renderQrDataUrl } from "@/lib/qr";
import {
  mergeShoppingSuggestions,
  newShoppingId,
  streakCount,
  todayKey,
  upsertLog,
} from "@/lib/storage";
import { shoppingFromPlan, suggestFromFeedback } from "@/lib/recommendations";
import type {
  Answers,
  AppSettings,
  DayLog,
  Intensity,
  PlanMode,
  PlanSnapshot,
  Recommendation,
  ShoppingItem,
} from "@/lib/types";
import { systemTimezone } from "@/lib/types";
import { Chip, ChipRow, NumberRow } from "./FormStep";

const TIMEZONES = [
  "Asia/Shanghai",
  "Asia/Hong_Kong",
  "Asia/Taipei",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Asia/Singapore",
  "Asia/Bangkok",
  "Asia/Kolkata",
  "Australia/Sydney",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Pacific/Auckland",
  "UTC",
];

interface Props {
  open: boolean;
  onClose: () => void;
  dict: Dict;
  plan: Recommendation;
  answers: Answers;
  settings: AppSettings;
  logs: DayLog[];
  history: PlanSnapshot[];
  shopping: ShoppingItem[];
  coachView: boolean;
  onSettings: (patch: Partial<AppSettings>) => void;
  onAnswers: (patch: Partial<Answers>) => void;
  onLogs: (logs: DayLog[]) => void;
  onShopping: (items: ShoppingItem[]) => void;
  onMode: (mode: PlanMode) => void;
  onIntensity: (i: Intensity) => void;
  onRestore: (snap: PlanSnapshot) => void;
  onToast: (msg: string) => void;
}

export function ToolsPanel({
  open,
  onClose,
  dict,
  plan,
  answers,
  settings,
  logs,
  history,
  shopping,
  coachView,
  onSettings,
  onAnswers,
  onLogs,
  onShopping,
  onMode,
  onIntensity,
  onRestore,
  onToast,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [friendUrl, setFriendUrl] = useState("");
  const [friendNote, setFriendNote] = useState<string | null>(null);
  const [draftItem, setDraftItem] = useState("");
  const today = todayKey(answers.timezone);
  const log = logs.find((l) => l.date === today) ?? { date: today };
  const streak = streakCount(logs, answers.timezone);

  const monthDays = useMemo(() => {
    const d = new Date(`${today}T12:00:00`);
    const year = d.getFullYear();
    const month = d.getMonth();
    const count = new Date(year, month + 1, 0).getDate();
    const set = new Set(logs.filter((l) => l.checkedIn).map((l) => l.date));
    return Array.from({ length: count }, (_, i) => {
      const day = String(i + 1).padStart(2, "0");
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${day}`;
      return { key, on: set.has(key) };
    });
  }, [logs, today]);

  if (!open || typeof document === "undefined") return null;

  const patchLog = (patch: Partial<DayLog>) => {
    onLogs(upsertLog(logs, { ...log, ...patch, date: today }));
  };

  const requestReminder = async () => {
    if (!("Notification" in window)) {
      onToast(dict.notifUnavailable);
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      onToast(dict.permDenied);
      return;
    }
    onSettings({ reminderEnabled: true });
    scheduleReminder(settings.reminderHour, settings.reminderMinute, dict.checkIn);
    onToast(dict.reminders);
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/25 p-0 md:items-center md:p-5">
      <div className="app-modal flex max-h-[92dvh] w-full flex-col border border-black/10 bg-bg md:max-h-[min(880px,90dvh)]">
        <div className="app-pad flex items-center justify-between border-b border-black/10 py-4">
          <p className="text-[13px] font-medium tracking-wide text-ink">{dict.tools}</p>
          <button type="button" onClick={onClose} className="text-[12px] text-muted">
            {dict.close}
          </button>
        </div>

        <div className="app-pad mx-auto min-h-0 w-full max-w-2xl flex-1 space-y-8 overflow-y-auto py-5 text-[13px]">
          {!coachView && (
            <section>
              <p className="mb-3 text-[11px] tracking-[0.14em] text-muted">
                {dict.streak} · {streak}
              </p>
              <button
                type="button"
                className="border border-ink bg-ink px-3 py-2 text-[color:var(--bg)]"
                onClick={() => patchLog({ checkedIn: true })}
              >
                {dict.checkIn}
              </button>
              <div className="mt-4 grid grid-cols-7 gap-1">
                {monthDays.map((d) => (
                  <div
                    key={d.key}
                    className={`aspect-square ${d.on ? "bg-ink" : "bg-black/5"}`}
                    title={d.key}
                  />
                ))}
              </div>
            </section>
          )}

          {!coachView && (
            <section className="space-y-4">
              <p className="text-[11px] tracking-[0.14em] text-muted">{dict.mood}</p>
              <ChipRow>
                {([1, 2, 3, 4, 5] as const).map((n) => (
                  <Chip key={n} active={log.mood === n} onClick={() => patchLog({ mood: n })}>
                    {n}
                  </Chip>
                ))}
              </ChipRow>

              <p className="text-[11px] tracking-[0.14em] text-muted">{dict.sleepLog}</p>
              <NumberRow
                value={log.sleepHours ?? 7}
                min={3}
                max={12}
                step={0.5}
                suffix="h"
                onChange={(sleepHours) => patchLog({ sleepHours })}
              />

              <p className="text-[11px] tracking-[0.14em] text-muted">{dict.rpe}</p>
              <NumberRow
                value={log.rpe ?? 5}
                min={1}
                max={10}
                onChange={(rpe) => {
                  patchLog({ rpe });
                  const next = suggestFromFeedback({
                    mood: log.mood,
                    rpe,
                    sleepHours: log.sleepHours,
                    intensity: plan.intensity,
                  });
                  if (next) onIntensity(next);
                }}
              />

              <p className="text-[11px] tracking-[0.14em] text-muted">{dict.steps}</p>
              <NumberRow
                value={log.steps ?? 0}
                min={0}
                max={40000}
                step={100}
                onChange={(steps) => patchLog({ steps })}
              />

              <p className="text-[11px] tracking-[0.14em] text-muted">{dict.measures}</p>
              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    ["waist", dict.measureWaist],
                    ["chest", dict.measureChest],
                    ["hips", dict.measureHips],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="text-[11px] text-muted">
                    {label}
                    <input
                      type="number"
                      className="mt-1 w-full border-b border-black/15 bg-transparent py-1 text-[14px] text-ink outline-none"
                      value={log.measures?.[k] ?? ""}
                      onChange={(e) =>
                        patchLog({
                          measures: {
                            ...log.measures,
                            [k]: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                    />
                  </label>
                ))}
              </div>

              <p className="text-[11px] tracking-[0.14em] text-muted">{dict.photo}</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="text-[12px] text-muted"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const dataUrl = await compressImage(file);
                  patchLog({ photoDataUrl: dataUrl });
                }}
              />
              {log.photoDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={log.photoDataUrl} alt="" className="mt-2 h-28 w-full object-cover grayscale" />
              )}
            </section>
          )}

          <section>
            <p className="mb-3 text-[11px] tracking-[0.14em] text-muted">{dict.compare}</p>
            <input
              value={friendUrl}
              onChange={(e) => setFriendUrl(e.target.value)}
              placeholder="#p=…"
              className="w-full border-b border-black/15 bg-transparent py-2 text-[14px] text-ink outline-none"
            />
            <button
              type="button"
              className="mt-3 text-ink underline underline-offset-4"
              onClick={() => {
                const hash = friendUrl.includes("#")
                  ? friendUrl.slice(friendUrl.indexOf("#"))
                  : friendUrl.startsWith("p=")
                    ? `#${friendUrl}`
                    : `#p=${friendUrl}`;
                const parsed = parseShareHash(hash);
                if (!parsed) {
                  setFriendNote(dict.invalidLink);
                  return;
                }
                setFriendNote(
                  `${dict.compare} · ${parsed.plan.title} · ${parsed.intensity} / ${plan.intensity}`,
                );
              }}
            >
              {dict.compare}
            </button>
            {friendNote && <p className="mt-2 text-[12px] text-muted">{friendNote}</p>}
          </section>

          <section>
            <p className="mb-3 text-[11px] tracking-[0.14em] text-muted">{dict.templates}</p>
            <ChipRow>
              {(
                [
                  ["default", dict.modeDefault],
                  ["holiday", dict.holiday],
                  ["travel", dict.travel],
                  ["exam", dict.exam],
                  ["deload", dict.deload],
                ] as const
              ).map(([id, label]) => (
                <Chip key={id} active={plan.mode === id} onClick={() => onMode(id)}>
                  {label}
                </Chip>
              ))}
            </ChipRow>
          </section>

          <section className="space-y-3">
            <p className="text-[11px] tracking-[0.14em] text-muted">{dict.settings}</p>
            <Row
              label={dict.city}
              control={
                <div className="space-y-2">
                  <select
                    value={answers.timezone}
                    onChange={(e) => onAnswers({ timezone: e.target.value })}
                    className="w-full border-b border-black/15 bg-transparent py-2 text-[14px] text-ink outline-none"
                  >
                    {Array.from(
                      new Set([answers.timezone, systemTimezone(), ...TIMEZONES]),
                    ).map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="text-[12px] text-muted underline underline-offset-4 hover:text-ink"
                    onClick={() => onAnswers({ timezone: systemTimezone() })}
                  >
                    {dict.useSystemTz}
                  </button>
                </div>
              }
            />
            <Row
              label={dict.language}
              control={
                <div className="space-y-2">
                  <select
                    value={settings.locale}
                    onChange={(e) =>
                      onSettings({ locale: e.target.value as typeof settings.locale })
                    }
                    className="w-full border-b border-black/15 bg-transparent py-2 text-[14px] text-ink outline-none"
                  >
                    {LOCALE_OPTIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="text-[12px] text-muted underline underline-offset-4 hover:text-ink"
                    onClick={() => onSettings({ locale: detectLocale() })}
                  >
                    {dict.useSystemLang}
                  </button>
                </div>
              }
            />
            <Toggle
              label={dict.darkMode}
              on={settings.darkMode}
              onChange={(darkMode) => onSettings({ darkMode })}
              onLabel={dict.on}
              offLabel={dict.off}
            />
            <Toggle
              label={dict.largeType}
              on={settings.largeType}
              onChange={(largeType) => onSettings({ largeType })}
              onLabel={dict.on}
              offLabel={dict.off}
            />
            <Toggle
              label={dict.reduceMotion}
              on={settings.reduceMotion}
              onChange={(reduceMotion) => onSettings({ reduceMotion })}
              onLabel={dict.on}
              offLabel={dict.off}
            />
            <button type="button" className="text-ink underline underline-offset-4" onClick={requestReminder}>
              {dict.reminders}
            </button>
            <div className="flex items-center gap-3">
              <span className="text-muted">{dict.reminderTime}</span>
              <input
                type="time"
                value={`${String(settings.reminderHour).padStart(2, "0")}:${String(settings.reminderMinute).padStart(2, "0")}`}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(":").map(Number);
                  onSettings({ reminderHour: h, reminderMinute: m });
                  if (settings.reminderEnabled) {
                    scheduleReminder(h, m, dict.checkIn);
                  }
                }}
                className="border-b border-black/15 bg-transparent py-1 text-ink outline-none"
              />
            </div>
          </section>

          <section className="space-y-3 border-t border-black/10 pt-6">
            <Action
              onClick={() =>
                downloadIcs(
                  {
                    ...plan,
                    shopping: shopping.length
                      ? shopping.filter((s) => !s.done).map((s) => s.label)
                      : plan.shopping,
                  },
                  answers.city || answers.timezone,
                )
              }
            >
              {dict.exportIcs}
            </Action>
            <Action
              onClick={() => {
                const ok = printPlan({
                  ...plan,
                  shopping: shopping.length
                    ? shopping.filter((s) => !s.done).map((s) => s.label)
                    : plan.shopping,
                });
                if (!ok) onToast(dict.popupBlocked);
              }}
            >
              {dict.exportPdf}
            </Action>
            <Action
              onClick={async () => {
                try {
                  const url = buildShareUrl(answers, plan.intensity, plan.mode);
                  setQr(await renderQrDataUrl(url));
                } catch {
                  onToast(dict.qrFailed);
                }
              }}
            >
              {dict.qr}
            </Action>
            {qr && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="QR" className="mx-auto h-40 w-40 border border-black/10" />
            )}
            <Action
              onClick={() =>
                openNearbyMarkets(
                  answers.city || answers.timezone.split("/").pop()?.replace(/_/g, " "),
                )
              }
            >
              {dict.nearby}
            </Action>
          </section>

          {!coachView && (
            <section>
              <p className="mb-3 text-[11px] tracking-[0.14em] text-muted">
                {dict.shopping}
              </p>
              <ul className="space-y-1">
                {shopping.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onShopping(
                          shopping.map((s) =>
                            s.id === item.id ? { ...s, done: !s.done } : s,
                          ),
                        )
                      }
                      className={`flex h-[14px] w-[14px] shrink-0 items-center justify-center border border-ink ${
                        item.done ? "bg-ink" : "bg-transparent"
                      }`}
                      aria-label={item.label}
                    >
                      {item.done && (
                        <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                          <path
                            d="M2 6l3 3 5-5"
                            stroke="var(--bg)"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                    </button>
                    <input
                      value={item.label}
                      onChange={(e) =>
                        onShopping(
                          shopping.map((s) =>
                            s.id === item.id ? { ...s, label: e.target.value } : s,
                          ),
                        )
                      }
                      className={`min-w-0 flex-1 border-b border-transparent bg-transparent py-1 text-[14px] outline-none focus:border-black/15 ${
                        item.done ? "text-muted line-through" : "text-ink"
                      }`}
                    />
                    <button
                      type="button"
                      className="shrink-0 text-[11px] text-muted hover:text-ink"
                      onClick={() =>
                        onShopping(shopping.filter((s) => s.id !== item.id))
                      }
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center gap-2">
                <input
                  value={draftItem}
                  onChange={(e) => setDraftItem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    const label = draftItem.trim();
                    if (!label) return;
                    onShopping([
                      ...shopping,
                      { id: newShoppingId(), label, done: false },
                    ]);
                    setDraftItem("");
                  }}
                  placeholder={dict.itemPlaceholder}
                  className="min-w-0 flex-1 border-b border-black/15 bg-transparent py-2 text-[14px] text-ink outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  className="shrink-0 text-[12px] text-ink underline underline-offset-4"
                  onClick={() => {
                    const label = draftItem.trim();
                    if (!label) return;
                    onShopping([
                      ...shopping,
                      { id: newShoppingId(), label, done: false },
                    ]);
                    setDraftItem("");
                  }}
                >
                  {dict.addItem}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-[12px]">
                <button
                  type="button"
                  className="text-muted underline underline-offset-4 hover:text-ink"
                  onClick={() => {
                    const eat = plan.cards.find((c) => c.id === "eat");
                    if (!eat) return;
                    onShopping(
                      mergeShoppingSuggestions(shopping, shoppingFromPlan(eat)),
                    );
                  }}
                >
                  {dict.fillFromPlan}
                </button>
                <button
                  type="button"
                  className="text-muted underline underline-offset-4 hover:text-ink"
                  onClick={() => onShopping(shopping.filter((s) => !s.done))}
                >
                  {dict.clearDone}
                </button>
              </div>
            </section>
          )}

          {history.length > 0 && (
            <section>
              <p className="mb-3 text-[11px] tracking-[0.14em] text-muted">{dict.history}</p>
              <ul className="space-y-2">
                {history.slice(0, 6).map((h) => (
                  <li key={h.id}>
                    <button
                      type="button"
                      className="text-left text-muted hover:text-ink"
                      onClick={() => onRestore(h)}
                    >
                      {new Date(h.at).toLocaleString()} · {h.title} · {h.intensity}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Row({ label, control }: { label: string; control: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-muted">{label}</p>
      {control}
    </div>
  );
}

function Toggle({
  label,
  on,
  onChange,
  onLabel,
  offLabel,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
  onLabel: string;
  offLabel: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted">{label}</span>
      <ChipRow>
        <Chip active={on} onClick={() => onChange(true)}>
          {onLabel}
        </Chip>
        <Chip active={!on} onClick={() => onChange(false)}>
          {offLabel}
        </Chip>
      </ChipRow>
    </div>
  );
}

function Action({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full text-left text-ink underline decoration-black/20 underline-offset-4"
    >
      {children}
    </button>
  );
}

async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const max = 720;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.72);
}

function scheduleReminder(hour: number, minute: number, title: string) {
  const now = new Date();
  const next = new Date();
  next.setHours(hour, minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  const delay = next.getTime() - now.getTime();
  window.setTimeout(() => {
    if (Notification.permission === "granted") {
      new Notification(title);
    }
  }, Math.min(delay, 2147483647));
}
