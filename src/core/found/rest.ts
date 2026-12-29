import type { Discovery } from "../discovery/discovery";
import { t, type LocaleKey } from "../i18n";
import type { HomeAssistant } from "../types";

export interface Rest {
  title: string;
  /** The most first. */
  sources: { name: string; count: number }[];
}

/** What the topics do not use. It is counted only, and holds the devices of the rooms as well. */
export function restOf(
  hass: HomeAssistant,
  { rest }: Discovery,
  localize = hass.localize,
): Rest | undefined {
  if (rest.length === 0) return undefined;
  const filled = (key: LocaleKey, count: number): string =>
    t(hass, key).replace("{count}", String(count));
  const named = rest.filter(({ platform }) => platform !== "");
  const sum = (list: typeof rest): number => list.reduce((total, { count }) => total + count, 0);
  const without = sum(rest) - sum(named);
  const count = named.length > 0 ? sum(named) : without;
  const words = [`${count} ${t(hass, count === 1 ? "further_value" : "further_values")}`];
  if (named.length > 0)
    words.push(filled(named.length === 1 ? "of_integration" : "of_integrations", named.length));
  if (named.length > 0 && without > 0) words.push(filled("and_without_integration", without));
  return {
    title: words.join(" "),
    sources: rest.map(({ platform, count }) => ({
      name: platform
        ? localize?.(`component.${platform}.title`) || platform
        : t(hass, "without_integration"),
      count,
    })),
  };
}
