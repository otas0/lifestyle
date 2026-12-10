"use client";

import type { Answers, EquipmentId, MealBudget } from "@/lib/types";
import { Chip, ChipRow, Field, FormStep, NumberRow } from "./FormStep";

interface Props {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
  labels: {
    equipment: string;
    trainingDays: string;
    commute: string;
    budget: string;
    on: string;
    off: string;
  };
  equipmentOptions: { id: EquipmentId; label: string }[];
  budgetOptions: { id: MealBudget; label: string }[];
}

export function SetupStep({
  answers,
  onChange,
  labels,
  equipmentOptions,
  budgetOptions,
}: Props) {
  const toggleEquipment = (id: EquipmentId) => {
    if (id === "none") {
      onChange({ equipment: ["none"] });
      return;
    }
    const withoutNone = answers.equipment.filter((x) => x !== "none");
    const next = withoutNone.includes(id)
      ? withoutNone.filter((x) => x !== id)
      : [...withoutNone, id];
    onChange({ equipment: next.length ? next : ["none"] });
  };

  return (
    <FormStep>
      <Field label={labels.equipment}>
        <ChipRow>
          {equipmentOptions.map((opt) => (
            <Chip
              key={opt.id}
              active={answers.equipment.includes(opt.id)}
              onClick={() => toggleEquipment(opt.id)}
            >
              {opt.label}
            </Chip>
          ))}
        </ChipRow>
      </Field>

      <Field label={labels.trainingDays}>
        <NumberRow
          value={answers.trainingDays}
          min={2}
          max={6}
          onChange={(trainingDays) => onChange({ trainingDays })}
        />
      </Field>

      <Field label={labels.commute}>
        <ChipRow>
          <Chip
            active={answers.commuteWalk}
            onClick={() => onChange({ commuteWalk: true })}
          >
            {labels.on}
          </Chip>
          <Chip
            active={!answers.commuteWalk}
            onClick={() => onChange({ commuteWalk: false })}
          >
            {labels.off}
          </Chip>
        </ChipRow>
      </Field>

      <Field label={labels.budget}>
        <ChipRow>
          {budgetOptions.map((opt) => (
            <Chip
              key={opt.id}
              active={answers.mealBudget === opt.id}
              onClick={() => onChange({ mealBudget: opt.id })}
            >
              {opt.label}
            </Chip>
          ))}
        </ChipRow>
      </Field>
    </FormStep>
  );
}
