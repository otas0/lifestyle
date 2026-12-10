"use client";

import type { AllergenId, Answers, InjuryId, VegSubtype } from "@/lib/types";
import { Chip, ChipRow, Field, FormStep } from "./FormStep";

interface Props {
  answers: Answers;
  onChange: (patch: Partial<Answers>) => void;
  labels: {
    injuries: string;
    allergens: string;
    vegSubtype: string;
  };
  injuryOptions: { id: InjuryId; label: string }[];
  allergenOptions: { id: AllergenId; label: string }[];
  vegOptions: { id: VegSubtype; label: string }[];
}

export function LimitsStep({
  answers,
  onChange,
  labels,
  injuryOptions,
  allergenOptions,
  vegOptions,
}: Props) {
  const toggleInjury = (id: InjuryId) => {
    if (id === "none") {
      onChange({ injuries: ["none"] });
      return;
    }
    const withoutNone = answers.injuries.filter((x) => x !== "none");
    const next = withoutNone.includes(id)
      ? withoutNone.filter((x) => x !== id)
      : [...withoutNone, id];
    onChange({ injuries: next.length ? next : ["none"] });
  };

  const toggleAllergen = (id: AllergenId) => {
    const next = answers.allergens.includes(id)
      ? answers.allergens.filter((x) => x !== id)
      : [...answers.allergens, id];
    onChange({ allergens: next });
  };

  return (
    <FormStep>
      <Field label={labels.injuries}>
        <ChipRow>
          {injuryOptions.map((opt) => (
            <Chip
              key={opt.id}
              active={answers.injuries.includes(opt.id)}
              onClick={() => toggleInjury(opt.id)}
            >
              {opt.label}
            </Chip>
          ))}
        </ChipRow>
      </Field>

      <Field label={labels.allergens}>
        <ChipRow>
          {allergenOptions.map((opt) => (
            <Chip
              key={opt.id}
              active={answers.allergens.includes(opt.id)}
              onClick={() => toggleAllergen(opt.id)}
            >
              {opt.label}
            </Chip>
          ))}
        </ChipRow>
      </Field>

      <Field label={labels.vegSubtype}>
        <ChipRow>
          {vegOptions.map((opt) => (
            <Chip
              key={opt.id}
              active={answers.vegSubtype === opt.id}
              onClick={() => onChange({ vegSubtype: opt.id })}
            >
              {opt.label}
            </Chip>
          ))}
        </ChipRow>
      </Field>
    </FormStep>
  );
}
