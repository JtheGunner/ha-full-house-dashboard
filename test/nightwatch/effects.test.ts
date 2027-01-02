import { describe, expect, it } from "vitest";
import { effectsOf } from "../../scripts/nightwatch/effects";
import { item, look } from "./recordings";

const call = (service_data: Record<string, unknown>) => ({
  domain: "light",
  service: "turn_on",
  service_data,
});

describe("what a press leads to", () => {
  const before = look([item("a-card/span")]);

  it("is nothing when nothing changed", () => {
    expect(effectsOf(before, before, [])).toEqual([]);
  });

  it("are the calls of services, with the names of their settings but not the values", () => {
    const calls = [call({ entity_id: "light.desk", brightness: 12 })];
    expect(effectsOf(before, before, calls)).toEqual([
      "calls light.turn_on light.desk with brightness",
    ]);
  });

  it("tells a call that is made twice, and a setting without a value", () => {
    const calls = [call({ entity_id: ["light.desk"] }), call({ entity_id: "light.desk" })];
    expect(effectsOf(before, before, calls)).toEqual(["calls light.turn_on light.desk (2 times)"]);
    expect(effectsOf(before, before, [call({ brightness: null })])).toEqual([
      "calls light.turn_on with brightness (empty)",
    ]);
  });

  it("is another page, a dialog, or something the card shows", () => {
    expect(effectsOf(before, look([], { path: "/away" }), [])).toEqual(["goes to /away"]);
    expect(effectsOf(before, { ...before, dialog: true }, [])).toEqual(["opens a dialog"]);
    const after = look([item("a-card/span", { text: "Off", colour: "rgb(1, 2, 3)" })]);
    expect(effectsOf(before, after, [])).toEqual(["changes a colour", "changes a text"]);
  });

  it("is not what changes by itself", () => {
    const after = look([item("a-card/span", { text: "12:31" })]);
    expect(effectsOf(before, after, [], new Set(["a-card/span text"]))).toEqual([]);
  });
});
