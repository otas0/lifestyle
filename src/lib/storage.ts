import { htmlLang, LOCALE_OPTIONS } from "./i18n";
import {
  DEFAULT_ANSWERS,
  DEFAULT_SETTINGS,
  type Answers,
  type AppSettings,
  type DayLog,
  type LocaleId,
  type PersistedState,
  type PlanMode,
  type PlanSnapshot,
  type ShoppingItem,
} from "./types";

const LOCALE_SET = new Set(LOCALE_OPTIONS.map((l) => l.id));

function normalizeLocale(locale: unknown): LocaleId {
  if (typeof locale === "string" && LOCALE_SET.has(locale as LocaleId)) {
    return locale as LocaleId;
  }
  return DEFAULT_SETTINGS.locale;
}

const KEY = "plan-v2";
const LEGACY = "plan-v1";

function migrateAnswers(raw: Partial<Answers> | undefined): Answers {
  return {
    ...DEFAULT_ANSWERS,
    ...(raw ?? {}),
    injuries: raw?.injuries?.length ? raw.injuries : DEFAULT_ANSWERS.injuries,
    allergens: raw?.allergens ?? [],
    equipment: raw?.equipment?.length ? raw.equipment : DEFAULT_ANSWERS.equipment,
  };
}

function emptyState(): PersistedState {
  return {
    version: 2,
    step: "welcome",
    answers: { ...DEFAULT_ANSWERS },
    intensity: "default",
    mode: "default",
    checked: {},
    weeksCompleted: 0,
    settings: { ...DEFAULT_SETTINGS },
    logs: [],
    history: [],
    shopping: [],
    swaps: {},
    updatedAt: Date.now(),
  };
}

export function loadState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<PersistedState> & {
      version?: number;
    };
    const base = emptyState();
    return {
      ...base,
      ...data,
      version: 2,
      answers: migrateAnswers(data.answers),
      intensity: data.intensity ?? "default",
      mode: (data.mode as PlanMode) ?? "default",
      checked: data.checked ?? {},
      weeksCompleted: data.weeksCompleted ?? 0,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(data.settings ?? {}),
        locale: normalizeLocale(data.settings?.locale),
      },
      logs: data.logs ?? [],
      history: data.history ?? [],
      shopping: Array.isArray(data.shopping) ? (data.shopping as ShoppingItem[]) : [],
      swaps: data.swaps ?? {},
      step: data.step ?? "welcome",
    };
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ ...state, version: 2, updatedAt: Date.now() }),
    );
  } catch {
    // quota / private mode
  }
}

export function clearState(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY);
  } catch {
    // ignore
  }
}

export function hasSavedPlan(state: PersistedState | null): boolean {
  return Boolean(
    state &&
      state.answers.goal &&
      state.answers.activity &&
      state.answers.diet &&
      state.answers.sleep,
  );
}

export function todayKey(tz?: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: tz || undefined,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function upsertLog(logs: DayLog[], patch: DayLog): DayLog[] {
  const i = logs.findIndex((l) => l.date === patch.date);
  if (i < 0) return [...logs, patch].slice(-120);
  const next = [...logs];
  next[i] = { ...next[i], ...patch, measures: { ...next[i].measures, ...patch.measures } };
  return next;
}

export function streakCount(logs: DayLog[], tz?: string): number {
  const set = new Set(logs.filter((l) => l.checkedIn).map((l) => l.date));
  let n = 0;
  const d = new Date(`${todayKey(tz)}T12:00:00`);
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (!set.has(key)) break;
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function pushHistory(
  history: PlanSnapshot[],
  snap: Omit<PlanSnapshot, "id">,
): PlanSnapshot[] {
  const item: PlanSnapshot = { ...snap, id: `${snap.at}` };
  return [item, ...history].slice(0, 20);
}

export function applySettingsToDom(settings: AppSettings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = settings.darkMode ? "dark" : "light";
  root.dataset.type = settings.largeType ? "large" : "normal";
  root.dataset.motion = settings.reduceMotion ? "reduce" : "ok";
  root.lang = htmlLang(settings.locale);
}

export function newShoppingId(): string {
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function mergeShoppingSuggestions(
  current: ShoppingItem[],
  suggestions: string[],
): ShoppingItem[] {
  const existing = new Set(current.map((i) => i.label.trim().toLowerCase()));
  const additions = suggestions
    .map((label) => label.trim())
    .filter((label) => label && !existing.has(label.toLowerCase()))
    .map((label) => ({ id: newShoppingId(), label, done: false }));
  return [...current, ...additions];
}
