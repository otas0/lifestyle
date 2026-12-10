import type { Answers, Intensity, PlanMode, Recommendation } from "./types";
import { DEFAULT_ANSWERS } from "./types";
import { buildRecommendation } from "./recommendations";

export function formatPlanText(plan: Recommendation): string {
  const lines = [
    plan.title,
    plan.why,
    plan.mode !== "default" ? `Mode: ${plan.mode}` : "",
    "",
    ...plan.cards.flatMap((card) => [
      `${card.label}: ${card.headline}`,
      ...card.items.map((item) => `• ${item.label}`),
      "",
    ]),
    plan.shopping.length
      ? `Shopping: ${plan.shopping.join(", ")}`
      : "",
    plan.intensity !== "default"
      ? `Adjusted: ${plan.intensity}`
      : "Starter week plan",
  ];
  return lines.filter((x) => x !== undefined).join("\n").trim();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.left = "-9999px";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

type CompactShare = {
  g?: string;
  ag?: number;
  ac?: string;
  d?: string;
  s?: string;
  h?: number;
  w?: number;
  u?: string;
  r?: number;
  inj?: string[];
  al?: string[];
  v?: string;
  eq?: string[];
  td?: number;
  cw?: 0 | 1;
  mb?: string;
  c?: string;
  tz?: string;
  i?: Intensity;
  m?: PlanMode;
  view?: "coach";
};

function toBase64Url(json: string): string {
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

function compact(answers: Answers, intensity: Intensity, mode: PlanMode, coach?: boolean): CompactShare {
  const d = DEFAULT_ANSWERS;
  const out: CompactShare = {
    g: answers.goal ?? undefined,
    ag: answers.age !== d.age ? answers.age : undefined,
    ac: answers.activity ?? undefined,
    d: answers.diet ?? undefined,
    s: answers.sleep ?? undefined,
    i: intensity !== "default" ? intensity : undefined,
    m: mode !== "default" ? mode : undefined,
  };
  if (answers.heightCm !== d.heightCm) out.h = answers.heightCm;
  if (answers.weightKg !== d.weightKg) out.w = answers.weightKg;
  if (answers.units !== "metric") out.u = answers.units;
  if (answers.rhr !== d.rhr) out.r = answers.rhr;
  if (answers.injuries.length && !(answers.injuries.length === 1 && answers.injuries[0] === "none")) {
    out.inj = answers.injuries;
  }
  if (answers.allergens.length) out.al = answers.allergens;
  if (answers.vegSubtype !== "none") out.v = answers.vegSubtype;
  if (answers.equipment.length && !(answers.equipment.length === 1 && answers.equipment[0] === "none")) {
    out.eq = answers.equipment;
  }
  if (answers.trainingDays !== 3) out.td = answers.trainingDays;
  if (answers.commuteWalk) out.cw = 1;
  if (answers.mealBudget !== "mid") out.mb = answers.mealBudget;
  if (answers.city) out.c = answers.city;
  if (answers.timezone && answers.timezone !== d.timezone) out.tz = answers.timezone;
  if (coach) out.view = "coach";
  return out;
}

function expand(data: CompactShare): {
  answers: Answers;
  intensity: Intensity;
  mode: PlanMode;
  coach: boolean;
} {
  // legacy full payload
  const legacy = data as CompactShare & { a?: Answers };
  if (legacy.a) {
    return {
      answers: { ...DEFAULT_ANSWERS, ...legacy.a },
      intensity: (legacy as { i?: Intensity }).i ?? "default",
      mode: "default",
      coach: false,
    };
  }

  return {
    answers: {
      ...DEFAULT_ANSWERS,
      goal: (data.g as Answers["goal"]) ?? DEFAULT_ANSWERS.goal,
      age: data.ag ?? DEFAULT_ANSWERS.age,
      activity: (data.ac as Answers["activity"]) ?? DEFAULT_ANSWERS.activity,
      diet: (data.d as Answers["diet"]) ?? DEFAULT_ANSWERS.diet,
      sleep: (data.s as Answers["sleep"]) ?? DEFAULT_ANSWERS.sleep,
      heightCm: data.h ?? DEFAULT_ANSWERS.heightCm,
      weightKg: data.w ?? DEFAULT_ANSWERS.weightKg,
      units: (data.u as Answers["units"]) ?? "metric",
      rhr: data.r ?? DEFAULT_ANSWERS.rhr,
      injuries: (data.inj as Answers["injuries"]) ?? ["none"],
      allergens: (data.al as Answers["allergens"]) ?? [],
      vegSubtype: (data.v as Answers["vegSubtype"]) ?? "none",
      equipment: (data.eq as Answers["equipment"]) ?? ["none"],
      trainingDays: data.td ?? 3,
      commuteWalk: data.cw === 1,
      mealBudget: (data.mb as Answers["mealBudget"]) ?? "mid",
      city: data.c ?? "",
      timezone: data.tz ?? DEFAULT_ANSWERS.timezone,
    },
    intensity: data.i ?? "default",
    mode: data.m ?? "default",
    coach: data.view === "coach",
  };
}

export function buildShareUrl(
  answers: Answers,
  intensity: Intensity,
  mode: PlanMode = "default",
  opts?: { coach?: boolean },
): string {
  const payload = compact(answers, intensity, mode, opts?.coach);
  const encoded = toBase64Url(JSON.stringify(payload));
  const origin =
    typeof window !== "undefined"
      ? window.location.origin + window.location.pathname
      : "";
  return `${origin}#p=${encoded}`;
}

export function parseShareHash(hash: string): {
  answers: Answers;
  intensity: Intensity;
  mode: PlanMode;
  coach: boolean;
  plan: Recommendation;
} | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw.startsWith("p=")) return null;
  try {
    const json = fromBase64Url(raw.slice(2));
    const data = JSON.parse(json) as CompactShare & { a?: Answers; i?: Intensity };
    const expanded = expand(data);
    return {
      ...expanded,
      plan: buildRecommendation(
        expanded.answers,
        expanded.intensity,
        expanded.mode,
      ),
    };
  } catch {
    return null;
  }
}

