import type { FullHouseConfig } from "../config";
import type { Tile } from "../discovery/layout";
import { t, type LocaleKey } from "../i18n";
import type { HomeAssistant } from "../types";
import { householdOf, unreachableInHousehold } from "./household";
import {
  alarmOf,
  dangersOf,
  dangerText,
  findingsOf,
  pendingStates,
  roomName,
  unreachableIn,
  type Findings,
} from "./security";

/** The name and the icon of a topic, on its tile and its page. */
export const TOPIC_LOOKS: Record<Tile["topic"], { name: LocaleKey; icon: string }> = {
  household: { name: "topic_household", icon: "mdi:washing-machine" },
  security: { name: "topic_security", icon: "mdi:shield-home-outline" },
  home: { name: "topic_home", icon: "mdi:home-outline" },
};

/** What a tile says of all its devices. */
export interface Summary {
  figure: string;
  line: string;
  /** Only for danger. */
  isWarning: boolean;
  /** Whether nothing is going on. */
  isQuiet: boolean;
}

/** Something to report: its figure, and what it is about. */
interface Report {
  figure: string;
  details: string[];
}

export function summaryOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  tile: Tile,
  now: Date,
): Summary {
  const findings = findingsOf(hass, config, tile.security);
  const dangers = dangersOf(hass, findings);
  const [danger, ...otherDangers] = dangers;
  const alarm = alarmOf(findings.alarms);
  const isReported = alarm?.isWrong || alarm?.isPending || alarm?.isUnreachable;
  const alarmState = alarm && !isReported ? [alarm.place] : [];
  // The most urgent first: it gives the figure, and the line mentions the others.
  const reports = [
    ...(danger
      ? [{ figure: danger.name, details: [listOf(danger.places), ...otherDangers.map(dangerText)] }]
      : []),
    ...pendingStates(findings).map((figure) => ({ figure, details: alarm ? [alarm.name] : [] })),
    ...openReport(hass, config, findings),
    ...needsReport(hass, config, tile, now),
    ...unreachableReport(hass, tile, findings, now),
  ];
  const [first, ...others] = reports;
  const { figure, details } = first
    ? { figure: first.figure, details: [...first.details, ...others.map((other) => other.figure)] }
    : quietReport(hass, tile, findings);
  return {
    figure,
    line: [...details, ...alarmState.filter((state) => state !== figure)].join(" · "),
    isWarning: danger !== undefined,
    isQuiet: first === undefined,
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
  return [{ figure: `${open.length} ${t(hass, "open_now")}`, details: [listOf(places)] }];
}

function needsReport(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { household }: Tile,
  now: Date,
): Report[] {
  const { needs } = householdOf(hass, config, household, now);
  if (needs.length === 0) return [];
  const words = t(hass, needs.length === 1 ? "needs_you" : "need_you");
  return [{ figure: `${needs.length} ${words}`, details: [listOf(needs.map(({ name }) => name))] }];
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
    { figure: `${names.size} ${t(hass, "not_reachable")}`, details: [listOf([...names.values()])] },
  ];
}

/** Good news, in words that fit what is there. */
function quietReport(
  hass: HomeAssistant,
  { topic, household, security }: Tile,
  { openings, detectors, alarms }: Findings,
): Report {
  const watched = (count: number): string[] => [`${count} ${t(hass, "watched")}`];
  const isShared = topic === "home" && household.length > 0 && security.length > 0;
  if (isShared) return { figure: t(hass, "all_good"), details: [] };
  if (topic === "household" || security.length === 0)
    return { figure: t(hass, "all_done"), details: [] };
  if (openings.length > 0)
    return { figure: t(hass, "all_closed"), details: watched(openings.length) };
  if (detectors.length > 0)
    return { figure: t(hass, "no_danger"), details: watched(detectors.length) };
  const alarm = alarmOf(alarms);
  return { figure: alarm?.place ?? t(hass, "all_good"), details: alarm ? [alarm.name] : [] };
}
