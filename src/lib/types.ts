export type StepId =
  | "welcome"
  | "goal"
  | "age"
  | "activity"
  | "diet"
  | "sleep"
  | "body"
  | "limits"
  | "setup"
  | "result";

export type GoalId = "fatloss" | "muscle" | "shape" | "health" | "endurance";
export type ActivityId =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "athlete";
export type DietId =
  | "balanced"
  | "highprotein"
  | "lowcarb"
  | "vegetarian"
  | "light";
export type SleepId = "poor" | "fair" | "good" | "great";

export type Intensity = "easier" | "default" | "harder";
export type UnitSystem = "metric" | "imperial";
export type VegSubtype = "none" | "ovo" | "vegan";
export type MealBudget = "low" | "mid" | "flex";
export type InjuryId = "none" | "knee" | "shoulder" | "back" | "wrist";
export type EquipmentId = "none" | "bands" | "dumbbells" | "gym" | "bike";
export type AllergenId =
  | "dairy"
  | "gluten"
  | "nuts"
  | "shellfish"
  | "egg"
  | "soy";
export type LocaleId =
  | "en"
  | "zh"
  | "zh-TW"
  | "ja"
  | "ko"
  | "es"
  | "pt"
  | "fr"
  | "it"
  | "el"
  | "ca"
  | "sv"
  | "nb"
  | "da"
  | "fi"
  | "is";
export type PlanMode = "default" | "holiday" | "travel" | "exam" | "deload";

export interface Answers {
  goal: GoalId | null;
  age: number;
  activity: ActivityId | null;
  diet: DietId | null;
  sleep: SleepId | null;
  heightCm: number;
  weightKg: number;
  units: UnitSystem;
  rhr: number;
  injuries: InjuryId[];
  allergens: AllergenId[];
  vegSubtype: VegSubtype;
  equipment: EquipmentId[];
  trainingDays: number;
  commuteWalk: boolean;
  mealBudget: MealBudget;
  city: string;
  timezone: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  swapGroup?: string;
}

export interface PlanCard {
  id: "eat" | "move" | "recover";
  label: string;
  headline: string;
  detailTitle: string;
  items: ChecklistItem[];
  tone: "peach" | "mint" | "sky" | "butter" | "lilac";
}

export interface Recommendation {
  title: string;
  why: string;
  intensity: Intensity;
  mode: PlanMode;
  cards: PlanCard[];
  shopping: string[];
}

export type CheckedMap = Record<string, boolean>;

export interface AppSettings {
  locale: LocaleId;
  darkMode: boolean;
  largeType: boolean;
  reduceMotion: boolean;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
}

export interface Measures {
  waist?: number;
  chest?: number;
  hips?: number;
}

export interface DayLog {
  date: string;
  checkedIn?: boolean;
  mood?: 1 | 2 | 3 | 4 | 5;
  sleepHours?: number;
  rpe?: number;
  steps?: number;
  photoDataUrl?: string;
  measures?: Measures;
}

export interface PlanSnapshot {
  id: string;
  at: number;
  intensity: Intensity;
  mode: PlanMode;
  answers: Answers;
  title: string;
}

export interface ShoppingItem {
  id: string;
  label: string;
  done: boolean;
}

export interface PersistedState {
  version: 2;
  step: StepId;
  answers: Answers;
  intensity: Intensity;
  mode: PlanMode;
  checked: CheckedMap;
  weeksCompleted: number;
  settings: AppSettings;
  logs: DayLog[];
  history: PlanSnapshot[];
  shopping: ShoppingItem[];
  swaps: Record<string, string>;
  updatedAt: number;
}

export interface FocusOption<T extends string> {
  id: T;
  label: string;
  detailTitle: string;
  detailSub: string;
  detailBadge: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  locale: "en",
  darkMode: false,
  largeType: false,
  reduceMotion: false,
  reminderEnabled: false,
  reminderHour: 9,
  reminderMinute: 0,
};

export const DEFAULT_ANSWERS: Answers = {
  goal: "health",
  age: 28,
  activity: "moderate",
  diet: "balanced",
  sleep: "good",
  heightCm: 170,
  weightKg: 65,
  units: "metric",
  rhr: 62,
  injuries: ["none"],
  allergens: [],
  vegSubtype: "none",
  equipment: ["none"],
  trainingDays: 3,
  commuteWalk: false,
  mealBudget: "mid",
  city: "",
  timezone: "UTC",
};

export function systemTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
