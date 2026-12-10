import type { Dict } from "./i18n";
import planItems from "./planItems.json";
import { exerciseLabel, movePhrase } from "./swaps";
import type {
  Answers,
  ChecklistItem,
  Intensity,
  LocaleId,
  PlanCard,
  PlanMode,
  Recommendation,
} from "./types";

type PlanPack = (typeof planItems)["en"];

function pack(locale: LocaleId): PlanPack {
  return (planItems as Record<string, PlanPack>)[locale] ?? planItems.en;
}

function items(
  cardId: PlanCard["id"],
  labels: Array<string | { label: string; swapGroup?: string }>,
): ChecklistItem[] {
  return labels.map((entry, i) => {
    if (typeof entry === "string") return { id: `${cardId}-${i}`, label: entry };
    return { id: `${cardId}-${i}`, label: entry.label, swapGroup: entry.swapGroup };
  });
}

function filterAllergens(label: string, allergens: Answers["allergens"]): boolean {
  const map: Record<string, string[]> = {
    dairy: ["yogurt", "milk", "cheese", "butter", "優格", "酸奶", "牛乳", "乳", "yogur", "lait", "latte"],
    gluten: ["toast", "bread", "pasta", "oats", "wheat", "吐司", "面包", "麵包", "燕麦", "燕麥", "意面"],
    nuts: ["peanut", "nut", "花生", "坚果", "堅果"],
    shellfish: ["shrimp", "shell", "prawn", "虾", "蝦"],
    egg: ["egg", "蛋", "卵", "æg", "ägg"],
    soy: ["tofu", "soy", "豆腐", "豆奶", "大豆"],
  };
  const lower = label.toLowerCase();
  return !allergens.some((a) => map[a]?.some((k) => lower.includes(k.toLowerCase())));
}

function applySwaps(
  cards: PlanCard[],
  swaps: Record<string, string>,
): PlanCard[] {
  if (!Object.keys(swaps).length) return cards;
  return cards.map((card) => ({
    ...card,
    items: card.items.map((item) =>
      swaps[item.id] ? { ...item, label: swaps[item.id] } : item,
    ),
  }));
}

function goalKey(goal: NonNullable<Answers["goal"]>) {
  const map = {
    fatloss: ["goalTitleFatloss", "goalWhyFatloss"],
    muscle: ["goalTitleMuscle", "goalWhyMuscle"],
    shape: ["goalTitleShape", "goalWhyShape"],
    health: ["goalTitleHealth", "goalWhyHealth"],
    endurance: ["goalTitleEndurance", "goalWhyEndurance"],
  } as const;
  return map[goal];
}

export function buildRecommendation(
  answers: Answers,
  intensity: Intensity = "default",
  mode: PlanMode = "default",
  swaps: Record<string, string> = {},
  dict?: Dict,
  locale: LocaleId = "en",
): Recommendation {
  const d = dict;
  const p = pack(locale);
  const goal = answers.goal ?? "health";
  const activity = answers.activity ?? "moderate";
  const diet = answers.diet ?? "balanced";
  const sleep = answers.sleep ?? "good";
  const [titleKey, whyKey] = goalKey(goal);
  const titleBase = d ? d[titleKey] : planFallbackTitle(goal);
  const whyBase = d ? d[whyKey] : planFallbackWhy(goal);

  let cards = [
    eatCard(answers, diet, goal, intensity, p, d),
    moveCard(answers, activity, goal, intensity, mode, p, d, locale),
    recoverCard(answers, sleep, intensity, mode, p, d),
  ];

  if (mode === "holiday" || mode === "exam") {
    const tag = d
      ? mode === "holiday"
        ? d.modeLight
        : d.modeExam
      : mode === "holiday"
        ? "light"
        : "exam";
    cards = cards.map((c) => ({
      ...c,
      items: items(
        c.id,
        c.items.slice(0, Math.max(1, c.items.length - 1)).map((x) => ({
          label: x.label,
          swapGroup: x.swapGroup,
        })),
      ),
      headline: `${c.headline} · ${tag}`,
    }));
  }

  if (mode === "deload") {
    cards = [
      {
        ...cards[0],
        headline: p.recover.maintain,
        items: items("eat", cards[0].items.slice(0, 2).map((x) => x.label)),
      },
      {
        id: "move",
        label: d?.cardMove ?? "Move",
        headline: p.move.deloadHeadline,
        detailTitle: d?.thisWeek ?? "This week",
        tone: "mint",
        items: items("move", [
          { label: p.move.deload1, swapGroup: "cardio" },
          { label: p.move.deload2, swapGroup: "mobility" },
        ]),
      },
      {
        ...cards[2],
        headline: p.recover.prioritize,
        items: items("recover", [p.recover.wake, p.recover.restAfternoon]),
      },
    ];
  }

  if (mode === "travel") {
    cards[1] = {
      id: "move",
      label: d?.cardMove ?? "Move",
      headline: p.move.hotelHeadline,
      detailTitle: d?.thisWeek ?? "This week",
      tone: "mint",
      items: items("move", [
        { label: p.move.deload1, swapGroup: "squat" },
        { label: p.move.easyWalk, swapGroup: "cardio" },
        { label: p.move.deload2, swapGroup: "mobility" },
      ]),
    };
  }

  cards = applySwaps(cards, swaps);

  let why = whyBase;
  if (intensity === "easier") {
    why = `${whyBase} ${d?.whyEasier ?? "Dialed down so it feels doable."}`;
  } else if (intensity === "harder") {
    why = `${whyBase} ${d?.whyHarder ?? "Nudged up for a bit more challenge."}`;
  }
  if (answers.rhr >= 75) {
    why += ` ${d?.whyHighHr ?? ""}`.trimEnd();
  }
  if (answers.commuteWalk) {
    why += ` ${d?.whyCommute ?? ""}`.trimEnd();
  }

  return {
    title: mode === "default" ? titleBase : `${titleBase} · ${mode}`,
    why,
    intensity,
    mode,
    cards,
    shopping: shoppingFromPlan(cards[0]),
  };
}

function planFallbackTitle(goal: NonNullable<Answers["goal"]>) {
  return {
    fatloss: "Fat-loss starter",
    muscle: "Muscle-building starter",
    shape: "Recomposition starter",
    health: "Feel-better starter",
    endurance: "Endurance starter",
  }[goal];
}

function planFallbackWhy(goal: NonNullable<Answers["goal"]>) {
  return {
    fatloss: "A light deficit, steady protein, and movement you can repeat.",
    muscle: "Progressive training plus enough protein to recover.",
    shape: "Strength, posture, and meals that stay consistent.",
    health: "Simple food, regular movement, and sleep you protect.",
    endurance: "Mostly easy aerobic work, with recovery built in.",
  }[goal];
}

function eatCard(
  answers: Answers,
  diet: NonNullable<Answers["diet"]>,
  goal: NonNullable<Answers["goal"]>,
  intensity: Intensity,
  p: PlanPack,
  d?: Dict,
): PlanCard {
  let labels: string[];
  let headline: string;

  if (answers.vegSubtype === "vegan") {
    labels = [...p.eat.vegan];
    headline = p.eat.headlinePlant;
  } else if (answers.vegSubtype === "ovo" || diet === "vegetarian") {
    labels = [...p.eat.ovo];
    headline = p.eat.headlinePlant;
  } else if (diet === "highprotein" || goal === "muscle") {
    labels = [...p.eat.highprotein];
    headline = p.eat.headlineProtein;
  } else if (diet === "lowcarb" || goal === "fatloss") {
    labels = [...p.eat.lowcarb];
    headline = p.eat.headlineSugar;
  } else if (diet === "light") {
    labels = [...p.eat.light];
    headline = p.eat.headlineLight;
  } else {
    labels = [...p.eat.balanced];
    headline = p.eat.headlineVeg;
  }

  if (answers.mealBudget === "low") {
    headline = `${headline} · ${p.eat.headlineBudget}`;
  }

  labels = labels.filter((l) => filterAllergens(l, answers.allergens));
  if (!labels.length) labels = [...p.eat.balanced].slice(0, 2);

  const base: PlanCard = {
    id: "eat",
    label: d?.cardEat ?? "Eat",
    headline,
    detailTitle: d?.thisWeek ?? "This week",
    tone: "peach",
    items: items("eat", labels),
  };

  if (intensity === "easier") {
    base.headline = `${base.headline} — ${p.eat.headlineSimple}`;
    base.items = items("eat", base.items.slice(0, 2).map((x) => x.label));
  } else if (intensity === "harder") {
    base.items = items("eat", [...base.items.map((x) => x.label), p.eat.snack]);
  }
  return base;
}

function moveCard(
  answers: Answers,
  activity: NonNullable<Answers["activity"]>,
  goal: NonNullable<Answers["goal"]>,
  intensity: Intensity,
  mode: PlanMode,
  p: PlanPack,
  d?: Dict,
  locale: LocaleId = "en",
): PlanCard {
  const days = Math.min(6, Math.max(2, answers.trainingDays || 3));
  const hasGym =
    answers.equipment.includes("gym") || answers.equipment.includes("dumbbells");
  const bands = answers.equipment.includes("bands");
  const knee = answers.injuries.includes("knee");
  const shoulder = answers.injuries.includes("shoulder");
  const back = answers.injuries.includes("back");

  const squat = exerciseLabel(
    knee ? "sit_to_stand" : hasGym ? "goblet_squat" : "bodyweight_squat",
    locale,
  );
  const push = exerciseLabel(shoulder ? "wall_push_up" : "push_up", locale);
  const hinge = exerciseLabel(back ? "glute_bridge" : "hip_hinge", locale);
  const pull = exerciseLabel(bands ? "band_row" : "towel_row", locale);
  const cardio = answers.equipment.includes("bike")
    ? exerciseLabel("easy_bike", locale)
    : p.move.easyWalk.replace("20–25", "30");

  let chosen: Array<{ label: string; swapGroup?: string }> = [
    {
      label: movePhrase("strength", locale, { a: squat, b: hinge }),
      swapGroup: "squat",
    },
    {
      label: movePhrase("upper", locale, { a: push, b: pull }),
      swapGroup: "push",
    },
    { label: cardio, swapGroup: "cardio" },
    { label: movePhrase("core_mobility", locale), swapGroup: "core" },
    { label: movePhrase("easy_aerobic", locale), swapGroup: "cardio" },
    { label: movePhrase("full_body", locale), swapGroup: "squat" },
  ].slice(0, days);

  if (activity === "sedentary" || activity === "light") {
    chosen = [
      { label: cardio, swapGroup: "cardio" },
      {
        label: movePhrase(bands ? "band_plank" : "bodyweight_plank", locale),
        swapGroup: "core",
      },
      { label: p.move.mobilityCore, swapGroup: "mobility" },
    ].slice(0, Math.min(days, 3));
  } else if (goal === "endurance") {
    chosen = [
      { label: cardio, swapGroup: "cardio" },
      { label: movePhrase("steady_cardio", locale), swapGroup: "cardio" },
      {
        label: movePhrase("strength", locale, { a: squat, b: push }),
        swapGroup: "squat",
      },
      { label: movePhrase("long_easy", locale), swapGroup: "cardio" },
    ].slice(0, days);
  }

  if (answers.commuteWalk) {
    chosen = [...chosen, { label: p.move.commute, swapGroup: "cardio" }];
  }

  const base: PlanCard = {
    id: "move",
    label: d?.cardMove ?? "Move",
    headline: p.move.sessions.replace("{n}", String(days)),
    detailTitle: d?.thisWeek ?? "This week",
    tone: "mint",
    items: items("move", chosen),
  };

  if (intensity === "easier" || mode === "holiday") {
    base.headline = p.move.easierHeadline;
    base.items = items("move", [
      { label: p.move.easyWalk, swapGroup: "cardio" },
      { label: p.move.mobilityCore, swapGroup: "mobility" },
      { label: p.move.optionalStroll, swapGroup: "cardio" },
    ]);
  } else if (intensity === "harder") {
    base.headline = p.move.harderHeadline;
    base.items = items("move", [
      ...base.items.map((x) => ({
        label: x.label.replace(/(\d+)\s*min/, (_, n) => `${Number(n) + 10} min`),
        swapGroup: x.swapGroup,
      })),
      { label: p.move.extraWalk, swapGroup: "cardio" },
    ]);
  }
  return base;
}

function recoverCard(
  answers: Answers,
  sleep: NonNullable<Answers["sleep"]>,
  intensity: Intensity,
  mode: PlanMode,
  p: PlanPack,
  d?: Dict,
): PlanCard {
  const labels =
    sleep === "poor" || sleep === "fair"
      ? [p.recover.wake, p.recover.screens, p.recover.caffeine]
      : [p.recover.earlier, p.recover.water, p.recover.reassess];

  if (answers.rhr >= 75) labels.push(p.recover.restHr);
  if (answers.timezone) {
    labels.push(p.recover.protectTz.replace("{tz}", answers.timezone));
  }

  const base: PlanCard = {
    id: "recover",
    label: d?.cardRecover ?? "Recover",
    headline:
      sleep === "poor" || sleep === "fair"
        ? p.recover.poorHeadline
        : p.recover.goodHeadline,
    detailTitle: d?.thisWeek ?? "This week",
    tone: "sky",
    items: items("recover", labels),
  };

  if (intensity === "easier" || mode === "exam") {
    base.headline = p.recover.oneHabit;
    base.items = items("recover", [base.items[0].label]);
  } else if (intensity === "harder") {
    base.items = items("recover", [
      ...base.items.map((x) => x.label),
      p.recover.windDown,
    ]);
  }
  return base;
}

export function shoppingFromPlan(eat: PlanCard): string[] {
  const bag = new Set<string>();
  for (const item of eat.items) {
    const raw = item.label.replace(/^[^:]+:\s*/, "");
    raw
      .split(/\s*\+\s*|\s*,\s*|\s*&\s*|\s+and\s+/i)
      .map((part) => part.trim())
      .filter((part) => part.length > 1 && part.length < 48)
      .forEach((part) => bag.add(part.replace(/\s+/g, " ")));
  }
  return Array.from(bag);
}

export function suggestFromFeedback(input: {
  mood?: number;
  rpe?: number;
  sleepHours?: number;
  intensity: Intensity;
}): Intensity | null {
  const { mood, rpe, sleepHours, intensity } = input;
  if (rpe && rpe >= 8 && intensity !== "easier") return "easier";
  if (sleepHours !== undefined && sleepHours < 6 && intensity !== "easier")
    return "easier";
  if (mood && mood <= 2 && intensity !== "easier") return "easier";
  if (mood && mood >= 4 && rpe && rpe <= 5 && intensity === "easier")
    return "default";
  if (mood && mood >= 4 && rpe && rpe <= 6 && intensity === "default")
    return "harder";
  return null;
}

export function shouldSuggestDeload(
  weeksCompleted: number,
  logs: { rpe?: number }[],
): boolean {
  if (weeksCompleted > 0 && weeksCompleted % 4 === 0) return true;
  const recent = logs
    .slice(-5)
    .map((l) => l.rpe)
    .filter((n): n is number => typeof n === "number");
  if (recent.length >= 3 && recent.every((n) => n >= 8)) return true;
  return false;
}
