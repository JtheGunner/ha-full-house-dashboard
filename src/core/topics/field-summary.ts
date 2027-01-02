/** What the tile of Projects or Technology says, and the number in the bar. */
import { tellersOf, type FieldTile } from "../discovery/field-topics";
import { t } from "../i18n";
import { friendlyName, nameOfDevice } from "../names";
import type { HomeAssistant } from "../types";
import { dayText, isSilent, type FieldLine } from "./field-pages";
import { activeAt, projectNeeds, sortedProjects } from "./projects";
import type { Summary } from "./summary";
import {
  connectionLine,
  countOfRunning,
  serverLines,
  serviceLines,
  stoppedText,
  storageLines,
  technologyNeeds,
} from "./technology";

/** Everything on the page that needs the user; on a shared page, machines come first. */
export const fieldNeeds = (
  hass: HomeAssistant,
  { development, technology }: FieldTile,
): FieldLine[] => [
  ...(technology ? technologyNeeds(hass, technology) : []),
  ...(development ? projectNeeds(hass, development) : []),
];

export function fieldSummary(
  hass: HomeAssistant,
  tile: FieldTile,
  now: Date,
): Omit<Summary, "isWarning" | "isQuietButOpen"> {
  const needs = fieldNeeds(hass, tile);
  const [first] = needs;
  if (first)
    return {
      figure: t(hass, "count_need_you", { count: needs.length }),
      line: t(hass, "need_of", {
        need: first.need ?? first.text,
        name: first.about ?? first.name,
      }),
      isQuiet: false,
    };
  const { development, technology } = tile;
  // While Home Assistant starts, nobody knows yet whether anything runs.
  const isAnswering = technology?.origins.some((origin) => !isSilent(hass, origin)) ?? true;
  const line = [
    ...(technology ? machinesText(hass, technology) : []),
    ...(development ? projectsText(hass, development, now) : []),
  ];
  return {
    figure:
      technology && isAnswering
        ? (stoppedText(hass, technology) ?? t(hass, "all_running"))
        : t(hass, "quiet"),
    line: line.join(" · ") || (isAnswering ? othersText(hass, tile) : t(hass, "nothing_needs_you")),
    isQuiet: true,
  };
}

/** What there is where nothing can be counted: by the names that it has on the page. */
function othersText(hass: HomeAssistant, { development, technology }: FieldTile): string {
  const running = technology ? serviceLines(hass, technology).count : 0;
  if (running > 0) return t(hass, "services_running", { count: running });
  const lines = technology
    ? [
        ...technology.lines.map((line) => connectionLine(hass, line)),
        ...serverLines(hass, technology),
        ...serviceLines(hass, technology).lines,
      ]
    : [];
  const others = [...(technology?.others ?? []), ...(development?.others ?? [])];
  return [
    ...lines.map(({ name }) => name),
    ...others.map((id) => friendlyName(hass.states[id], id)),
  ].join(", ");
}

function machinesText(
  hass: HomeAssistant,
  technology: NonNullable<FieldTile["technology"]>,
): string[] {
  const servers = countOfRunning(hass, technology);
  const storages = storageLines(hass, technology);
  return [
    ...(servers > 0 ? [t(hass, "count_servers", { count: servers })] : []),
    ...(storages.length > 0 ? [t(hass, "count_storages", { count: storages.length })] : []),
  ];
}

/** The project that somebody worked on last, else how many there are. */
function projectsText(
  hass: HomeAssistant,
  development: NonNullable<FieldTile["development"]>,
  now: Date,
): string[] {
  const { recent } = sortedProjects(hass, development, now);
  const [last] = recent.flatMap((project) => {
    const date = activeAt(hass, project, now);
    return date ? [{ project, date }] : [];
  });
  if (last)
    return [
      t(hass, "last_project", {
        name: nameOfDevice(hass, last.project.thing.facts[0]!.id),
        when: dayText(hass, last.date, now),
      }),
    ];
  const count = development.projects.length;
  return count > 0 ? [t(hass, "count_projects", { count })] : [];
}

interface Watched {
  needs: string[];
  page: string[];
}
const known = new WeakMap<FieldTile, Watched>();

/**
 * The entities that decide what the tile and the number in the bar say, and those that the page
 * shows. Asked for with every new state, so the answer is kept as long as the devices are the same.
 */
export function watchedOfField(tile: FieldTile): Watched {
  const cached = known.get(tile);
  if (cached) return cached;
  const { development, technology } = tile;
  const ids = (list: (string | undefined)[]): string[] => [
    ...new Set(list.flatMap((id) => id ?? [])),
  ];
  const needs = ids([
    ...(development?.projects.flatMap(
      ({ builds, critical, criticalFaults, pulls, faults, active }) => [
        ...builds,
        critical,
        ...criticalFaults,
        pulls,
        ...faults,
        // The tile names the project that was worked on last.
        active,
      ],
    ) ?? []),
    ...[development, technology]
      .flatMap((items) => items?.origins ?? [])
      .flatMap((it) => it.probes),
    ...(technology?.faults.flatMap(({ id, running }) => [id, running]) ?? []),
    ...[
      ...(technology?.servers ?? []),
      // A storage is not out alone while the one that it is on is.
      ...(technology?.storages.flatMap(({ hosts }) => hosts) ?? []),
    ].flatMap(({ cpu, memory, status, running }) => [cpu, memory, status, running]),
    ...(technology?.storages.flatMap((storage) => [...tellersOf(storage), storage.total]) ?? []),
    // Where one key has several, these tell which of them are the same disk.
    ...(technology?.storages.flatMap(({ sizes }) =>
      sizes ? [...sizes.used, ...sizes.free, ...sizes.total] : [],
    ) ?? []),
  ]);
  const page = ids([
    ...needs,
    ...(development?.projects ?? []).flatMap(({ commits, solved, open }) => [
      commits?.id,
      solved?.id,
      open,
    ]),
    ...(development?.accounts ?? []).flatMap(({ commits, solved }) => [commits?.id, solved?.id]),
    ...(technology?.services ?? []),
    ...(technology?.lines ?? []).flatMap(({ down, up, latency, others, unclear }) => [
      down,
      up,
      latency,
      ...others,
      ...unclear,
    ]),
    ...(development?.others ?? []),
    ...(technology?.others ?? []),
  ]);
  const watched = { needs, page };
  known.set(tile, watched);
  return watched;
}
