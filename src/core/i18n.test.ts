import { describe, expect, it } from "vitest";
import { languageOf, t } from "./i18n";
import { de } from "./locales/de";
import { en } from "./locales/en";

describe("languageOf", () => {
  it.each([
    [{ locale: { language: "de" } }, "de"],
    [{ locale: { language: "de-CH" } }, "de-CH"],
    [{ locale: { language: "en-GB" } }, "en-GB"],
    [{ locale: { language: "fr" } }, "en"],
    [{ locale: { language: "" } }, "en"],
    [{ locale: { language: "" }, language: "de" }, "de"],
    [{ language: "de" }, "de"],
    [{}, "en"],
  ])("reads %j as %s", (hass, expected) => {
    expect(languageOf(hass)).toBe(expected);
  });
});

describe("t", () => {
  it("speaks German and English, and English for everything else", () => {
    expect(t({ locale: { language: "de" } }, "rooms")).toBe("Räume");
    expect(t({ locale: { language: "en" } }, "rooms")).toBe("Rooms");
    expect(t({ locale: { language: "fr" } }, "rooms")).toBe("Rooms");
    expect(t({}, "rooms")).toBe("Rooms");
  });

  it("has every text in both languages", () => {
    expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
    for (const text of [...Object.values(de), ...Object.values(en)])
      expect(text.trim()).not.toBe("");
  });
});
