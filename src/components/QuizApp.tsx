"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  activityOptions,
  allergenOptions,
  budgetOptions,
  dietOptions,
  equipmentOptions,
  goalOptions,
  injuryOptions,
  sleepOptions,
  STEPS,
  stepTitles,
  vegOptions,
} from "@/lib/questions";
import { asset } from "@/lib/asset";
import { detectLocale, t } from "@/lib/i18n";
import { buildRecommendation } from "@/lib/recommendations";
import { parseShareHash } from "@/lib/share";
import {
  applySettingsToDom,
  clearState,
  hasSavedPlan,
  loadState,
  pushHistory,
  saveState,
} from "@/lib/storage";
import {
  DEFAULT_ANSWERS,
  DEFAULT_SETTINGS,
  systemTimezone,
  type Answers,
  type AppSettings,
  type CheckedMap,
  type DayLog,
  type Intensity,
  type PlanMode,
  type PlanSnapshot,
  type ShoppingItem,
  type StepId,
} from "@/lib/types";
import { AgeWheelPicker } from "./AgeWheelPicker";
import { BodyStep } from "./BodyStep";
import { LimitsStep } from "./LimitsStep";
import { ProgressHeader } from "./ProgressHeader";
import { ResultView } from "./ResultView";
import { SetupStep } from "./SetupStep";
import { VerticalFocusPicker } from "./VerticalFocusPicker";

export function QuizApp() {
  const [hydrated, setHydrated] = useState(false);
  const [step, setStep] = useState<StepId>("welcome");
  const [answers, setAnswers] = useState<Answers>({ ...DEFAULT_ANSWERS });
  const [intensity, setIntensity] = useState<Intensity>("default");
  const [mode, setMode] = useState<PlanMode>("default");
  const [checked, setChecked] = useState<CheckedMap>({});
  const [weeksCompleted, setWeeksCompleted] = useState(0);
  const [settings, setSettings] = useState<AppSettings>({ ...DEFAULT_SETTINGS });
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [history, setHistory] = useState<PlanSnapshot[]>([]);
  const [shopping, setShopping] = useState<ShoppingItem[]>([]);
  const [swaps, setSwaps] = useState<Record<string, string>>({});
  const [coachView, setCoachView] = useState(false);
  const [direction, setDirection] = useState(1);
  const [savedAvailable, setSavedAvailable] = useState(false);

  const dict = t(settings.locale);

  useEffect(() => {
    const tz = systemTimezone();
    const shared = parseShareHash(window.location.hash);
    if (shared) {
      setAnswers({
        ...shared.answers,
        timezone: shared.answers.timezone || tz,
        city: "",
      });
      setIntensity(shared.intensity);
      setMode(shared.mode);
      setChecked({});
      setWeeksCompleted(0);
      setCoachView(shared.coach);
      setStep("result");
      setSavedAvailable(false);
      setHydrated(true);
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    const saved = loadState();
    if (saved) {
      setAnswers({
        ...saved.answers,
        timezone: saved.answers.timezone || tz,
        city: "",
      });
      setIntensity(saved.intensity ?? "default");
      setMode(saved.mode ?? "default");
      setChecked(saved.checked ?? {});
      setWeeksCompleted(saved.weeksCompleted ?? 0);
      setSettings(saved.settings ?? DEFAULT_SETTINGS);
      setLogs(saved.logs ?? []);
      setHistory(saved.history ?? []);
      setShopping(saved.shopping ?? []);
      setSwaps(saved.swaps ?? {});
      applySettingsToDom(saved.settings ?? DEFAULT_SETTINGS);
      setSavedAvailable(hasSavedPlan(saved));
      if (saved.step !== "welcome" && saved.step !== "result") {
        setStep(saved.step);
      }
    } else {
      const detected = {
        ...DEFAULT_SETTINGS,
        locale: detectLocale(),
      };
      setAnswers({ ...DEFAULT_ANSWERS, timezone: tz, city: "" });
      setSettings(detected);
      applySettingsToDom(detected);
    }
    setHydrated(true);

    const onBip = (e: Event) => {
      e.preventDefault();
      const ev = e as Event & { prompt: () => Promise<void> };
      (window as unknown as { deferredInstall?: { prompt: () => Promise<void> } }).deferredInstall =
        ev;
    };
    window.addEventListener("beforeinstallprompt", onBip as EventListener);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(asset("/sw.js")).catch(() => undefined);
    }
    return () => window.removeEventListener("beforeinstallprompt", onBip as EventListener);
  }, []);

  useEffect(() => {
    if (!hydrated || coachView) return;
    saveState({
      version: 2,
      step,
      answers,
      intensity,
      mode,
      checked,
      weeksCompleted,
      settings,
      logs,
      history,
      shopping,
      swaps,
      updatedAt: Date.now(),
    });
  }, [
    hydrated,
    coachView,
    step,
    answers,
    intensity,
    mode,
    checked,
    weeksCompleted,
    settings,
    logs,
    history,
    shopping,
    swaps,
  ]);

  useEffect(() => {
    applySettingsToDom(settings);
  }, [settings]);

  const stepIndex = STEPS.indexOf(step);
  const progress =
    step === "welcome" ? 0 : step === "result" ? 1 : stepIndex / (STEPS.length - 1);

  const titles = stepTitles(dict);

  const recommendation = useMemo(
    () =>
      step === "result"
        ? buildRecommendation(
            answers,
            intensity,
            mode,
            swaps,
            dict,
            settings.locale,
          )
        : null,
    [answers, intensity, mode, swaps, step, dict, settings.locale],
  );

  const goTo = (next: StepId, dir = 1) => {
    setDirection(dir);
    setStep(next);
  };

  const goNext = () => {
    const i = STEPS.indexOf(step);
    if (i < STEPS.length - 1) goTo(STEPS[i + 1], 1);
  };

  const goBack = () => {
    const i = STEPS.indexOf(step);
    if (i > 0) goTo(STEPS[i - 1], -1);
  };

  const restart = () => {
    clearState();
    setAnswers({
      ...DEFAULT_ANSWERS,
      timezone: systemTimezone(),
      city: "",
    });
    setIntensity("default");
    setMode("default");
    setChecked({});
    setWeeksCompleted(0);
    setLogs([]);
    setHistory([]);
    setShopping([]);
    setSwaps({});
    setCoachView(false);
    setSavedAvailable(false);
    goTo("welcome", -1);
  };

  const snapshot = (nextIntensity: Intensity, nextMode: PlanMode) => {
    if (!recommendation) return;
    setHistory((h) =>
      pushHistory(h, {
        at: Date.now(),
        intensity: nextIntensity,
        mode: nextMode,
        answers,
        title: recommendation.title,
      }),
    );
  };

  const onIntensity = (next: Intensity) => {
    snapshot(intensity, mode);
    setIntensity(next);
    setChecked({});
    setSwaps({});
  };

  const onMode = (next: PlanMode) => {
    snapshot(intensity, mode);
    setMode(next);
    setChecked({});
    setSwaps({});
  };

  const onKeepWeek = () => {
    snapshot(intensity, mode);
    setWeeksCompleted((w) => w + 1);
    setIntensity("default");
    setMode("default");
    setChecked({});
    setSwaps({});
  };

  const onToggleCheck = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const onRestore = (snap: PlanSnapshot) => {
    setAnswers(snap.answers);
    setIntensity(snap.intensity);
    setMode(snap.mode);
    setChecked({});
    setSwaps({});
  };

  const canContinue =
    step === "goal"
      ? !!answers.goal
      : step === "activity"
        ? !!answers.activity
        : step === "diet"
          ? !!answers.diet
          : step === "sleep"
            ? !!answers.sleep
            : true;

  const motionOff = settings.reduceMotion;

  if (!hydrated) {
    return (
      <div className="app-shell relative mx-auto flex items-center justify-center">
        <p className="text-[12px] tracking-wide text-muted">{dict.loading}</p>
      </div>
    );
  }

  return (
    <div className="app-shell relative mx-auto flex flex-col overflow-hidden">
      {step !== "welcome" && step !== "result" && (
        <ProgressHeader
          title={titles[step as keyof typeof titles]}
          progress={progress}
          onBack={goBack}
          backLabel={dict.back}
        />
      )}

      {step === "result" && !coachView && (
        <ProgressHeader title="" progress={1} onBack={goBack} backLabel={dict.back} />
      )}

      <div className="relative z-10 min-h-0 flex-1">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={step === "result" ? resultVariants : pageVariants}
            initial={motionOff ? false : "enter"}
            animate="center"
            exit={motionOff ? undefined : "exit"}
            transition={
              motionOff
                ? { duration: 0 }
                : step === "result"
                  ? { duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
            }
            className="absolute inset-0 flex flex-col"
          >
            {step === "welcome" && (
              <Welcome
                dict={dict}
                onStart={() => {
                  setAnswers({
                    ...DEFAULT_ANSWERS,
                    timezone: systemTimezone(),
                    city: "",
                  });
                  setIntensity("default");
                  setMode("default");
                  setChecked({});
                  setWeeksCompleted(0);
                  setSwaps({});
                  setCoachView(false);
                  setSavedAvailable(false);
                  goTo("goal", 1);
                }}
                onContinue={savedAvailable ? () => goTo("result", 1) : undefined}
              />
            )}

            {step === "goal" && (
              <VerticalFocusPicker
                options={goalOptions(dict)}
                value={answers.goal}
                onChange={(goal) => setAnswers((a) => ({ ...a, goal }))}
              />
            )}

            {step === "age" && (
              <AgeWheelPicker
                value={answers.age}
                onChange={(age) => setAnswers((a) => ({ ...a, age }))}
                yearsLabel={dict.yearsOld}
              />
            )}

            {step === "activity" && (
              <VerticalFocusPicker
                options={activityOptions(dict)}
                value={answers.activity}
                onChange={(activity) => setAnswers((a) => ({ ...a, activity }))}
              />
            )}

            {step === "diet" && (
              <VerticalFocusPicker
                options={dietOptions(dict)}
                value={answers.diet}
                onChange={(diet) => setAnswers((a) => ({ ...a, diet }))}
              />
            )}

            {step === "sleep" && (
              <VerticalFocusPicker
                options={sleepOptions(dict)}
                value={answers.sleep}
                onChange={(sleep) => setAnswers((a) => ({ ...a, sleep }))}
              />
            )}

            {step === "body" && (
              <BodyStep
                answers={answers}
                onChange={(patch) => setAnswers((a) => ({ ...a, ...patch }))}
                labels={{
                  height: dict.height,
                  weight: dict.weight,
                  units: dict.units,
                  rhr: dict.rhr,
                  metric: dict.metric,
                  imperial: dict.imperial,
                }}
              />
            )}

            {step === "limits" && (
              <LimitsStep
                answers={answers}
                onChange={(patch) => setAnswers((a) => ({ ...a, ...patch }))}
                labels={{
                  injuries: dict.injuries,
                  allergens: dict.allergens,
                  vegSubtype: dict.vegSubtype,
                }}
                injuryOptions={injuryOptions(dict)}
                allergenOptions={allergenOptions(dict)}
                vegOptions={vegOptions(dict)}
              />
            )}

            {step === "setup" && (
              <SetupStep
                answers={answers}
                onChange={(patch) => setAnswers((a) => ({ ...a, ...patch }))}
                labels={{
                  equipment: dict.equipment,
                  trainingDays: dict.trainingDays,
                  commute: dict.commute,
                  budget: dict.budget,
                  on: dict.on,
                  off: dict.off,
                }}
                equipmentOptions={equipmentOptions(dict)}
                budgetOptions={budgetOptions(dict)}
              />
            )}

            {step === "result" && recommendation && (
              <ResultView
                data={recommendation}
                answers={answers}
                checked={checked}
                weeksCompleted={weeksCompleted}
                settings={settings}
                logs={logs}
                history={history}
                shopping={shopping}
                swaps={swaps}
                coachView={coachView}
                dict={dict}
                onToggleCheck={onToggleCheck}
                onIntensity={onIntensity}
                onMode={onMode}
                onKeepWeek={onKeepWeek}
                onRestart={restart}
                onSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
                onAnswers={(patch) => setAnswers((a) => ({ ...a, ...patch }))}
                onLogs={setLogs}
                onShopping={setShopping}
                onRestore={onRestore}
                onSwap={(itemId, label) =>
                  setSwaps((prev) => ({ ...prev, [itemId]: label }))
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {step !== "welcome" && step !== "result" && (
        <div className="app-pad relative z-20 shrink-0 pb-8 pt-3 md:pb-10">
          <button
            type="button"
            disabled={!canContinue}
            onClick={goNext}
            className="w-full border border-ink bg-ink py-3.5 text-[13px] font-medium tracking-wide text-[color:var(--bg)] transition disabled:opacity-25 md:py-4 md:text-[14px]"
          >
            {step === "setup" ? dict.seePlan : dict.continue}
          </button>
        </div>
      )}
    </div>
  );
}

function Welcome({
  onStart,
  onContinue,
  dict,
}: {
  onStart: () => void;
  onContinue?: () => void;
  dict: ReturnType<typeof t>;
}) {
  return (
    <div className="app-pad flex h-full min-h-0 flex-col overflow-y-auto pb-8 pt-5 [scrollbar-width:none] md:pb-10 md:pt-7 [&::-webkit-scrollbar]:hidden">
      <div className="shrink-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset("/welcome-hero.jpg")}
          alt=""
          className="block aspect-[3/2] w-full object-cover object-center grayscale"
        />
      </div>

      <div className="mt-6 flex min-h-0 flex-1 flex-col md:mt-8">
        <div>
          <h1 className="whitespace-pre-line text-[32px] font-medium leading-[1.12] tracking-[-0.03em] text-ink md:text-[38px]">
            {dict.welcomeTitle}
          </h1>
          <p className="mt-3 max-w-[22rem] text-[14px] leading-[1.55] text-muted md:text-[15px]">
            {dict.welcomeSub}
          </p>
        </div>

        <div className="mt-auto space-y-3 pt-8">
          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="w-full border border-ink bg-ink py-3.5 text-[13px] font-medium tracking-wide text-[color:var(--bg)] md:py-4 md:text-[14px]"
            >
              {dict.continue}
            </button>
          )}
          <button
            type="button"
            onClick={onStart}
            className={`w-full border border-ink py-3.5 text-[13px] font-medium tracking-wide md:py-4 md:text-[14px] ${
              onContinue ? "bg-bg text-ink" : "bg-ink text-[color:var(--bg)]"
            }`}
          >
            {onContinue ? dict.startFresh : dict.begin}
          </button>
          <p className="pt-2 text-center text-[11px] tracking-wide text-muted">
            {dict.credit}{" "}
            <a
              href="https://github.com/otas0"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-black/20 underline-offset-2"
            >
              otas0
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

const pageVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 24 : -24,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir > 0 ? -16 : 16,
    opacity: 0,
  }),
};

const resultVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};
