/** The values that a number of a device can have, and the way from one to the next. */
import type { HassEntityState } from "./types";

export interface Scale {
  min: number;
  step: number;
  /** How many steps there are above the lowest value. */
  steps: number;
  decimals: number;
}

/** The digits behind the decimal point, also of a number such as 1e-7. */
function decimalsOf(value: number): number {
  const [digits = "", exponent = "0"] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1] ?? "").length - Number(exponent));
}

const numberOr = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/** The values Home Assistant takes, or nothing where there is no choice. */
export function scaleOf({ attributes }: HassEntityState): Scale | undefined {
  const min = numberOr(attributes.min, 0);
  const max = numberOr(attributes.max, 100);
  const given = numberOr(attributes.step, 1);
  const step = given > 0 ? given : 1;
  // 0.3 / 0.1 is a little less than 3.
  const steps = Math.floor((max - min) / step + 1e-6);
  if (steps < 1) return undefined;
  return { min, step, steps, decimals: Math.min(20, Math.max(decimalsOf(min), decimalsOf(step))) };
}

export const valueAt = ({ min, step, decimals }: Scale, index: number): number =>
  Number((min + index * step).toFixed(decimals));

/** The nearest value on the scale. */
export const snap = (scale: Scale, value: number): number =>
  valueAt(scale, Math.min(scale.steps, Math.max(0, Math.round((value - scale.min) / scale.step))));

/** The value one step further, or the next one on the scale where the device reported one between. */
export function stepFrom(scale: Scale, value: number, direction: 1 | -1): number {
  const place = (value - scale.min) / scale.step;
  const index = direction > 0 ? Math.floor(place + 1e-6) + 1 : Math.ceil(place - 1e-6) - 1;
  return valueAt(scale, Math.min(scale.steps, Math.max(0, index)));
}
