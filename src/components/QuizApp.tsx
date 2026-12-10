"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ACTIVITY_OPTIONS,
  DIET_OPTIONS,
  GOAL_OPTIONS,
  SLEEP_OPTIONS,
  STEPS,
  STEP_TITLES,
} from "@/lib/questions";
import { buildRecommendation } from "@/lib/recommendations";
import type { Answers, StepId } from "@/lib/types";
import { AgeWheelPicker } from "./AgeWheelPicker";
import { HorizontalCircleCarousel } from "./HorizontalCircleCarousel";
import { ProgressHeader } from "./ProgressHeader";
import { ResultView } from "./ResultView";
import { VerticalFocusPicker } from "./VerticalFocusPicker";

const INITIAL: Answers = {
  goal: "health",
  age: 28,
  activity: "moderate",
  diet: "balanced",
  sleep: "good",
};

export function QuizApp() {
  const [step, setStep] = useState<StepId>("welcome");
  const [answers, setAnswers] = useState<Answers>(INITIAL);
  const [direction, setDirection] = useState(1);

  const stepIndex = STEPS.indexOf(step);
  const progress =
    step === "welcome" ? 0 : step === "result" ? 1 : stepIndex / (STEPS.length - 1);

  const recommendation = useMemo(
    () => (step === "result" ? buildRecommendation(answers) : null),
    [answers, step],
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
    setAnswers(INITIAL);
    goTo("welcome", -1);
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

  return (
    <div className="relative mx-auto flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden bg-paper shadow-[0_0_80px_rgba(20,28,24,0.08)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 10% -10%, rgba(111,148,118,0.16), transparent 55%), radial-gradient(ellipse 70% 45% at 100% 0%, rgba(196,168,130,0.12), transparent 50%), linear-gradient(180deg, #f7f4ee 0%, #f3f0e8 45%, #efebe3 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.45'/%3E%3C/svg%3E\")",
          mixBlendMode: "multiply",
        }}
      />

      {step !== "welcome" && step !== "result" && (
        <ProgressHeader
          title={STEP_TITLES[step]}
          progress={progress}
          onBack={goBack}
        />
      )}

      {step === "result" && (
        <ProgressHeader
          title="推荐方案"
          progress={1}
          onBack={goBack}
        />
      )}

      <div className="relative z-10 min-h-0 flex-1">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex flex-col"
          >
            {step === "welcome" && <Welcome onStart={() => goTo("goal", 1)} />}

            {step === "goal" && (
              <HorizontalCircleCarousel
                options={GOAL_OPTIONS}
                value={answers.goal}
                onChange={(goal) => setAnswers((a) => ({ ...a, goal }))}
              />
            )}

            {step === "age" && (
              <AgeWheelPicker
                value={answers.age}
                onChange={(age) => setAnswers((a) => ({ ...a, age }))}
              />
            )}

            {step === "activity" && (
              <VerticalFocusPicker
                options={ACTIVITY_OPTIONS}
                value={answers.activity}
                onChange={(activity) => setAnswers((a) => ({ ...a, activity }))}
              />
            )}

            {step === "diet" && (
              <VerticalFocusPicker
                options={DIET_OPTIONS}
                value={answers.diet}
                onChange={(diet) => setAnswers((a) => ({ ...a, diet }))}
              />
            )}

            {step === "sleep" && (
              <VerticalFocusPicker
                options={SLEEP_OPTIONS}
                value={answers.sleep}
                onChange={(sleep) => setAnswers((a) => ({ ...a, sleep }))}
              />
            )}

            {step === "result" && recommendation && (
              <ResultView data={recommendation} onRestart={restart} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {step !== "welcome" && step !== "result" && (
        <div className="relative z-20 shrink-0 px-5 pb-6 pt-2">
          <motion.button
            type="button"
            disabled={!canContinue}
            onClick={goNext}
            whileTap={{ scale: 0.98 }}
            className="w-full rounded-full bg-ink py-4 text-[15px] font-semibold text-white shadow-[0_14px_36px_rgba(20,28,24,0.2)] transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            {step === "sleep" ? "生成我的方案" : "继续"}
          </motion.button>
        </div>
      )}
    </div>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex h-full flex-col px-6 pb-8 pt-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/55 px-3 py-1.5 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-sage" />
          <span className="text-[12px] font-medium tracking-wide text-muted">
            饮食 · 运动 · 作息
          </span>
        </div>

        <h1 className="font-display mt-10 text-[64px] font-bold leading-[0.92] tracking-tight text-ink sm:text-[72px]">
          衡养
        </h1>
        <p className="mt-5 max-w-[18rem] text-[16px] leading-relaxed text-muted">
          回答几个问题，获得贴合你目标的饮食、训练与恢复建议。
        </p>

        <div className="mt-12 space-y-4">
          {[
            "目标与生活方式定向",
            "本地即时生成，无需登录",
            "适配手机，随时可重新评估",
          ].map((text, i) => (
            <motion.div
              key={text}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.18 + i * 0.08, duration: 0.4 }}
              className="flex items-center gap-3 text-[14px] text-ink/80"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sage-soft text-[12px] font-bold text-sage">
                {i + 1}
              </span>
              {text}
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.button
        type="button"
        onClick={onStart}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.45 }}
        whileTap={{ scale: 0.98 }}
        className="w-full rounded-full bg-ink py-4 text-[15px] font-semibold text-white shadow-[0_16px_40px_rgba(20,28,24,0.22)]"
      >
        开始评估
      </motion.button>
    </div>
  );
}

const pageVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 48 : -48,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -36 : 36,
    opacity: 0,
  }),
};
