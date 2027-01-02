import { expect, it } from "vitest";
import { meansOf, thinned } from "./power";
import type { Change, Steps } from "./types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const resultOf = <T>(steps: Steps<T>): T => {
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
};

/** A reading every second, at times with a gap of some minutes. */
const READINGS = Array.from({ length: 3 * 3600 }, (_, second): Change => {
  const isGap = second % 2000 > 1600;
  return [second * 1000, isGap ? Number.NaN : (second * 37) % 1900];
});

it("needs one change for each five minutes, and leads to the same means", () => {
  const few = resultOf(thinned(READINGS, 0, 3 * HOUR));
  expect(few).toHaveLength(36);
  const means = resultOf(meansOf(READINGS, 0, 3 * HOUR));
  expect(means.filter(Number.isNaN).length).toBeGreaterThan(0);
  const again = resultOf(meansOf(few, 0, 3 * HOUR));
  for (const [bin, mean] of means.entries()) {
    if (Number.isNaN(mean)) expect(again[bin]).toBeNaN();
    else expect(again[bin]).toBeCloseTo(mean, 6);
  }
});
