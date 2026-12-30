import { describe, expect, it } from "vitest";
import { swipeOf } from "./swipe";

describe("swipeOf", () => {
  it.each([
    [-40, 0, "next"],
    [40, 0, "previous"],
    [-120, 50, "next"],
    [-39, 0, undefined],
    [39, 0, undefined],
    [-60, 40, undefined],
    [-50, -50, undefined],
    [0, 200, undefined],
    [0, 0, undefined],
  ])("by %i px across and %i px down is %s", (x, y, expected) => {
    expect(swipeOf({ x: 200, y: 100 }, { x: 200 + x, y: 100 + y })).toBe(expected);
  });

  it.each([
    [40, "next"],
    [-40, "previous"],
    [39, undefined],
  ])("from right to left, by %i px across is %s", (x, expected) => {
    expect(swipeOf({ x: 200, y: 100 }, { x: 200 + x, y: 100 }, true)).toBe(expected);
  });
});
