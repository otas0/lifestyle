"use client";

import type { Answers } from "@/lib/types";
import { kgToLb, lbToKg } from "@/lib/units";
import { Chip, ChipRow, Field, FormStep, NumberRow } from "./FormStep";

interface Props {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
  labels: {
    height: string;
    weight: string;
    units: string;
    rhr: string;
    metric: string;
    imperial: string;
  };
}

export function BodyStep({ answers, onChange, labels }: Props) {
  const imperial = answers.units === "imperial";
  const heightDisplay = imperial
    ? Math.round(answers.heightCm / 2.54)
    : Math.round(answers.heightCm);
  const weightDisplay = imperial ? kgToLb(answers.weightKg) : answers.weightKg;

  return (
    <FormStep>
      <Field label={labels.units}>
        <ChipRow>
          <Chip
            active={!imperial}
            onClick={() => onChange({ units: "metric" })}
          >
            {labels.metric}
          </Chip>
          <Chip
            active={imperial}
            onClick={() => onChange({ units: "imperial" })}
          >
            {labels.imperial}
          </Chip>
        </ChipRow>
      </Field>

      <Field label={labels.height}>
        <NumberRow
          value={heightDisplay}
          min={imperial ? 48 : 120}
          max={imperial ? 90 : 230}
          suffix={imperial ? "in" : "cm"}
          onChange={(n) =>
            onChange({
              heightCm: imperial ? Math.round(n * 2.54) : n,
            })
          }
        />
      </Field>

      <Field label={labels.weight}>
        <NumberRow
          value={weightDisplay}
          min={imperial ? 70 : 35}
          max={imperial ? 400 : 180}
          step={imperial ? 0.5 : 0.5}
          suffix={imperial ? "lb" : "kg"}
          onChange={(n) =>
            onChange({
              weightKg: imperial ? lbToKg(n) : n,
            })
          }
        />
      </Field>

      <Field label={labels.rhr}>
        <NumberRow
          value={answers.rhr}
          min={40}
          max={110}
          suffix="bpm"
          onChange={(rhr) => onChange({ rhr })}
        />
      </Field>
    </FormStep>
  );
}
