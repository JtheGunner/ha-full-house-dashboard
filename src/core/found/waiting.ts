/** Why something that could be a question is only counted at the moment. */
import type { Discovery } from "../discovery/discovery";
import type { Source } from "../discovery/fields";
import type { FieldName } from "../discovery/meanings";
import { t, type LocaleKey } from "../i18n";
import type { HomeAssistant } from "../types";
import { measuredBy } from "./alike";
import type { FoundLine } from "./lines";
import { waitsFor, type Offered, type WaitReason } from "./suggestions";
import { FIELDS, measuresText } from "./words";

const REASONS: Record<WaitReason, LocaleKey> = {
  shown: "waits_shown",
  answered: "found_settled",
  outdated: "waits_outdated",
  later: "waits_later",
};

/** What the rest says of an integration, and of what it has on one device. */
export interface Waiting {
  of: (platform: string, thing?: string) => string | undefined;
}

/** The fields that something speaks of and what else it measures, by the reason why it waits. */
type Waits = Map<WaitReason, { fields: Set<FieldName>; classes: Set<string> }>;

/** `lines`: what the page has, which is a question there. */
export function waitingIn(
  hass: HomeAssistant,
  discovery: Discovery,
  lines: FoundLine[],
  offered: Offered,
  now = new Date(),
): Waiting {
  const asked = new Set(lines.map(({ key }) => key));
  const places = new Map<string, Waits>();
  const add = (place: string, reason: WaitReason, what: FieldName | string[]): void => {
    const waits: Waits = places.get(place) ?? new Map();
    places.set(place, waits);
    const known = waits.get(reason) ?? { fields: new Set(), classes: new Set() };
    waits.set(reason, known);
    if (typeof what === "string") known.fields.add(what);
    else for (const name of what) known.classes.add(name);
  };
  for (const { reason, field, sources } of waitsFor(hass, discovery, asked, now, offered))
    for (const source of sources)
      for (const [platform, things] of placesOf(source)) {
        const what = field ?? measuredBy(source).get(platform) ?? [];
        for (const thing of [undefined, ...things]) add(placeOf(platform, thing), reason, what);
      }
  // Thousands of devices can wait for the same reason.
  const texts = new Map<string, string>();
  return {
    of: (platform, thing) => {
      const waits = places.get(placeOf(platform, thing));
      if (!waits) return undefined;
      const parts = [...waits].map(([reason, { fields, classes }]) => {
        const id = [reason, ...fields, "", ...[...classes].sort()].join(" ");
        const text = texts.get(id) ?? textOf(hass, reason, [...fields], [...classes].sort());
        texts.set(id, text);
        return text;
      });
      return parts.join("; ");
    },
  };
}

const placeOf = (platform: string, thing?: string): string =>
  thing === undefined ? platform : `${platform} ${thing}`;

/** Where the rest counts it: by the integration of each value, and there by device. */
function placesOf({ values, things }: Source): Map<string, Set<string>> {
  const ids = new Set(values.flatMap(({ entities }) => entities));
  const places = new Map<string, Set<string>>();
  for (const { id: thing, facts } of things)
    for (const { id, platform } of facts)
      if (ids.has(id)) places.set(platform, (places.get(platform) ?? new Set()).add(thing));
  return places;
}

function textOf(
  hass: HomeAssistant,
  reason: WaitReason,
  fields: FieldName[],
  classes: string[],
): string {
  const names = fields.map((name) => t(hass, FIELDS[name].name)).join(", ");
  const measures = classes.length > 0 && measuresText(hass, classes);
  return [names, measures, t(hass, REASONS[reason])].filter(Boolean).join(" · ");
}
