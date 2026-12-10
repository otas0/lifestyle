export type StepId =
  | "welcome"
  | "goal"
  | "age"
  | "activity"
  | "diet"
  | "sleep"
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

export interface Answers {
  goal: GoalId | null;
  age: number;
  activity: ActivityId | null;
  diet: DietId | null;
  sleep: SleepId | null;
}

export interface Recommendation {
  title: string;
  summary: string;
  diet: {
    title: string;
    points: string[];
    sampleDay: string[];
  };
  workout: {
    title: string;
    points: string[];
    weekly: string[];
  };
  lifestyle: {
    title: string;
    points: string[];
  };
  tags: string[];
}

export interface CircleOption<T extends string> {
  id: T;
  label: string;
  hint: string;
  gradient: string;
  glyph: string;
}

export interface FocusOption<T extends string> {
  id: T;
  label: string;
  detailTitle: string;
  detailSub: string;
  detailBadge: string;
}
