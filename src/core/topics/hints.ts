import { entityIdSet, type FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import { isHiddenValue } from "../discovery/personal";
import { areaRank, deviceEntities, isBatteryLow, lowBatteries, POPUP_DOMAINS } from "../home-model";
import type { Home } from "../home-model";
import { languageOf, t, type LocaleKey } from "../i18n";
import { nameOfDevice } from "../names";
import { domainOf, formatPercent, reportedNumber, reportedState } from "../state";
import type { HomeAssistant } from "../types";
import {
  byState,
  isHint,
  needsIn,
  type Need,
  type NeedKind,
  type Piece,
  type Teller,
} from "./household";
import { dangerSigns, findingsOf, roomName, TELLS_DANGER, tellsDanger } from "./security";
import { watchedIn } from "./watched";

/** One problem of one device that the user should see to. */
export interface Hint {
  /** The device and the kind of the problem; both together appear once. */
  key: string;
  /** What a tap opens. */
  entity: string;
  name: string;
  text: string;
  /** What the chip says instead, where the text has values that only the list shows. */
  brief?: string;
  /** The text in pieces, if one of them has an amount. */
  pieces?: Piece[];
  /** What is left, or where the danger is. */
  value?: string;
  icon: string;
  isDanger: boolean;
  /** What told it. That it is no longer among the hints does not say yet that all is well. */
  tellers: Teller[];
}

export interface HintSource {
  hass: HomeAssistant;
  config: FullHouseConfig;
  home: Home;
  discovery: Pick<Discovery, "items" | "privateOwners">;
  now: Date;
}

/** The most urgent first. */
const ORDER = ["danger", "fault", "upkeep", "plant", "battery"] as const;
type Urgency = (typeof ORDER)[number];

interface Found extends Hint {
  urgency: Urgency;
  areaId?: string;
}

const DANGER_ICON = "mdi:alert-outline";
const BATTERY_ICON = "mdi:battery-alert-variant-outline";

const URGENCY: Record<Exclude<NeedKind, "finished" | "plant_battery">, Urgency> = {
  fault: "fault",
  maintenance: "upkeep",
  part: "upkeep",
  plant: "plant",
};

/** The hints as they are shown, without those that the user left out. */
export const hintsOf = (source: HintSource): Hint[] =>
  collect(source, entityIdSet(source.config.hints?.leave_out));

/** All that can be said before the settings are known: a danger cannot be left out. */
export const dangersAmong = (hints: Hint[]): Hint[] => hints.filter(({ isDanger }) => isDanger);

/** Whether there is any hint, also one that the user left out: then nothing may say that all is done. */
export const hasHints = (source: HintSource): boolean => collect(source, new Set()).length > 0;

/** The entities that decide about the hints. */
export const watchedForHints = (
  hass: HomeAssistant,
  home: Home,
  { items }: HintSource["discovery"],
): string[] => [
  ...watchedIn(hass, items.household),
  ...watchedIn(hass, items.security),
  ...home.batteries,
  ...home.problems,
];

/** Whether anything in the home could ever tell a hint; only then there is a place for them. */
export const canHaveHints = (home: Home, { items }: HintSource["discovery"]): boolean =>
  home.batteries.length + home.problems.length > 0 ||
  items.household.some(({ isShown }) => isShown) ||
  items.security.some(({ isShown, ability }) => isShown && TELLS_DANGER.has(ability));

function collect(source: HintSource, leftOut: ReadonlySet<string>): Hint[] {
  const { hass, config } = source;
  const rankOf = areaRank(hass, config);
  // A device appears once for each problem. A plant comes before the sensor of its battery.
  const found = new Map<string, Found>();
  for (const hint of [
    ...dangersIn(source),
    ...upkeepIn(source, leftOut),
    ...batteriesIn(source, leftOut),
  ]) {
    const known = found.get(hint.key);
    const tellers = [...(known?.tellers ?? []), ...hint.tellers];
    found.set(hint.key, { ...(known ?? hint), tellers });
  }
  return [...found.values()].sort(
    (a, b) =>
      ORDER.indexOf(a.urgency) - ORDER.indexOf(b.urgency) || rankOf(a.areaId) - rankOf(b.areaId),
  );
}

/** Without the topic Security, from the detectors of the home. */
function dangersIn({ hass, config, home, discovery }: HintSource): Found[] {
  const signs = config.topics?.hide?.includes("security")
    ? home.problems
        .filter((id) => tellsDanger(hass, id))
        .map((id) => ({
          entity: id,
          kind: String(hass.states[id]!.attributes.device_class),
          place: roomName(hass, config, areaOf(hass, id)),
          isUnreachable: reportedState(hass, id) === undefined,
        }))
    : dangerSigns(findingsOf(hass, config, discovery.items.security));
  // Of two detectors in one device, the one that can be reached speaks.
  signs.sort((a, b) => Number(a.isUnreachable) - Number(b.isUnreachable));
  return signs.map(({ entity, kind, place, isUnreachable }) => {
    const name = nameOfDevice(hass, entity);
    const isSilentAlarm = isUnreachable && kind === "alarm";
    return {
      key: `${deviceOf(hass, entity)}|${kind}`,
      entity,
      name,
      text: [
        t(hass, `danger_${kind}` as LocaleKey),
        ...(isUnreachable
          ? [t(hass, kind === "alarm" ? "alarm_system_silent" : "detector_silent")]
          : []),
      ].join(" · "),
      // Without an area, the place is the name, and so it is for a silent alarm system.
      value: place && !isSilentAlarm && !name.includes(place) ? place : undefined,
      icon: DANGER_ICON,
      isDanger: true,
      tellers: [byState(entity, kind === "alarm" ? "triggered" : "on")],
      urgency: "danger",
      areaId: areaOf(hass, entity),
    };
  });
}

/** Faults, maintenance, worn parts and plants. */
function upkeepIn(
  { hass, home, discovery, now }: HintSource,
  leftOut: ReadonlySet<string>,
): Found[] {
  return needsIn(hass, discovery.items.household, now, leftOut).flatMap(
    ({ thing, entity, name, icon, needs }) => {
      const base = { entity, name, isDanger: false, areaId: thing.areaId };
      const tellersOf = (ofKind: Need[]): Teller[] => ofKind.flatMap(({ tellers }) => tellers);
      const kinds = new Set(needs.filter(isHint).map(({ kind }) => kind));
      return [...kinds].flatMap((kind): Found[] => {
        const ofKind = needs.filter((need) => need.kind === kind);
        if (kind === "plant_battery") {
          const battery = batteryOfPlant(hass, home, entity);
          if (battery && leftOut.has(battery)) return [];
          return [
            {
              ...base,
              ...batteryText(hass, battery),
              key: batteryKey(hass, battery ?? entity),
              tellers: tellersOf(ofKind),
              areaId: thing.areaId ?? (battery && areaOf(hass, battery)),
              icon: BATTERY_ICON,
              urgency: "battery",
            },
          ];
        }
        return [
          {
            ...base,
            ...sayingOf(hass, ofKind),
            key: `${thing.id}|${kind}`,
            tellers: tellersOf(ofKind),
            icon,
            urgency: URGENCY[kind as keyof typeof URGENCY],
          },
        ];
      });
    },
  );
}

function sayingOf(
  hass: HomeAssistant,
  needs: Need[],
): Pick<Hint, "text" | "brief" | "pieces" | "value"> {
  const [{ part, onlyPart, dueParts } = {}] = needs as Partial<Need>[];
  if (onlyPart)
    return { text: t(hass, "part_due", { part: onlyPart.name }), value: onlyPart.amount };
  return {
    text: needs.map(({ text }) => text).join(" · "),
    brief:
      dueParts &&
      t(hass, "part_due", { part: new Intl.ListFormat(languageOf(hass)).format(dueParts) }),
    pieces: part && [part],
  };
}

function batteriesIn(source: HintSource, leftOut: ReadonlySet<string>): Found[] {
  const { hass, home } = source;
  return lowBatteries(hass, home)
    .filter((id) => !leftOut.has(id))
    .map((id) => {
      const entity = mainEntityOf(source, id);
      return {
        ...batteryText(hass, id),
        key: batteryKey(hass, id),
        entity,
        name: nameOfDevice(hass, entity),
        icon: BATTERY_ICON,
        isDanger: false,
        tellers: [{ id, says: (later) => isBatteryLow(later, id) }],
        urgency: "battery",
        areaId: areaOf(hass, id),
      };
    });
}

const batteryKey = (hass: HomeAssistant, id: string): string => `${deviceOf(hass, id)}|battery`;

function batteryText(
  hass: HomeAssistant,
  battery: string | undefined,
): Pick<Hint, "text" | "value"> {
  const level = reportedNumber(hass, battery);
  return {
    text: t(hass, "device_battery_low"),
    value: level === undefined ? undefined : formatPercent(hass, level),
  };
}

/** The sensor of a plant's battery: the one the plant names, else that of its device. */
function batteryOfPlant(hass: HomeAssistant, home: Home, plant: string): string | undefined {
  const { sensors } = hass.states[plant]?.attributes ?? {};
  const { battery } = Object(sensors) as Record<string, unknown>;
  if (typeof battery === "string" && hass.states[battery]) return battery;
  const device = deviceOf(hass, plant);
  return home.batteries.find((id) => deviceOf(hass, id) === device);
}

/** What stands for the device of a battery, in the order in which kinds of devices have a popup. */
function mainEntityOf({ hass, config, discovery }: HintSource, battery: string): string {
  const rankOf = (id: string): number => POPUP_DOMAINS.indexOf(domainOf(id));
  const [main] = deviceEntities(hass, battery, config.hide)
    .filter((id) => rankOf(id) >= 0 && lookupClass(hass, id) !== "battery")
    // The battery of a watch is no reason to show what it says about somebody.
    .filter((id) => !isHiddenValue(hass, discovery, id))
    // What a device reports beside its state, such as sabotage, has the longer id.
    .sort((a, b) => rankOf(a) - rankOf(b) || a.length - b.length);
  return main ?? battery;
}

const lookupClass = (hass: HomeAssistant, id: string): unknown =>
  hass.states[id]?.attributes.device_class;

const deviceOf = (hass: HomeAssistant, id: string): string => hass.entities[id]?.device_id ?? id;

function areaOf(hass: HomeAssistant, id: string): string | undefined {
  const entry = hass.entities[id];
  const device = entry?.device_id ? hass.devices[entry.device_id] : undefined;
  return entry?.area_id ?? device?.area_id ?? undefined;
}
