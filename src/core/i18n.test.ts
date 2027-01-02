import { describe, expect, it } from "vitest";
import { dictionaries, dictionaryOf, languageOf, t, widestCount } from "./i18n";
import { en, type LocaleKey, type PluralForms } from "./locales/en";

const german = { language: "de" };

const formsOf = (text: string | PluralForms): string[] =>
  typeof text === "string" ? [text] : Object.values(text);

const placeholdersOf = (text: string): string[] => [...new Set(text.match(/\{\w+\}/g))].sort();

/** Has a form of its own only for millions there. */
const MANY_IS_MILLIONS = ["fr", "it", "es", "pt", "pt-BR"];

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
    ["fr-CA", "fr"],
    ["es-419", "es"],
    ["pt", "pt"],
    ["pt-PT", "pt"],
    ["pt-AO", "pt"],
    ["pt-BR", "pt-BR"],
    ["pt-br", "pt-BR"],
    ["no", "nb"],
    ["nb-NO", "nb"],
    ["nn", undefined],
    ["zh", "zh-Hans"],
    ["zh-CN", "zh-Hans"],
    ["zh-SG", "zh-Hans"],
    ["zh-Hans", "zh-Hans"],
    ["zh-TW", undefined],
    ["zh-HK", undefined],
    ["zh-MO", undefined],
    ["zh-Hant", undefined],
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
    [{ locale: { language: "fi" } }, "en"],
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
    expect(t({ locale: { language: "fi" } }, "rooms")).toBe("Rooms");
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
    expect(t({}, "more_tasks", { count: "{count} $& $1" })).toBe("and {count} $& $1 more");
  });

  it.each(Object.entries(dictionaries))("has every text in %s", (_, dictionary) => {
    expect(Object.keys(dictionary).sort()).toEqual(Object.keys(en).sort());
    for (const text of Object.values(dictionary).flatMap(formsOf)) expect(text.trim()).not.toBe("");
  });
});

describe.each(Object.entries(dictionaries))("the dictionary %s", (language, dictionary) => {
  const texts = Object.entries(dictionary) as [LocaleKey, string | PluralForms][];

  it("has the placeholders of the English text in every form, and no others", () => {
    for (const [key, text] of texts) {
      const [expected] = formsOf(en[key]).map(placeholdersOf);
      for (const form of formsOf(text)) expect(placeholdersOf(form), key).toEqual(expected);
    }
  });

  it("quotes in the note about rooms the word with which a question about one begins", () => {
    const quoted = /[«“„”]\s*([^»”“«]+?)\s*[»”“]/u.exec(dictionary.found_rooms_note)?.[1];
    expect(quoted).toBeTruthy();
    expect(dictionary.found_room_maybe.startsWith(quoted!)).toBe(true);
  });

  it("has exactly the forms that its language tells apart", () => {
    const categories = new Intl.PluralRules(language).resolvedOptions().pluralCategories;
    const isNeeded = (category: string): boolean =>
      category !== "many" || !MANY_IS_MILLIONS.includes(language);
    const needed = categories.filter(isNeeded).sort();
    const withForms = texts.filter(([, text]) => typeof text !== "string");
    expect(withForms.length).toBeGreaterThan(20);
    for (const [key, text] of withForms)
      expect(Object.keys(text).filter(isNeeded).sort(), key).toEqual(needed);
  });
});

describe("whole texts", () => {
  it.each([
    ["count_need_you", { count: 1 }, "1 needs you", "1 braucht dich"],
    ["count_need_you", { count: 2 }, "2 need you", "2 brauchen dich"],
    ["need_you_names", { count: 1, names: "Fern" }, "needs you: Fern", "braucht dich: Fern"],
    ["need_you_names", { count: 2, names: "A, B" }, "need you: A, B", "brauchen dich: A, B"],
    ["part_left", { amount: "5 %" }, "5 % left", "5 % übrig"],
    ["part_used", { amount: "9 h" }, "9 h used", "9 h benutzt"],
    ["in_minutes", { value: 42 }, "in 42 min", "in 42 min"],
    ["hours_left", { value: "1:20" }, "1:20 h", "1:20 h"],
    ["now_degrees", { value: "21°" }, "Now 21°", "Jetzt 21°"],
    ["parts_and_more", { first: "Filter", count: 2 }, "Filter and 2 more", "Filter und 2 weitere"],
    ["day_events", { day: "Monday", count: 1 }, "Monday, 1 event", "Monday, 1 Termin"],
    ["day_events", { day: "Monday", count: 2 }, "Monday, 2 events", "Monday, 2 Termine"],
    ["more_tasks", { count: 1 }, "and 1 more", "und 1 weitere"],
    ["more_tasks", { count: 2 }, "and 2 more", "und 2 weitere"],
    ["more_devices", { count: 1 }, "and 1 more", "und 1 weiteres"],
    ["count_suggestions", { count: 1 }, "1 suggestion", "1 Vorschlag"],
    ["count_suggestions", { count: 3 }, "3 suggestions", "3 Vorschläge"],
    ["found_field_devices", { count: 1 }, "1 device or project", "1 Gerät oder Projekt"],
    [
      "found_integrations",
      { count: 2, things: "3 x" },
      "2 integrations, 3 x",
      "2 Integrationen, 3 x",
    ],
    ["count_batteries_low", { count: 1 }, "1 battery low", "1 Batterie schwach"],
    ["count_batteries_low", { count: 3 }, "3 batteries low", "3 Batterien schwach"],
    ["title_batteries_low", { count: 1 }, "Battery low", "Batterie schwach"],
    ["title_batteries_low", { count: 3 }, "Batteries low", "Batterien schwach"],
    ["device_not_reachable", {}, "Not reachable", "Nicht erreichbar"],
    ["device_battery_low", {}, "Battery low", "Batterie schwach"],
    ["found_devices", { count: 6 }, "6 devices", "6 Geräte"],
    [
      "not_applied",
      { details: "x $& {details}" },
      "The latest change does not count yet: x $& {details}",
      "Die letzte Änderung gilt noch nicht: x $& {details}",
    ],
    ["door_opener_silent", {}, "Opener not reachable", "Antrieb nicht erreichbar"],
    ["plant_brightness_high", {}, "Brightness too high", "Helligkeit zu hoch"],
    [
      "parts_and_more",
      { first: "Filter, Brush", count: 1 },
      "Filter, Brush and 1 more",
      "Filter, Brush und 1 weiteres",
    ],
  ] satisfies [LocaleKey, Record<string, string | number>, string, string][])(
    "says %s with %j",
    (key, values, inEnglish, inGerman) => {
      expect(t({}, key, values)).toBe(inEnglish);
      expect(t(german, key, values)).toBe(inGerman);
    },
  );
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

describe("the other languages", () => {
  it("are the ones the README promises", () => {
    const promised = "cs da de en es fr hu it nb nl pl pt pt-BR ru sv uk zh-Hans";
    expect(Object.keys(dictionaries).sort().join(" ")).toBe(promised);
  });

  it("has the case of the devices at which something is measured", () => {
    const at = (language: string, count: number) => t({ language }, "measured_at", { count });
    expect([1, 2, 5].map((count) => at("cs", count))).toEqual([
      "naměřeno na 1 zařízení",
      "naměřeno na 2 zařízeních",
      "naměřeno na 5 zařízeních",
    ]);
    expect([1, 5].map((count) => at("pl", count))).toEqual([
      "zmierzono na 1 urządzeniu",
      "zmierzono na 5 urządzeniach",
    ]);
    expect([21, 5].map((count) => at("ru", count))).toEqual([
      "измерено на 21 устройстве",
      "измерено на 5 устройствах",
    ]);
  });

  it("counts in Portuguese as in Portugal unless Brazil is meant", () => {
    const lights = (language: string, count: number): string =>
      t({ language }, "lights_on", { count }).replace(/^\d+ /, "");
    for (const language of ["pt", "pt-PT", "pt-AO"]) {
      expect(lights(language, 0), language).toBe(lights(language, 2));
      expect(lights(language, 1), language).not.toBe(lights(language, 2));
    }
    expect(lights("pt-BR", 0)).toBe(lights("pt-BR", 1));
    // Dates and numbers, too: Intl takes "pt" for Brazil.
    expect(languageOf({ language: "pt" })).toBe("pt-PT");
    expect(languageOf({ language: "pt-BR" })).toBe("pt-BR");
  });

  it.each(["ru", "uk"])("has titles without a number that fit 1 and 21 in %s", (language) => {
    for (const [key, text] of Object.entries(dictionaries[language]!)) {
      if (typeof text === "string" || text.other.includes("{count}")) continue;
      expect(new Set(formsOf(text)).size, key).toBe(1);
    }
  });

  it.each(["pl", "ru", "uk", "cs"])("tells one, few and many apart in %s", (language) => {
    const words = [1, 2, 5, 22].map((count) =>
      t({ language }, "lights_on", { count }).replace(String(count), ""),
    );
    expect(new Set(words.slice(0, 3)).size).toBe(3);
    // Czech goes by the whole number, the others by its last digit.
    expect(words[3]).toBe(language === "cs" ? words[2] : words[1]);
    expect(widestCount({ language }, "lights_on", 300).split("\n")).toHaveLength(3);
  });

  it.each(Object.keys(dictionaries).filter((language) => language !== "en"))(
    "are translated: %s",
    (language) => {
      const same = (Object.keys(en) as LocaleKey[]).filter((key) => {
        const text = formsOf(dictionaries[language]![key]).at(-1)!;
        const english = formsOf(en[key]).at(-1)!;
        return text === english && english.split(" ").length >= 3;
      });
      expect(same.length, same.join(", ")).toBeLessThanOrEqual(15);
    },
  );

  it.each(Object.entries(dictionaries))(
    "names exactly the styles that show the colour of a room: %s",
    (_, dictionary) => {
      const texts = { ...en, ...dictionary };
      for (const style of ["lamplight", "rooms", "sky"] as const)
        expect(texts.room_color).toContain(texts[`style_name_${style}`]);
      expect(texts.room_color_note).not.toContain(texts.style_name_sky);
      for (const style of ["focus", "theme"] as const)
        expect(texts.room_color_note).toContain(texts[`style_name_${style}`]);
    },
  );
});
