import { render } from "lit";
import { describe, expect, it } from "vitest";
import { figuresOf } from "./field-styles";

describe("figures side by side", () => {
  const classesOf = (values: string[], isBelow?: boolean): string[] => {
    const host = document.createElement("div");
    const figures = values.map((value, index) => ({ value, label: `label ${index}` }));
    render(figuresOf(figures, isBelow), host);
    return [...host.querySelector("dl")!.classList];
  };

  it("have a surface of their own, or stand on that of the part above", () => {
    expect(classesOf(["1", "2"])).toEqual(["figures", "surface"]);
    expect(classesOf(["1", "2"], true)).toEqual(["figures", "below"]);
  });

  it("stand in two rows where there are four", () => {
    expect(classesOf(["1", "2", "3", "4"])).toContain("four");
  });

  it("are smaller below a part where three of them would be cut on a phone", () => {
    expect(classesOf(["4.2 kWh", "1.6 kWh", "€0.70"], true)).toEqual(["figures", "below", "three"]);
    expect(classesOf(["47.5 kWh", "1.6 kWh", "€0.70"], true)).toContain("long");
    expect(classesOf(["47.5 kWh", "1.6 kWh"], true)).not.toContain("long");
  });
});
