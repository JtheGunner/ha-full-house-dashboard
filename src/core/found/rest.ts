import type { Discovery } from "../discovery/discovery";
import { t } from "../i18n";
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
  const named = rest.filter(({ platform }) => platform !== "");
  const sum = (list: typeof rest): number => list.reduce((total, { count }) => total + count, 0);
  const without = sum(rest) - sum(named);
  const values = t(hass, "further_values", { count: named.length > 0 ? sum(named) : without });
  const ofNamed =
    named.length > 0 ? t(hass, "of_integrations", { values, count: named.length }) : values;
  const title =
    named.length > 0 && without > 0
      ? t(hass, "and_without_integration", { values: ofNamed, count: without })
      : ofNamed;
  return {
    title,
    sources: rest.map(({ platform, count }) => ({
      name: platform
        ? localize?.(`component.${platform}.title`) || platform
        : t(hass, "without_integration"),
      count,
    })),
  };
}
