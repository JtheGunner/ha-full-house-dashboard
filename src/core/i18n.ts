import { de } from "./locales/de";
import { en, type LocaleKey } from "./locales/en";
import type { HomeAssistant } from "./types";

export type { LocaleKey };

const dictionaries: Record<string, Record<LocaleKey, string>> = { en, de };

const baseOf = (language: string): string => language.toLowerCase().split("-")[0] ?? "";

/** The user's language if the dashboard speaks it, else English; also for dates and numbers. */
export function languageOf(hass: Pick<HomeAssistant, "locale" | "language">): string {
  const language = hass.locale?.language || hass.language || "";
  return Object.hasOwn(dictionaries, baseOf(language)) ? language : "en";
}

export function t(hass: Pick<HomeAssistant, "locale" | "language">, key: LocaleKey): string {
  return (dictionaries[baseOf(languageOf(hass))] ?? en)[key];
}

/** Texts that usually follow a number, such as "lights on", as a title of their own. */
export const asTitle = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
