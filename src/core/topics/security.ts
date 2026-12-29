import type { FullHouseConfig } from "../config";
import type { Fact, Thing } from "../discovery/inventory";
import type { Rated } from "../discovery/rating";
import { areaName, areaRank } from "../home-model";
import { asTitle, t, type LocaleKey } from "../i18n";
import { friendlyName, nameInRoom } from "../names";
import { lookOf, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import type { Line } from "./household";

export interface SecurityView {
  /** There whenever something could tell a danger, so that an alarm moves nothing. */
  danger?: { text: string; isWarning: boolean; entities: string[] };
  alarm?: Line;
  /** What can be open, by room. */
  groups: { name: string; lines: Line[] }[];
  people: Line[];
  open: string[];
  /** How many things are watched for being open. */
  watched: number;
  /** How many devices cannot be reached. */
  unreachable: number;
}

type Condition = "fine" | "wrong" | "unreachable";

/** One thing that is watched. For an opening, "wrong" means open. */
interface Watched {
  entity: string;
  thing: Thing;
  name: string;
  /** Only an area that still exists. */
  areaId?: string;
  condition: Condition;
}

interface Opening extends Watched {
  text: string;
  isWarning: boolean;
}

interface Sign extends Watched {
  kind: DangerKind;
  /** Where it is, or what an alarm system says. */
  place: string;
}

/** The worst first. */
const DANGERS = ["smoke", "carbon_monoxide", "gas", "alarm", "moisture"] as const;
type DangerKind = (typeof DANGERS)[number];

/** Everything about security as it is now. */
export interface Findings {
  /** In the order of their rooms. */
  openings: Opening[];
  /** Detectors for danger. */
  detectors: Sign[];
  alarms: Sign[];
}

export function securityOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  items: Rated[],
  people: string[],
): SecurityView {
  const findings = findingsOf(hass, config, items);
  const { openings, alarms } = findings;
  const alarm = alarmOf(alarms);
  return {
    danger: dangerLine(hass, findings),
    alarm: alarm && {
      entity: alarm.entity,
      name: alarm.name,
      text: alarm.place,
      icon: lookOf(hass.states[alarm.entity]).icon,
      isWarning: alarm.condition === "wrong",
    },
    groups: groupsOf(hass, config, openings),
    people: people
      .filter((id) => hass.states[id])
      .map((id) => ({
        entity: id,
        name: friendlyName(hass.states[id], id),
        text:
          reportedState(hass, id) === undefined
            ? t(hass, "unavailable")
            : stateText(hass, hass.states[id]),
        icon: lookOf(hass.states[id]).icon,
      })),
    open: openings.filter(isWrong).map(({ entity }) => entity),
    watched: openings.length,
    unreachable: new Set(unreachableIn(findings).map(({ thing }) => thing)).size,
  };
}

export function findingsOf(hass: HomeAssistant, config: FullHouseConfig, items: Rated[]): Findings {
  const shown = items.filter(({ isShown }) => isShown);
  const factsOf = (ability: Rated["ability"]): { thing: Thing; facts: Fact[] }[] =>
    shown
      .filter((item) => item.ability === ability)
      .map(({ thing, entities }) => ({
        thing,
        facts: thing.facts.filter(({ id }) => entities.includes(id) && hass.states[id]),
      }));
  const rankOf = areaRank(hass, config);
  return {
    openings: factsOf("opens")
      .flatMap(({ thing, facts }) =>
        doorsOf(facts).map(([lead, contacts]) => openingOf(hass, thing, lead, contacts)),
      )
      .sort((a, b) => rankOf(a.areaId) - rankOf(b.areaId)),
    detectors: factsOf("danger").flatMap(({ thing, facts }) =>
      facts.map((fact) => detectorOf(hass, config, thing, fact)),
    ),
    alarms: factsOf("guards").flatMap(({ thing, facts }) =>
      facts.map((fact) => alarmSign(hass, thing, fact)),
    ),
  };
}

export const isWrong = ({ condition }: Watched): boolean => condition === "wrong";

export const unreachableIn = ({ openings, detectors, alarms }: Findings): Watched[] =>
  [...openings, ...detectors, ...alarms].filter(({ condition }) => condition === "unreachable");

/** Of several alarm systems, the one that went off. */
export const alarmOf = (alarms: Sign[]): Sign | undefined => alarms.find(isWrong) ?? alarms[0];

export const roomName = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  areaId: string | undefined,
): string | undefined => {
  const area = hass.areas[areaId ?? ""];
  return area && areaName(config, area);
};

const watched = (
  hass: HomeAssistant,
  thing: Thing,
  { id, areaId }: Fact,
): Omit<Watched, "condition"> => {
  const area = areaId ?? thing.areaId;
  return {
    entity: id,
    thing,
    name: friendlyName(hass.states[id], id),
    areaId: area !== undefined && hass.areas[area] ? area : undefined,
  };
};

/**
 * The doors of a device, each with its contacts. A contact beside one lock or gate is of the same
 * door; beside several, or none, each stands for itself.
 */
function doorsOf(facts: Fact[]): [lead: Fact, contacts: Fact[]][] {
  const leads = facts.filter(({ domain }) => domain !== "binary_sensor");
  const contacts = facts.filter(({ domain }) => domain === "binary_sensor");
  if (leads.length === 1) return [[leads[0]!, contacts]];
  return facts.map((fact) => [fact, []]);
}

/** What stands open counts as open, whatever else is unknown. What is unknown is never closed. */
function openingOf(hass: HomeAssistant, thing: Thing, lead: Fact, contacts: Fact[]): Opening {
  const state = reportedState(hass, lead.id);
  const isLock = lead.domain === "lock";
  const isLeadOpen = state !== undefined && !isClosed(lead.domain, state);
  const isDoorOpen = contacts.some(({ id }) => hass.states[id]?.state === "on");
  const isUnknown = [lead, ...contacts].some(({ id }) => reportedState(hass, id) === undefined);
  const isOpen = isLeadOpen || isDoorOpen;
  const texts = [
    // An open gate says so itself.
    ...(isDoorOpen && (isLock || !isLeadOpen) ? [t(hass, "door_open")] : []),
    ...(isLeadOpen ? [stateText(hass, hass.states[lead.id])] : []),
  ];
  const known = isUnknown ? notReachable(hass) : stateText(hass, hass.states[lead.id]);
  return {
    ...watched(hass, thing, lead),
    condition: isOpen ? "wrong" : isUnknown ? "unreachable" : "fine",
    text: isOpen ? texts.join(" · ") : known,
    isWarning: isOpen && isLock,
  };
}

const CLOSED: Record<string, string> = { lock: "locked", cover: "closed" };
const isClosed = (domain: string, state: string): boolean => state === (CLOSED[domain] ?? "off");

const notReachable = (hass: HomeAssistant): string => asTitle(t(hass, "not_reachable"));

function detectorOf(hass: HomeAssistant, config: FullHouseConfig, thing: Thing, fact: Fact): Sign {
  const state = reportedState(hass, fact.id);
  const base = watched(hass, thing, fact);
  return {
    ...base,
    kind: fact.deviceClass as DangerKind,
    place: roomName(hass, config, base.areaId) ?? base.name,
    condition: state === undefined ? "unreachable" : state === "on" ? "wrong" : "fine",
  };
}

function alarmSign(hass: HomeAssistant, thing: Thing, fact: Fact): Sign {
  const state = reportedState(hass, fact.id);
  return {
    ...watched(hass, thing, fact),
    kind: "alarm",
    place: state === undefined ? notReachable(hass) : stateText(hass, hass.states[fact.id]),
    condition: state === undefined ? "unreachable" : state === "triggered" ? "wrong" : "fine",
  };
}

/** What is dangerous right now, by kind, the worst first. */
export function dangersOf(
  hass: HomeAssistant,
  { detectors, alarms }: Findings,
): { name: string; places: string[]; entities: string[] }[] {
  const wrong = [...detectors, ...alarms].filter(isWrong);
  return DANGERS.map((kind) => {
    const signs = wrong.filter((sign) => sign.kind === kind);
    return {
      name: t(hass, `danger_${kind}` satisfies LocaleKey),
      places: [...new Set(signs.map(({ place }) => place))],
      entities: signs.map(({ entity }) => entity),
    };
  }).filter(({ entities }) => entities.length > 0);
}

export const dangerText = ({ name, places }: { name: string; places: string[] }): string =>
  `${name}: ${places.join(", ")}`;

function dangerLine(hass: HomeAssistant, findings: Findings): SecurityView["danger"] {
  const signs = [...findings.detectors, ...findings.alarms];
  if (signs.length === 0) return undefined;
  const dangers = dangersOf(hass, findings);
  const offline = signs.filter(({ condition }) => condition === "unreachable");
  const offlineCount = new Set(offline.map(({ thing }) => thing)).size;
  const texts = [
    ...dangers.map(dangerText),
    ...(offlineCount > 0 ? [`${offlineCount} ${t(hass, "not_reachable")}`] : []),
  ];
  const meant =
    dangers.length > 0
      ? dangers.flatMap(({ entities }) => entities)
      : (offline.length > 0 ? offline : signs).map(({ entity }) => entity);
  return {
    text: texts.join(" · ") || t(hass, "no_danger"),
    isWarning: dangers.length > 0,
    entities: meant,
  };
}

/** The openings come in the order of their rooms. */
function groupsOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  openings: Opening[],
): SecurityView["groups"] {
  const groups = new Map<string | undefined, Line[]>();
  for (const { entity, name, text, isWarning, areaId } of openings) {
    const lines = groups.get(areaId) ?? [];
    groups.set(areaId, lines);
    lines.push({
      entity,
      name: nameInRoom(name, roomName(hass, config, areaId)),
      text,
      icon: lookOf(hass.states[entity]).icon,
      isWarning,
    });
  }
  return [...groups].map(([areaId, lines]) => ({
    name: roomName(hass, config, areaId) ?? t(hass, "without_area"),
    lines,
  }));
}
