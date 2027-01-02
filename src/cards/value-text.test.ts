import { html, render } from "lit";
import { describe, expect, it } from "vitest";
import { valuesText, valueText } from "./value-text";

const drawn = (content: unknown): HTMLElement => {
  const host = document.createElement("div");
  render(html`${content}`, host);
  return host;
};
const partsIn = (host: Element, selector: string): (string | null)[] =>
  [...host.querySelectorAll(selector)].map(({ textContent }) => textContent);

describe("a text with values", () => {
  it("isolates each value, and changes no letter", () => {
    const text = "0.28 €/kWh · Next hour 0.24 €/kWh";
    const host = drawn(valuesText(text));
    expect(host.textContent).toBe(text);
    expect(partsIn(host, "bdi")).toEqual(["0.28 €/kWh", "Next hour 0.24 €/kWh"]);
    expect(partsIn(host, ".number")).toEqual(["0.28 €/kWh", "0.24 €/kWh"]);
  });

  it.each([
    ["a name", "Not available", []],
    ["a number without a unit", "12.5", []],
    ["a longer number", "1\u202f234 W", ["1\u202f234 W"]],
  ])("has no more than numbers with a unit on one line, as in %s", (_, text, numbers) => {
    const host = drawn(valueText(text));
    expect(host.textContent).toBe(text);
    expect(partsIn(host, ".number")).toEqual(numbers);
  });
});
