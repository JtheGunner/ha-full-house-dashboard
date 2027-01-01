import type { FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import type { Fact, Thing } from "../discovery/inventory";
import type { Rated } from "../discovery/rating";
import { areaName, areaRank, type Home } from "../home-model";
import { t, type LocaleKey } from "../i18n";
import { friendlyName, nameInRoom, nameOfDevice } from "../names";
import { domainOf, lookOf, openIcon, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import type { Line } from "./household";
import { lastReport } from "./last-report";
import { whereaboutsText, type Whereabouts } from "./presence";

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

/** Detectors and alarm systems. */
export const TELLS_DANGER: ReadonlySet<Rated["ability"]> = new Set(["danger", "guards"]);

/** One thing that is watched. */
interface Watched {
  entity: string;
  thing: Thing;
  name: string;
  /** Only an area that still exists. */
  areaId?: string;
  /** Open, or in danger; a danger stays until what told it says that it is over. */
  isWrong: boolean;
  /** Whether a part of it cannot be reached. What is wrong in spite of that stays wrong. */
  isUnreachable: boolean;
}

interface Opening extends Watched {
  /** The entity that says best whether it is open: the contact of a door that is bolted but open. */
  shownBy: string;
  text: string;
  icon: string;
  isWarning: boolean;
  /** Whether the dashboard can open or close it now. */
  canOperate: boolean;
}

interface Sign extends Watched {
  kind: DangerKind;
  /** Where it is, or what an alarm system says; its name when it fell silent after it went off. */
  place: string;
  /** Whether an alarm system is about to go off. */
  isPending?: boolean;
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
  people: Whereabouts[],
): SecurityView {
  const findings = findingsOf(hass, config, items);
  const { openings, alarms } = findings;
  const alarm = alarmOf(alarms);
  return {
    danger: dangerLine(hass, findings),
    alarm: alarm && {
      entity: alarm.entity,
      name: alarm.name,
      text: alarm.isUnreachable ? notReachable(hass) : alarm.place,
      icon: lookOf(hass.states[alarm.entity]).icon,
      isWarning: alarm.isWrong,
    },
    groups: groupsOf(hass, config, openings),
    people: people.map((whereabouts) => {
      const { id } = whereabouts.person;
      return {
        entity: id,
        name: friendlyName(hass.states[id], id),
        text: whereaboutsText(hass, whereabouts),
        icon: lookOf(hass.states[id]).icon,
      };
    }),
    open: openings.filter(({ isWrong }) => isWrong).map(({ entity }) => entity),
    watched: openings.length,
    unreachable: new Set(unreachableIn(findings).map(({ thing }) => thing)).size,
  };
}

/** What a detector or an alarm system says in a danger. */
const DANGER_STATES: Record<string, string> = { alarm_control_panel: "triggered" };

/**
 * Whether a detector or an alarm system told a danger and has not said since that it is over. One
 * that falls silent in a fire must not look like good news.
 */
export const tellsDanger = (hass: HomeAssistant, id: string): boolean =>
  lastReport(hass, id) === (DANGER_STATES[domainOf(id)] ?? "on");

/** Everything that could tell a danger. */
export const dangerTellers = (
  { problems }: Pick<Home, "problems">,
  { items }: Pick<Discovery, "items">,
): string[] => [
  ...problems,
  ...items.security
    .filter(({ isShown, ability }) => isShown && TELLS_DANGER.has(ability))
    .flatMap(({ entities }) => entities),
];

export function findingsOf(hass: HomeAssistant, config: FullHouseConfig, items: Rated[]): Findings {
  const shown = items.filter(({ isShown }) => isShown);
  const factsOf = (ability: Rated["ability"]): { thing: Thing; facts: Fact[] }[] =>
    shown
      .filter((item) => item.ability === ability)
      .map(({ thing, entities }) => ({
        thing,
        facts: thing.facts.filter(({ id }) => entities.includes(id)),
      }));
  const rankOf = areaRank(hass, config);
  return {
    openings: factsOf("opens")
      .flatMap(({ thing, facts }) =>
        doorsOf(facts).map(([lead, contact]) => openingOf(hass, thing, lead, contact)),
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

/**
 * Contacts, wherever they are, of which nobody has said yet whether they belong to the building. The
 * header counts them while they are open, the tile does not; but neither says that all is well then.
 */
export const unsureOpenings = ({ doubts }: Pick<Discovery, "doubts">): string[] =>
  doubts.filter(({ question }) => question === "part_of_building").map(({ entity }) => entity);

/** What stands open, one entity for each. */
export const openIn = ({ openings }: Findings): string[] =>
  openings.filter(({ isWrong }) => isWrong).map(({ shownBy }) => shownBy);

/** What may stand open without saying so. */
export const silentOpeningsIn = ({ openings }: Findings): string[] =>
  openings
    .filter(({ isWrong, isUnreachable }) => isUnreachable && !isWrong)
    .map(({ entity }) => entity);

export const unreachableIn = ({ openings, detectors, alarms }: Findings): Watched[] =>
  [...openings, ...detectors, ...alarms].filter(({ isUnreachable }) => isUnreachable);

/** Of several alarm systems, the one that went off or is about to. */
export const alarmOf = (alarms: Sign[]): Sign | undefined =>
  alarms.find(({ isWrong }) => isWrong) ?? alarms.find(({ isPending }) => isPending) ?? alarms[0];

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
): Omit<Watched, "isWrong" | "isUnreachable"> => {
  const area = areaId ?? thing.areaId;
  return {
    entity: id,
    thing,
    name: hass.states[id] ? friendlyName(hass.states[id], id) : nameOfDevice(hass, id),
    areaId: area !== undefined && hass.areas[area] ? area : undefined,
  };
};

/**
 * The doors of a device, each with its contact. One contact beside one lock or gate is of the same
 * door. With more of either, nothing says what belongs together, and each stands for itself.
 */
function doorsOf(facts: Fact[]): [lead: Fact, contact?: Fact][] {
  const leads = facts.filter(({ domain }) => domain !== "binary_sensor");
  const contacts = facts.filter(({ domain }) => domain === "binary_sensor");
  if (leads.length === 1 && contacts.length === 1) return [[leads[0]!, contacts[0]!]];
  return facts.map((fact) => [fact]);
}

/** What stands open counts as open, whatever else is unknown. What is unknown is never closed. */
function openingOf(hass: HomeAssistant, thing: Thing, lead: Fact, contact?: Fact): Opening {
  const state = reportedState(hass, lead.id);
  const contactState = contact && reportedState(hass, contact.id);
  const isLock = lead.domain === "lock";
  const isWindow = lead.deviceClass === "window";
  const isLeadOpen = state !== undefined && !isClosed(lead.domain, state);
  const isDoorOpen = contactState === "on";
  const isContactSilent = contact !== undefined && contactState === undefined;
  const isOpen = isLeadOpen || isDoorOpen;
  const isUnreachable = state === undefined || isContactSilent;
  const texts = [
    // An open gate says so itself.
    ...(isDoorOpen && (isLock || !isLeadOpen)
      ? [t(hass, isWindow ? "window_open" : "door_open")]
      : []),
    ...(isLeadOpen ? [stateText(hass, hass.states[lead.id])] : []),
    ...(state === undefined ? [t(hass, isLock ? "door_lock_silent" : "door_opener_silent")] : []),
    ...(isContactSilent ? [t(hass, "door_contact_silent")] : []),
  ];
  const known = isUnreachable ? notReachable(hass) : stateText(hass, hass.states[lead.id]);
  const iconWhenOpen = !isLock
    ? openIcon(lead.deviceClass)
    : isDoorOpen
      ? "mdi:door-open"
      : (OPEN_LOCK_ICONS[state ?? ""] ?? "mdi:lock-open-variant-outline");
  const iconWhenSilent = isLock ? "mdi:lock-question" : "mdi:help-circle-outline";
  const iconNow = isOpen ? iconWhenOpen : isUnreachable ? iconWhenSilent : undefined;
  return {
    ...watched(hass, thing, lead),
    shownBy: contact && isDoorOpen && !isLeadOpen ? contact.id : lead.id,
    isWrong: isOpen,
    isUnreachable,
    text: isOpen ? texts.join(" · ") : known,
    icon: iconNow ?? lookOf(hass.states[lead.id]).icon,
    isWarning: isOpen && isLock,
    canOperate: lead.domain !== "binary_sensor" && state !== undefined,
  };
}

/** A lock that is neither locked nor simply open. */
const OPEN_LOCK_ICONS: Record<string, string> = { jammed: "mdi:lock-alert-outline" };
const CLOSED: Record<string, string> = { lock: "locked", cover: "closed" };
const isClosed = (domain: string, state: string): boolean => state === (CLOSED[domain] ?? "off");

const notReachable = (hass: HomeAssistant): string => t(hass, "device_not_reachable");

function detectorOf(hass: HomeAssistant, config: FullHouseConfig, thing: Thing, fact: Fact): Sign {
  const state = reportedState(hass, fact.id);
  const base = watched(hass, thing, fact);
  return {
    ...base,
    kind: fact.deviceClass as DangerKind,
    place: roomName(hass, config, base.areaId) ?? base.name,
    isWrong: tellsDanger(hass, fact.id),
    isUnreachable: state === undefined,
  };
}

function alarmSign(hass: HomeAssistant, thing: Thing, fact: Fact): Sign {
  const state = reportedState(hass, fact.id);
  const base = watched(hass, thing, fact);
  const isWrong = tellsDanger(hass, fact.id);
  const whenSilent = isWrong ? base.name : notReachable(hass);
  return {
    ...base,
    kind: "alarm",
    place: state === undefined ? whenSilent : stateText(hass, hass.states[fact.id]),
    isWrong,
    isUnreachable: state === undefined,
    isPending: state === "pending",
  };
}

/** What is dangerous right now, by kind, the worst first. */
export function dangersOf(
  hass: HomeAssistant,
  { detectors, alarms }: Findings,
): { name: string; places: string[]; entities: string[] }[] {
  const wrong = [...detectors, ...alarms].filter(({ isWrong }) => isWrong);
  return DANGERS.map((kind) => {
    const signs = wrong.filter((sign) => sign.kind === kind);
    return {
      name: t(hass, `danger_${kind}` satisfies LocaleKey),
      places: [...new Set(signs.map(({ place }) => place))],
      entities: signs.map(({ entity }) => entity),
    };
  }).filter(({ entities }) => entities.length > 0);
}

/** Every single danger, with where it is or what the alarm system says. */
export const dangerSigns = ({
  detectors,
  alarms,
}: Findings): { entity: string; kind: string; place: string; isUnreachable: boolean }[] =>
  [...detectors, ...alarms].filter(({ isWrong }) => isWrong);

export const dangerText = ({ name, places }: { name: string; places: string[] }): string =>
  `${name}: ${places.join(", ")}`;

/** The states of the alarm systems that are about to go off. */
export const pendingStates = ({ alarms }: Findings): string[] =>
  statesOf(alarms.filter(({ isPending }) => isPending));

const statesOf = (alarms: Sign[]): string[] => [...new Set(alarms.map(({ place }) => place))];

function dangerLine(hass: HomeAssistant, findings: Findings): SecurityView["danger"] {
  const { detectors, alarms } = findings;
  const signs = [...detectors, ...alarms];
  if (signs.length === 0) return undefined;
  const dangers = dangersOf(hass, findings);
  const unsure = signs.filter(({ isPending, isUnreachable }) => isPending || isUnreachable);
  const offline = new Set(
    signs.filter(({ isUnreachable }) => isUnreachable).map(({ thing }) => thing),
  );
  const texts = [
    ...dangers.map(dangerText),
    ...pendingStates(findings),
    ...(offline.size > 0 ? [t(hass, "count_not_reachable", { count: offline.size })] : []),
  ];
  // Only a detector can rule out a danger; an alarm system alone just says how it is.
  const quiet = detectors.length > 0 ? [t(hass, "no_danger")] : statesOf(alarms);
  const meant =
    dangers.length > 0
      ? dangers.flatMap(({ entities }) => entities)
      : (unsure.length > 0 ? unsure : signs).map(({ entity }) => entity);
  return {
    text: (texts.length > 0 ? texts : quiet).join(" · "),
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
  for (const { entity, name, text, icon, isWarning, isWrong, areaId } of openings) {
    const lines = groups.get(areaId) ?? [];
    groups.set(areaId, lines);
    lines.push({
      entity,
      name: nameInRoom(name, roomName(hass, config, areaId)),
      text,
      icon,
      isWarning,
      isOpen: isWrong,
    });
  }
  return [...groups].map(([areaId, lines]) => ({
    name: roomName(hass, config, areaId) ?? t(hass, "without_area"),
    lines,
  }));
}
