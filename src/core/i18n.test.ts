import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { dictionaries, dictionaryOf, languageOf, t, widestCount } from "./i18n";
import { en, type PluralForms } from "./locales/en";

const german = { language: "de" };

const formsOf = (text: string | PluralForms): string[] =>
  typeof text === "string" ? [text] : Object.values(text);

describe("dictionaryOf", () => {
  it.each([
    ["de", "de"],
    ["de-CH", "de"],
    ["de_CH", "de"],
    ["DE-ch", "de"],
    ["en-GB", "en"],
    ["", undefined],
    ["x", undefined],
    ["fi", undefined],
    ["constructor", undefined],
  ])("finds for %j the dictionary %j", (language, expected) => {
    expect(dictionaryOf(language)).toBe(expected);
  });
});

describe("languageOf", () => {
  it.each([
    [{ locale: { language: "de" } }, "de"],
    [{ locale: { language: "de-CH" } }, "de-CH"],
    [{ locale: { language: "en-GB" } }, "en-GB"],
    [{ locale: { language: "fr" } }, "en"],
    [{ locale: { language: "" } }, "en"],
    [{ locale: { language: "" }, language: "de" }, "de"],
    [{ language: "de" }, "de"],
    [{ language: "de_CH" }, "de-CH"],
    [{ language: "de-!" }, "en"],
    [{ language: "x" }, "en"],
    [{}, "en"],
  ])("reads %j as %s, which dates and numbers accept", (hass, expected) => {
    expect(languageOf(hass)).toBe(expected);
    expect(() => new Intl.NumberFormat(languageOf(hass))).not.toThrow();
  });
});

describe("t", () => {
  it("speaks German and English, and English for everything else", () => {
    expect(t({ locale: { language: "de" } }, "rooms")).toBe("Räume");
    expect(t({ locale: { language: "de_CH" } }, "rooms")).toBe("Räume");
    expect(t({ locale: { language: "en" } }, "rooms")).toBe("Rooms");
    expect(t({ locale: { language: "fr" } }, "rooms")).toBe("Rooms");
    expect(t({}, "rooms")).toBe("Rooms");
  });

  it.each([
    [0, "0 Lichter an", "0 lights on"],
    [1, "1 Licht an", "1 light on"],
    [2, "2 Lichter an", "2 lights on"],
  ])("has the form that fits the count %i", (count, inGerman, inEnglish) => {
    expect(t(german, "lights_on", { count })).toBe(inGerman);
    expect(t({}, "lights_on", { count })).toBe(inEnglish);
  });

  it("leaves values as they are", () => {
    expect(t({}, "and_more", { count: "{count} $& $1" })).toBe("and {count} $& $1 more");
  });

  it.each(Object.entries(dictionaries))("has every text in %s", (_, dictionary) => {
    expect(Object.keys(dictionary).sort()).toEqual(Object.keys(en).sort());
    for (const text of Object.values(dictionary).flatMap(formsOf)) expect(text.trim()).not.toBe("");
  });
});

describe("widestCount", () => {
  it("has every form that can occur, with as many digits as the highest count", () => {
    expect(widestCount({}, "lights_on", 3)).toBe("8 lights on\n8 light on");
    expect(widestCount({}, "lights_on", 12)).toBe("88 lights on\n88 light on");
    expect(widestCount({}, "lights_on", 100_000)).toBe("888888 lights on\n888888 light on");
  });

  it("leaves out forms that cannot occur", () => {
    expect(widestCount({}, "lights_on", 0)).toBe("8 lights on");
  });
});

describe("languages with other forms and variants", () => {
  const LIGHTS: Record<string, PluralForms> = {
    pl: { one: "{count} a", few: "{count} b", many: "{count} c", other: "{count} d" },
    pt: { other: "{count} pt" },
    "pt-BR": { other: "{count} br" },
    "zh-Hans": { other: "{count} hans" },
  };

  beforeAll(() => {
    for (const [name, lights_on] of Object.entries(LIGHTS))
      dictionaries[name] = { ...en, lights_on };
  });
  afterAll(() => {
    for (const name of Object.keys(LIGHTS)) delete dictionaries[name];
  });

  it("tells few from many", () => {
    const lights = [1, 2, 5, 21, 22].map((count) => t({ language: "pl" }, "lights_on", { count }));
    expect(lights).toEqual(["1 a", "2 b", "5 c", "21 c", "22 b"]);
    expect(widestCount({ language: "pl" }, "lights_on", 300)).toBe("888 c\n888 a\n888 b");
  });

  it("falls back to the form for all others", () => {
    expect(t({ language: "pt" }, "lights_on", { count: 1 })).toBe("1 pt");
  });

  it.each([
    ["pt-PT", "pt"],
    ["pt-br", "pt-BR"],
    ["zh", "zh-Hans"],
    ["zh-CN", "zh-Hans"],
    ["zh-TW", undefined],
    ["zh-Hant", undefined],
  ])("does not mix up variants: %s has %s", (language, expected) => {
    expect(dictionaryOf(language)).toBe(expected);
  });
});
