import type { FullHouseConfig } from "../config";
import { tileFor, type Discovery } from "../discovery/discovery";
import type { Thing } from "../discovery/inventory";
import type { Tile } from "../discovery/layout";
import type { Rated } from "../discovery/rating";
import { t, type LocaleKey } from "../i18n";
import { friendlyName } from "../names";
import { reportedState } from "../state";
import type { HomeAssistant } from "../types";
import { householdOf, unreachableInHousehold, type Line } from "./household";
import {
  alarmOf,
  dangersOf,
  dangerText,
  findingsOf,
  pendingStates,
  roomName,
  silentOpeningsIn,
  unreachableIn,
  type Findings,
} from "./security";

/** The name and the icon of a topic, on its tile and its page. */
export const TOPIC_LOOKS: Record<Tile["topic"], { name: LocaleKey; icon: string }> = {
  household: { name: "topic_household", icon: "mdi:washing-machine" },
  security: { name: "topic_security", icon: "mdi:shield-home-outline" },
  home: { name: "topic_home", icon: "mdi:home-heart" },
};

/** Whether a card names a topic that exists. */
export const isTopic = (topic: unknown): topic is Tile["topic"] =>
  typeof topic === "string" && Object.hasOwn(TOPIC_LOOKS, topic);

/** What a tile says of all its devices. */
export interface Summary {
  figure: string;
  line: string;
  /** Only for danger. */
  isWarning: boolean;
  /** Whether nothing is going on. */
  isQuiet: boolean;
  /** Whether nothing is going on besides what stands open. */
  isQuietButOpen: boolean;
}

/** That the dashboard has the card with the hints, which the tiles do not repeat, except for danger. */
export interface HintsCard {
  /** Whether there are hints, also ones that the user left out: then nothing says that all is done. */
  hasHints: boolean;
}

/** Something to report: its figure, and what it is about. */
interface Report {
  figure: string;
  details: string[];
  /** What the line says of it behind something more urgent, if not the figure. */
  mention?: string;
}

/** `unsure` are the contacts from `unsureOpenings`: good news has to wait until they are closed. */
export function summaryOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  tile: Tile,
  now: Date,
  unsure: string[] = [],
  hintsCard?: HintsCard,
): Summary {
  const findings = findingsOf(hass, config, tile.security);
  const dangers = dangersOf(hass, findings);
  const [danger, ...otherDangers] = dangers;
  const alarm = alarmOf(findings.alarms);
  const isReported = alarm?.isWrong || alarm?.isPending || alarm?.isUnreachable;
  const alarmState = alarm && !isReported ? [alarm.place] : [];
  const open = openReport(hass, config, findings);
  // The most urgent first: it gives the figure, and the line mentions the others.
  const reports = [
    ...(danger
      ? [{ figure: danger.name, details: [listOf(danger.places), ...otherDangers.map(dangerText)] }]
      : []),
    ...pendingStates(findings).map((figure) => ({ figure, details: alarm ? [alarm.name] : [] })),
    ...open,
    ...needsReport(hass, config, tile, now, hintsCard !== undefined),
    ...unreachableReport(hass, tile, findings, now),
  ];
  const [first, ...others] = reports;
  const { figure, details } = first
    ? {
        figure: first.figure,
        details: [...first.details, ...others.map(({ mention, figure }) => mention ?? figure)],
      }
    : quietReport(
        hass,
        tile,
        findings,
        unsure.filter((id) => reportedState(hass, id) !== "off"),
        hintsCard?.hasHints,
      );
  return {
    figure,
    line: [...details, ...alarmState.filter((state) => state !== figure)].join(" · "),
    isWarning: danger !== undefined,
    isQuiet: first === undefined,
    isQuietButOpen: reports.length === open.length,
  };
}

/** How many things are open, dangerous or need the user; what is not known does not count. */
export function countOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  tile: Tile,
  now: Date,
): { count: number; isWarning: boolean } {
  const { openings, detectors, alarms } = findingsOf(hass, config, tile.security);
  const { needs } = householdOf(hass, config, tile.household, now);
  const dangers = [...detectors, ...alarms].filter(({ isWrong }) => isWrong);
  const open = openings.filter(({ isWrong }) => isWrong);
  const pending = alarms.filter(({ isPending }) => isPending);
  return {
    count: dangers.length + open.length + pending.length + needs.length,
    isWarning: dangers.length > 0,
  };
}

/** What devices report of which nothing on the page speaks yet. */
export interface Untold {
  figure: string;
  /** What the figure counts, unless it is the state of an alarm system. */
  counted?: { text: LocaleKey; count: number };
  title: LocaleKey;
  /** The topic that reports; `home` when both do. */
  topic: Tile["topic"];
  /** One for each device. */
  entities: string[];
  /** What can stand open and of which the figure itself says that it cannot be reached. */
  saidSilent: string[];
}

/**
 * Leaves out what the tiles of these topics say, and devices that are open or tell a danger, because
 * the header has chips of their own for them.
 */
export function untoldOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Pick<Discovery, "layout" | "items">,
  topics: Tile["topic"][],
  now: Date,
  hasHintsCard = false,
): Untold | undefined {
  const { items } = discovery;
  const told = new Set<Rated>(
    topics.flatMap((topic) => {
      const tile = tileFor(discovery, topic);
      return tile ? [...tile.household, ...tile.security] : [];
    }),
  );
  const all = findingsOf(hass, config, items.security);
  const signs = [...all.openings, ...all.detectors, ...all.alarms];
  const named = new Set(signs.filter(({ isWrong }) => isWrong).map(({ thing }) => thing));
  const isUntold = (item: Rated): boolean => !told.has(item) && !named.has(item.thing);
  const household = items.household.filter(isUntold);
  const security = items.security.filter(isUntold);
  const findings = findingsOf(hass, config, security);
  const { needs, silent } = householdOf(hass, config, household, now, hasHintsCard);
  const pending = findings.alarms.filter(({ isPending }) => isPending);
  const unreachable = unreachableIn(findings);
  const isHouseholdSpeaking = needs.length + silent.length > 0;
  const isSecuritySpeaking = pending.length + unreachable.length > 0;

  const thingOf = new Map(
    household.flatMap(({ thing }) => thing.facts.map(({ id }) => [id, thing] as const)),
  );
  // Both topics can know a device, but it is one.
  const seen = new Set<Thing>();
  const isNew = ({ thing }: { thing: Thing }): boolean => !seen.has(thing) && !!seen.add(thing);
  const ofLines = (lines: Line[]): { entity: string; thing: Thing }[] =>
    lines.map(({ entity }) => ({ entity, thing: thingOf.get(entity)! }));
  const kinds: [LocaleKey, string[]][] = (
    [
      ["topic_security", pending],
      ["title_needs_you", ofLines(needs)],
      ["title_not_reachable", [...ofLines(silent), ...unreachable]],
    ] satisfies [LocaleKey, { entity: string; thing: Thing }[]][]
  ).map(([title, found]) => [title, found.filter(isNew).map(({ entity }) => entity)]);
  const present = kinds.filter(([, entities]) => entities.length > 0);
  if (present.length === 0) return undefined;
  const count = present[0]![1].length;
  return {
    figure: summaryOf(
      hass,
      config,
      { topic: "home", household, security },
      now,
      [],
      hasHintsCard ? { hasHints: true } : undefined,
    ).figure,
    counted:
      pending.length > 0
        ? undefined
        : { text: needs.length > 0 ? "count_need_you" : "count_not_reachable", count },
    title: present.length === 1 ? present[0]![0] : "devices",
    topic: isHouseholdSpeaking ? (isSecuritySpeaking ? "home" : "household") : "security",
    entities: present.flatMap(([, entities]) => entities),
    // Anything else is more urgent, and then the figure is about that.
    saidSilent: pending.length + needs.length === 0 ? silentOpeningsIn(findings) : [],
  };
}

const listOf = (names: string[]): string => [...new Set(names)].join(", ");

function openReport(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { openings }: Findings,
): Report[] {
  const open = openings.filter(({ isWrong }) => isWrong);
  if (open.length === 0) return [];
  const places = open.map(({ areaId, name }) => roomName(hass, config, areaId) ?? name);
  return [{ figure: t(hass, "count_open", { count: open.length }), details: [listOf(places)] }];
}

function needsReport(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { household }: Tile,
  now: Date,
  withoutHints: boolean,
): Report[] {
  const { needs } = householdOf(hass, config, household, now, withoutHints);
  if (needs.length === 0) return [];
  const devices = new Set(needs.map(({ name }) => name));
  const names = listOf([...devices]);
  return [
    {
      figure: t(hass, "count_need_you", { count: needs.length }),
      details: [names],
      // The words first: the end of the line can be cut.
      mention: t(hass, "need_you_names", { count: devices.size, names }),
    },
  ];
}

/** A device of both topics counts once. */
function unreachableReport(
  hass: HomeAssistant,
  { household }: Tile,
  findings: Findings,
  now: Date,
): Report[] {
  const names = new Map(
    [...unreachableIn(findings), ...unreachableInHousehold(hass, household, now)].map(
      ({ thing, name }) => [thing, name],
    ),
  );
  if (names.size === 0) return [];
  return [
    {
      figure: t(hass, "count_not_reachable", { count: names.size }),
      details: [listOf([...names.values()])],
    },
  ];
}

/** The tile Household takes the few windows of a home that has no tile for them. */
export const speaksOfBuilding = ({ topic, security }: Tile): boolean =>
  topic !== "household" || security.length > 0;

/** Good news, in words that fit what is there; none for the building while `notClosed` has something. */
function quietReport(
  hass: HomeAssistant,
  { topic, household, security }: Tile,
  { openings, detectors, alarms }: Findings,
  notClosed: string[],
  hasHints = false,
): Report {
  const watched = (count: number): string => t(hass, "count_watched", { count });
  const alarm = alarmOf(alarms);
  const things = new Set([...household, ...security].map(({ thing }) => thing));
  // Beside hints, only a number is neither wrong nor a repetition.
  const good = (key: LocaleKey): string => (hasHints ? watched(things.size) : t(hass, key));
  if (speaksOfBuilding({ topic, household, security }) && notClosed.length > 0) {
    const names = notClosed.map((id) => friendlyName(hass.states[id], id));
    const details = [`${t(hass, "found_unsure")}: ${listOf(names)}`];
    const count = openings.length + detectors.length;
    if (count > 0) return { figure: watched(count), details };
    return { figure: alarm?.place ?? good("all_done"), details };
  }
  const isShared = topic === "home" && household.length > 0 && security.length > 0;
  if (isShared) return { figure: good("all_good"), details: [] };
  if (topic === "household" || security.length === 0)
    return { figure: good("all_done"), details: [] };
  if (openings.length > 0)
    return { figure: t(hass, "all_closed"), details: [watched(openings.length)] };
  if (detectors.length > 0)
    return { figure: t(hass, "no_danger"), details: [watched(detectors.length)] };
  return { figure: alarm?.place ?? good("all_good"), details: alarm ? [alarm.name] : [] };
}
