import { cs } from "./locales/cs";
import { da } from "./locales/da";
import { de } from "./locales/de";
import { en, type Locale, type LocaleKey } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { hu } from "./locales/hu";
import { it } from "./locales/it";
import { nb } from "./locales/nb";
import { nl } from "./locales/nl";
import { pl } from "./locales/pl";
import { pt } from "./locales/pt";
import { ptBR } from "./locales/pt-BR";
import { ru } from "./locales/ru";
import { sv } from "./locales/sv";
import { uk } from "./locales/uk";
import { zhHans } from "./locales/zh-Hans";
import type { HomeAssistant } from "./types";

export type { LocaleKey };

type User = Pick<HomeAssistant, "locale" | "language">;

export const dictionaries: Record<string, Locale> = {
  en,
  de,
  fr,
  it,
  es,
  pt,
  "pt-BR": ptBR,
  nl,
  pl,
  cs,
  hu,
  sv,
  da,
  nb,
  ru,
  uk,
  "zh-Hans": zhHans,
};

/** Norwegian without saying which one is Bokmål. */
const ALIASES: Record<string, string> = { no: "nb" };

/** Where Intl means another country than the dictionary: "pt" alone counts and writes as in Brazil. */
const INTL_TAGS: Record<string, string> = { pt: "pt-PT" };

/** From here on, no count below a million needs a form that a smaller one has not needed already. */
const ALL_FORMS_BY = 200;

const tagOf = (language: string): string => language.replaceAll("_", "-");

function localeOf(language: string): Intl.Locale | undefined {
  try {
    return new Intl.Locale(tagOf(language));
  } catch {
    // Not a language tag.
    return undefined;
  }
}

/**
 * The dictionary for a language. A region or script comes before the language alone, so that one
 * that is written differently never gets the wrong one.
 */
export function dictionaryOf(language: string): string | undefined {
  const locale = localeOf(language);
  if (!locale) return undefined;
  const { region } = locale;
  const base = ALIASES[locale.language] ?? locale.language;
  return [`${base}-${region}`, `${base}-${locale.maximize().script}`, base].find((name) =>
    Object.hasOwn(dictionaries, name),
  );
}

/** What is spoken for each language that was asked for; every text needs it. */
const spoken = new Map<string, { language: string; dictionary: string }>();

function spokenTo(hass: User): { language: string; dictionary: string } {
  const wanted = hass.locale?.language || hass.language || "";
  const known = spoken.get(wanted);
  if (known) return known;
  const dictionary = dictionaryOf(wanted);
  const found = dictionary
    ? { language: INTL_TAGS[wanted.toLowerCase()] ?? tagOf(wanted), dictionary }
    : { language: "en", dictionary: "en" };
  spoken.set(wanted, found);
  return found;
}

/** The user's language if the dashboard speaks it, else English; also for dates and numbers. */
export const languageOf = (hass: User): string => spokenTo(hass).language;

const pluralRules = new Map<string, Intl.PluralRules>();

function categoryOf(dictionary: string, count: number): Intl.LDMLPluralRule {
  const language = INTL_TAGS[dictionary] ?? dictionary;
  const rules = pluralRules.get(language) ?? new Intl.PluralRules(language);
  pluralRules.set(language, rules);
  return rules.select(count);
}

/** A text before its placeholders are filled, in the form for `count` if it has several. */
function patternOf(hass: User, key: LocaleKey, count: unknown): string {
  const { dictionary } = spokenTo(hass);
  const texts: Locale = dictionaries[dictionary] ?? en;
  const text = texts[key];
  if (typeof text === "string") return text;
  return (typeof count === "number" && text[categoryOf(dictionary, count)]) || text.other;
}

/** In one pass, so that a value such as a name is never taken for a placeholder. */
const fill = (pattern: string, values: Record<string, string | number>): string =>
  pattern.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  );

/** A text with its placeholders filled; `count` also decides its form. */
export const t = (
  hass: User,
  key: LocaleKey,
  values: Record<string, string | number> = {},
): string => fill(patternOf(hass, key, values.count), values);

/**
 * Every form of a text that a count up to `max` can need, one per line and with as many digits as
 * `max`. What has space for all of them keeps its width whatever the count is.
 */
export function widestCount(hass: User, key: LocaleKey, max: number): string {
  const count = "8".repeat(String(max).length);
  const counts = Array.from({ length: Math.min(max, ALL_FORMS_BY) + 1 }, (_, index) => index);
  return [...new Set(counts.map((each) => patternOf(hass, key, each)))]
    .map((pattern) => fill(pattern, { count }))
    .join("\n");
}

/** A weekday, or where somebody is, as a text of its own; in many languages it begins small. */
export const asTitle = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
