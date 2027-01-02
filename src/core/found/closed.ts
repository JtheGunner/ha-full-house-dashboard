/** What belongs to Projects or Technology, of which somebody who cannot open these pages reads nothing. */
import type { FullHouseConfig } from "../config";
import { discoveryOf, type Discovery } from "../discovery/discovery";
import type { Source } from "../discovery/fields";
import type { FieldName } from "../discovery/meanings";
import { buildHome } from "../home-model";
import { relationsOf } from "../relations/store";
import { CLOSED_FIELDS, maySeeField } from "../topics/field-pages";
import type { HomeAssistant } from "../types";

export interface Closed {
  isField: (name: FieldName) => boolean;
  isSource: (source: Source) => boolean;
  isEntity: (id: string) => boolean;
  /** Whether what an integration has on a device is part of it. */
  isThing: (platform: string, thing: string) => boolean;
}

const OPEN: Closed = {
  isField: () => false,
  isSource: () => false,
  isEntity: () => false,
  isThing: () => false,
};

const isClosedField = (name: FieldName): boolean => CLOSED_FIELDS.some((field) => field === name);

/** The page draws often, and its devices stay the same. */
const known = new WeakMap<Discovery["fields"], ReadonlySet<string>>();
const keyOf = (platform: string, thing: string): string => `${platform} ${thing}`;

/** Every device of these fields, by integration, also where the user left it out. */
function thingsOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { fields }: Discovery,
): ReadonlySet<string> {
  const cached = known.get(fields);
  if (cached) return cached;
  const all = withoutChoices(hass, config)?.fields ?? fields;
  const things = new Set(
    all.fields
      .filter(({ name }) => isClosedField(name))
      .flatMap(({ sources }) => sources)
      .flatMap((source) => source.things.map(({ id }) => keyOf(source.platform, id))),
  );
  known.set(fields, things);
  return things;
}

/** What would be found if nothing was left out; nothing where that is the same. */
function withoutChoices(hass: HomeAssistant, config: FullHouseConfig): Discovery | undefined {
  const { sources = {}, fields = {} } = config.topics ?? {};
  const kept = Object.entries(sources).filter(([, choice]) => choice !== "leave_out");
  const isSame =
    kept.length === Object.keys(sources).length &&
    !CLOSED_FIELDS.some((name) => fields[name] === "leave_out");
  if (isSame) return undefined;
  const others = Object.entries(fields).filter(([name]) => !isClosedField(name as FieldName));
  const free: FullHouseConfig = {
    ...config,
    topics: {
      ...config.topics,
      sources: Object.fromEntries(kept),
      fields: Object.fromEntries(others),
    },
  };
  return discoveryOf(hass, free, buildHome(hass, free, relationsOf(hass)));
}

/** Nothing is closed to administrators, nor to anybody where the user shows the pages to all. */
export function closedTo(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
): Closed {
  if (CLOSED_FIELDS.every((name) => maySeeField(hass, config, name))) return OPEN;
  const things = thingsOf(hass, config, discovery);
  const isThing: Closed["isThing"] = (platform, thing) => things.has(keyOf(platform, thing));
  return {
    isField: isClosedField,
    isSource: (source) => source.things.some(({ id }) => isThing(source.platform, id)),
    isEntity: (id) => {
      const entry = hass.entities[id];
      return isThing(entry?.platform ?? "", entry?.device_id ?? id);
    },
    isThing,
  };
}
