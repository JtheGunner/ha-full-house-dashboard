import { render } from "lit";
import { describe, expect, it } from "vitest";
import { homeWith, NOW } from "../../test/activity";
import type { DayValue } from "../core/topics/activity";
import { weekBars } from "./week-bars";

const week = (values: (number | undefined)[]): DayValue[] =>
  values.map((value, index) => ({
    day: `2026-12-${24 + index}`,
    ...(value !== undefined && { value }),
  }));

function bars(values: (number | undefined)[]) {
  const host = document.createElement("div");
  render(weekBars(homeWith([]), week(values), NOW, String), host);
  return [...host.querySelectorAll("li")].map((li) => ({
    text: li.querySelector("span")!.textContent,
    height: li.querySelector<HTMLElement>(".bar")!.getAttribute("style"),
    isNow: li.classList.contains("now"),
  }));
}

describe("the seven bars", () => {
  it("measures each day against the highest and marks today", () => {
    const shown = bars([10, 5, undefined, 10, 5, 5, 2]);
    expect(shown.map(({ height }) => height).slice(0, 3)).toEqual([
      "height: 100.0%",
      "height: 50.0%",
      "height: 0.0%",
    ]);
    expect(shown[6]!.height).toBe("height: 20.0%");
    expect(shown[2]!.text).toBe("–");
    expect(shown.map(({ isNow }) => isNow)).toEqual([
      false,
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
  });

  it.each([
    ["zero", 0],
    ["missing", undefined],
  ])("keeps the bars flat where every value is %s", (_, value) => {
    const shown = bars(Array.from({ length: 7 }, () => value));
    expect(shown.map(({ height }) => height)).toEqual(Array(7).fill("height: 0.0%"));
  });
});
