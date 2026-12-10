import type { Dict } from "./i18n";
import type {
  ActivityId,
  AllergenId,
  DietId,
  EquipmentId,
  FocusOption,
  GoalId,
  InjuryId,
  MealBudget,
  SleepId,
  StepId,
  VegSubtype,
} from "./types";

export const STEPS: StepId[] = [
  "welcome",
  "goal",
  "age",
  "activity",
  "diet",
  "sleep",
  "body",
  "limits",
  "setup",
  "result",
];

export function stepTitles(
  dict: Dict,
): Record<Exclude<StepId, "welcome" | "result">, string> {
  return {
    goal: dict.stepGoal,
    age: dict.stepAge,
    activity: dict.stepActivity,
    diet: dict.stepDiet,
    sleep: dict.stepSleep,
    body: dict.body,
    limits: dict.limits,
    setup: dict.setup,
  };
}

function focus<T extends string>(
  id: T,
  label: string,
): FocusOption<T> {
  return {
    id,
    label,
    detailTitle: label,
    detailSub: "",
    detailBadge: "",
  };
}

export function goalOptions(dict: Dict): FocusOption<GoalId>[] {
  return [
    focus("fatloss", dict.goalFatloss),
    focus("muscle", dict.goalMuscle),
    focus("shape", dict.goalShape),
    focus("health", dict.goalHealth),
    focus("endurance", dict.goalEndurance),
  ];
}

export function activityOptions(dict: Dict): FocusOption<ActivityId>[] {
  return [
    focus("sedentary", dict.activitySedentary),
    focus("light", dict.activityLight),
    focus("moderate", dict.activityModerate),
    focus("active", dict.activityActive),
    focus("athlete", dict.activityAthlete),
  ];
}

export function dietOptions(dict: Dict): FocusOption<DietId>[] {
  return [
    focus("balanced", dict.dietBalanced),
    focus("highprotein", dict.dietHighprotein),
    focus("lowcarb", dict.dietLowcarb),
    focus("vegetarian", dict.dietVegetarian),
    focus("light", dict.dietLight),
  ];
}

export function sleepOptions(dict: Dict): FocusOption<SleepId>[] {
  return [
    focus("poor", dict.sleepPoor),
    focus("fair", dict.sleepFair),
    focus("good", dict.sleepGood),
    focus("great", dict.sleepGreat),
  ];
}

export function injuryOptions(dict: Dict): { id: InjuryId; label: string }[] {
  return [
    { id: "none", label: dict.injuryNone },
    { id: "knee", label: dict.injuryKnee },
    { id: "shoulder", label: dict.injuryShoulder },
    { id: "back", label: dict.injuryBack },
    { id: "wrist", label: dict.injuryWrist },
  ];
}

export function allergenOptions(dict: Dict): { id: AllergenId; label: string }[] {
  return [
    { id: "dairy", label: dict.allergenDairy },
    { id: "gluten", label: dict.allergenGluten },
    { id: "nuts", label: dict.allergenNuts },
    { id: "shellfish", label: dict.allergenShellfish },
    { id: "egg", label: dict.allergenEgg },
    { id: "soy", label: dict.allergenSoy },
  ];
}

export function equipmentOptions(
  dict: Dict,
): { id: EquipmentId; label: string }[] {
  return [
    { id: "none", label: dict.equipNone },
    { id: "bands", label: dict.equipBands },
    { id: "dumbbells", label: dict.equipDumbbells },
    { id: "gym", label: dict.equipGym },
    { id: "bike", label: dict.equipBike },
  ];
}

export function vegOptions(dict: Dict): { id: VegSubtype; label: string }[] {
  return [
    { id: "none", label: dict.vegNone },
    { id: "ovo", label: dict.ovo },
    { id: "vegan", label: dict.vegan },
  ];
}

export function budgetOptions(dict: Dict): { id: MealBudget; label: string }[] {
  return [
    { id: "low", label: dict.low },
    { id: "mid", label: dict.mid },
    { id: "flex", label: dict.flex },
  ];
}
