import { entityIdSet, PAGE_FIELDS } from "../config";
import type { Field, Source } from "../discovery/fields";
import type { FieldName } from "../discovery/meanings";
import { hasPageValues, type PersonalDevice } from "../discovery/personal";
import { languageOf, t, type LocaleKey } from "../i18n";
import type { PairableLights } from "../light-pairs";
import { friendlyName, nameInRoom, nameOfDevice } from "../names";
import { maySeeField } from "../topics/field-pages";
import { roomName } from "../topics/security";
import type { HomeAssistant } from "../types";
import { alikeAmong, platformOf } from "./alike";
import {
  alikeSubject,
  fieldSubject,
  fieldText,
  nameOfField as fieldName,
  sourceSubject,
} from "./field-choices";
import { ownerText } from "./choices";
import type { Context, FoundLine } from "./lines";
import { machineLine } from "./machine-lines";
import { pairSubject } from "./pair-choices";
import { isBrowser, placeOfField } from "./places";
import { isIntegration, isPrivateSource } from "./private";
import { integrationName } from "./rest";
import { namesOf, suggestionsOf } from "./suggestions";
import { BROWSER_ICON, FIELDS, firstOf, measuresText, SOURCE_ICON } from "./words";

/** What a device tells about its person, for a line that names no value. */
const KINDS: Record<string, LocaleKey> = {
  steps: "kind_steps",
  floors: "kind_movement",
  calories: "kind_movement",
  minutes: "kind_movement",
  distance: "kind_movement",
  pulse: "kind_pulse",
  sleep: "kind_sleep",
  weight: "kind_weight",
  ...{ glucose: "kind_body", body: "kind_body", breath: "kind_body", pressure: "kind_body" },
};
const KIND_ORDER: LocaleKey[] = [
  ...(["kind_steps", "kind_movement", "kind_pulse", "kind_sleep", "kind_weight"] as const),
  "kind_body",
];

function kindsText(hass: HomeAssistant, { values }: PersonalDevice): string {
  const found = new Set(values.map(({ meaning }) => KINDS[meaning] ?? "kind_body"));
  const names = KIND_ORDER.filter((key) => found.has(key)).map((key) => t(hass, key));
  return new Intl.ListFormat(languageOf(hass), { type: "conjunction" }).format(names);
}

/** A device that tells about one person: what it tells, and whose it is or may be. */
function personalLine(
  { hass, discovery: { layout, presence } }: Context,
  device: PersonalDevice,
  key: string,
): FoundLine {
  const { owner, thing, id } = device;
  const what = kindsText(hass, device);
  const isShown = owner !== undefined;
  const text = isShown
    ? `${t(hass, "found_tells", { what })} · ${ownerText(hass, owner)}`
    : t(hass, "found_tells_whose", { what });
  const place = layout.hasActivity && hasPageValues(device) ? "activity" : "fields";
  return {
    key,
    group: isShown ? "shown" : "suggested",
    ...(isShown && { place, owner }),
    name: nameOfDevice(hass, device.values[0]?.entities[0] ?? thing.facts[0]!.id),
    text,
    icon: device.isPhone ? "mdi:cellphone" : FIELDS.activity.icon,
    // Never together: each is a question of its own.
    kind: key,
    things: "found_field_sources",
    shared: text,
    subject: {
      type: "owner",
      source: id,
      ...{ ids: [], leads: [], leave: [] },
      options: presence.persons.map((person) => ({
        id: person.id,
        name: friendlyName(hass.states[person.id], person.id),
      })),
    },
    isPrivate: true,
  };
}

/** Those of which it is known whose they are; the others are questions. */
const personalLines = (context: Context): FoundLine[] =>
  context.discovery.layout.isActivityHidden
    ? []
    : context.discovery.personal
        .filter(({ owner }) => owner !== undefined)
        .map((device) => personalLine(context, device, `source ${device.id}`));

/** Everything about fields of life, and the browsers that are left out. */
export function fieldLines(context: Context): FoundLine[] {
  return [
    ...suggestedLines(context),
    ...personalLines(context),
    ...sourceLines(context),
    ...leftOutLines(context),
    ...browserLines(context),
  ];
}

const nameOfSource = (hass: HomeAssistant, source: Source): string =>
  isIntegration(source)
    ? integrationName(hass, source.platform)
    : nameOfDevice(hass, source.values[0]!.entities[0]!);

const nameOfField = (
  { hass, config }: Pick<Context, "hass" | "config">,
  name: FieldName,
  sources: Source[],
): string => {
  const names = sources.map((source) => nameOfSource(hass, source));
  const field = fieldName(hass, config, name);
  return names.length > 0 ? `${field} · ${firstOf(hass, names, "sources_and_more")}` : field;
};

/** More of them are told by their integration and their number. */
const MAX_NAMED = 3;

function nameOfAlike(hass: HomeAssistant, sources: Source[]): string {
  if (sources.length <= MAX_NAMED)
    return sources.map((source) => nameOfSource(hass, source)).join(", ");
  const platform = platformOf(sources[0]!);
  const from = platform ? integrationName(hass, platform) : t(hass, "without_integration");
  return `${from} · ${t(hass, "found_devices", { count: sources.length })}`;
}

const isNamedByIntegration = (sources: Source[]): boolean =>
  sources.length > MAX_NAMED || sources.some(isIntegration);

/** Asks whether a switch gives a lamp its power. */
function pairLine({ hass, config }: Context, key: string, pair: PairableLights): FoundLine {
  const room = roomName(hass, config, pair.roomId);
  const nameOf = (id: string): string => nameInRoom(friendlyName(hass.states[id], id), room);
  const text = t(hass, "found_pair_question", {
    switch: nameOf(pair.switchId),
    lamp: nameOf(pair.lampId),
  });
  return {
    key,
    group: "suggested",
    name: t(hass, "found_pair", { room: room ?? "" }),
    text,
    icon: "mdi:light-switch",
    kind: key,
    things: "found_field_sources",
    shared: text,
    subject: pairSubject(pair),
  };
}

function suggestedLines(context: Context): FoundLine[] {
  const { hass, discovery, offered, now } = context;
  const suggestions = suggestionsOf(hass, discovery, now, offered);
  for (const item of suggestions) for (const name of namesOf(item)) offered.set(name, item.key);
  return suggestions.map(({ key, device, pair, plug, field, sources }): FoundLine => {
    if (device) return personalLine(context, device, key);
    if (pair) return pairLine(context, key, pair);
    if (plug) return machineLine(context, key, plug);
    const text = field ? amountText(hass, field.sources) : reasonFor(hass, sources[0]!);
    return {
      key,
      group: "suggested",
      name: field ? nameOfField(context, field.name, field.sources) : nameOfAlike(hass, sources),
      text,
      icon: field ? FIELDS[field.name].icon : SOURCE_ICON,
      // Never together: each is a question of its own.
      kind: key,
      things: "found_field_sources",
      shared: text,
      subject: {
        ...(field ? fieldSubject(field.name) : alikeSubject(sources.map(({ id }) => id))),
        isSuggestion: true,
      },
      isPrivate: field ? field.isPrivate : sources.some(({ isPrivate }) => isPrivate),
      hasIntegration: field ? field.sources.some(isIntegration) : isNamedByIntegration(sources),
    };
  });
}

/** What it measures, and how many devices do so where that is more than one. */
function reasonFor(hass: HomeAssistant, { values, things }: Source): string {
  const text = measuresText(
    hass,
    values.map(({ meaning }) => meaning),
  );
  const count = things.length;
  return count > 1 ? `${t(hass, "found_field_devices", { count })} · ${text}` : text;
}

/** From how much it comes. */
function amountText(hass: HomeAssistant, sources: Source[]): string {
  const integrations = new Set(sources.map(({ platform }) => platform).filter(Boolean)).size;
  const count = new Set(sources.flatMap((source) => source.things)).size;
  const things = t(hass, "found_field_devices", { count });
  return integrations > 0 ? t(hass, "found_integrations", { count: integrations, things }) : things;
}

/** Each source of what is clear or accepted. What tells about a person has lines of its own. */
function sourceLines(context: Context): FoundLine[] {
  const { hass, config, discovery, closed } = context;
  const isHidden = ({ name }: Field): boolean =>
    config.topics?.hide?.some((topic) => topic === name) === true;
  // Nobody is told of a page that they cannot open.
  const maySee = ({ name }: Field): boolean =>
    PAGE_FIELDS.every((field) => field !== name || maySeeField(hass, config, field));
  return discovery.fields.fields
    .filter(
      (field) =>
        ["clear", "accepted"].includes(field.status) &&
        !field.isPrivate &&
        !isHidden(field) &&
        !closed.isField(field.name),
    )
    .filter(maySee)
    .flatMap((field) =>
      field.sources.map((source): FoundLine => {
        const { name, status } = field;
        const is = status === "clear" ? "recognised" : "accepted";
        const text = fieldText(context, { source: source.id }, { is, option: name });
        return {
          key: `source ${name} ${source.id}`,
          group: "shown",
          place: placeOfField(discovery, name, source.things),
          name: nameOfSource(hass, source),
          text,
          icon: FIELDS[name].icon,
          kind: `source ${name}`,
          things: "found_field_sources",
          shared: text,
          subject: sourceSubject(source.id, name),
          isPrivate: isPrivateSource(discovery, source),
          hasIntegration: isIntegration(source),
        };
      }),
    );
}

function leftOutLines({ hass, config, discovery, closed }: Context): FoundLine[] {
  const { fields, leftOut } = discovery.fields;
  const text = t(hass, "found_by_user");
  const isAdmin = hass.user?.is_admin === true;
  const shared = { group: "left_out", text, things: "found_field_sources", shared: text } as const;
  return [
    ...fields
      .filter(({ name }) => config.topics?.fields?.[name] === "leave_out" && !closed.isField(name))
      .map(({ name, status, sources, isPrivate }): FoundLine => {
        // With a source by hand, only that one is known here, and it is not left out.
        const known = status === "left_out" ? sources : [];
        const named = isAdmin
          ? known
          : known.filter((source) => !isPrivateSource(discovery, source));
        return {
          ...shared,
          key: `left field ${name}`,
          name: nameOfField({ hass, config }, name, named),
          icon: FIELDS[name].icon,
          kind: `left field ${name}`,
          subject: fieldSubject(name),
          isPrivate: isPrivate || (known.length > 0 && named.length === 0),
          hasIntegration: named.some(isIntegration),
        };
      }),
    // Together, because one that is still left out would answer for one that was taken back.
    ...[...alikeAmong(leftOut).values()].flatMap((alike): FoundLine[] => {
      const sources = isAdmin
        ? alike
        : alike.filter((it) => !isPrivateSource(discovery, it) && !closed.isSource(it));
      if (sources.length === 0) return [];
      return [
        {
          ...shared,
          key: `left source ${sources[0]!.id}`,
          name: nameOfAlike(hass, sources),
          icon: SOURCE_ICON,
          kind: "left source",
          subject: alikeSubject(sources.map(({ id }) => id)),
          isPrivate: sources.some(({ isPrivate }) => isPrivate),
          hasIntegration: isNamedByIntegration(sources),
        },
      ];
    }),
  ];
}

function browserLines({ hass, config, discovery, chosen }: Context): FoundLine[] {
  const lineOf = (ids: string[], isShown: boolean): FoundLine => {
    const what = t(hass, "found_browser");
    const text = isShown ? `${what} · ${t(hass, "found_chosen")}` : what;
    return {
      key: `browser ${ids[0]!}`,
      group: isShown ? "shown" : "left_out",
      name: nameOfDevice(hass, ids[0]!),
      text,
      icon: BROWSER_ICON,
      kind: `browser ${isShown}`,
      things: "found_browsers",
      shared: text,
      subject: { type: "device", ids, leads: ids, leave: ids },
      isBrowser: true,
    };
  };
  const hidden = entityIdSet(config.hide);
  // One line for each device, which goes back only without all of its choices.
  const shown = new Map<string, string[]>();
  for (const id of chosen) {
    if (!isBrowser(hass, id) || hidden.has(id)) continue;
    const device = hass.entities[id]?.device_id ?? id;
    shown.set(device, [...(shown.get(device) ?? []), id]);
  }
  return [
    ...[...shown.values()].map((ids) => lineOf(ids, true)),
    ...discovery.browsers.map((id) => lineOf([id], false)),
  ];
}
