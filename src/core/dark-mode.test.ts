import { describe, expect, it } from "vitest";
import { canSwitchMode, switchMode } from "./dark-mode";
import type { HomeAssistant } from "./types";

const BOTH = { modes: { light: {}, dark: {} } };

describe("canSwitchMode", () => {
  it.each<[string, HomeAssistant["themes"], boolean]>([
    ["the standard theme", { darkMode: false, theme: "default", themes: {} }, true],
    ["no name of a theme", { darkMode: true }, true],
    ["a theme with both modes", { darkMode: true, theme: "A", themes: { A: BOTH } }, true],
    ["a theme without modes", { darkMode: false, theme: "A", themes: { A: {}, B: BOTH } }, false],
    [
      "a theme with one mode",
      { darkMode: true, theme: "A", themes: { A: { modes: { dark: {} } } } },
      false,
    ],
    ["no themes", undefined, false],
    ["no word on the mode", { theme: "default", themes: {} }, false],
  ])("with %s", (_, themes, expected) => {
    expect(canSwitchMode({ themes })).toBe(expected);
  });
});

describe("switchMode", () => {
  const detailOf = (hass: Pick<HomeAssistant, "themes" | "selectedTheme">): unknown => {
    const outer = document.createElement("div");
    const inner = outer.attachShadow({ mode: "open" }).appendChild(document.createElement("div"));
    let detail: unknown;
    outer.addEventListener("settheme", (event) => (detail = (event as CustomEvent).detail));
    switchMode(inner, hass);
    return detail;
  };

  it("asks for the other mode, through shadow roots", () => {
    expect(detailOf({ themes: { darkMode: false } })).toEqual({ dark: true });
    expect(detailOf({ themes: { darkMode: true }, selectedTheme: null })).toEqual({ dark: false });
  });

  it("keeps the chosen theme and its colours", () => {
    const selectedTheme = { theme: "Forest", primaryColor: "#ff0000", dark: true };
    expect(detailOf({ themes: { darkMode: true }, selectedTheme })).toEqual({
      ...selectedTheme,
      dark: false,
    });
  });
});
