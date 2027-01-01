import { describe, expect, it } from "vitest";
import { momentLayerStyles } from "./moment-layers";

describe("the slow fade", () => {
  const times = (name: string): number[] => {
    const [, rule] = new RegExp(`animation: ${name} ([^;]+);`).exec(momentLayerStyles.cssText)!;
    return [...rule!.matchAll(/(\d+)ms/g)].map(([, ms]) => Number(ms));
  };

  it("brings the new content when the old one is almost gone, without a gap", () => {
    const [leave] = times("leave") as [number];
    const [, delay] = times("enter") as [number, number];
    expect(delay / leave).toBeGreaterThan(0.85);
    expect(delay).toBeLessThanOrEqual(leave);
  });
});
