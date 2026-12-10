import type { UnitSystem } from "./types";

export function cmToFtIn(cm: number): { ft: number; inch: number } {
  const total = cm / 2.54;
  const ft = Math.floor(total / 12);
  const inch = Math.round(total - ft * 12);
  return { ft, inch };
}

export function ftInToCm(ft: number, inch: number): number {
  return Math.round((ft * 12 + inch) * 2.54);
}

export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbToKg(lb: number): number {
  return Math.round((lb / 2.20462) * 10) / 10;
}

export function formatHeight(cm: number, units: UnitSystem): string {
  if (units === "metric") return `${Math.round(cm)} cm`;
  const { ft, inch } = cmToFtIn(cm);
  return `${ft}'${inch}"`;
}

export function formatWeight(kg: number, units: UnitSystem): string {
  if (units === "metric") return `${Math.round(kg * 10) / 10} kg`;
  return `${kgToLb(kg)} lb`;
}
