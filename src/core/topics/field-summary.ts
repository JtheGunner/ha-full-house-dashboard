/** What the tile of a field of life says, and the number in the bar. */
import type { FieldTile } from "../discovery/field-topics";
import type { Note } from "../discovery/notes";
import { t } from "../i18n";
import { nameOfDevice } from "../names";
import { stateText } from "../state";
import type { HomeAssistant } from "../types";
import { dayText, type FieldLine } from "./field-pages";
import { noteLines, noteNeeds } from "./notes";
import { activeAt, plainLine, projectNeeds, sortedProjects } from "./projects";
import type { Summary } from "./summary";
import {
  connectionLine,
  isStopped,
  keeperLines,
  serverLines,
  serviceLines,
  storageLines,
  technologyNeeds,
} from "./technology";

/** Everything on the page that needs the user; on a shared page, machines come first. */
export const fieldNeeds = (
  hass: HomeAssistant,
  { development, technology, notes }: FieldTile,
): FieldLine[] => [
  ...(notes ? noteNeeds(hass, notes) : []),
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
  const { development, technology, notes } = tile;
  if (notes) return { ...notesText(hass, notes), isQuiet: true };
  const pieces = [
    ...(technology ? machinesText(hass, technology) : []),
    ...(development ? projectsText(hass, development, now) : []),
  ];
  return {
    figure: technology ? machinesFigure(hass, technology) : t(hass, "quiet"),
    line: (pieces.length === 0 && technology ? firstThing(hass, technology) : pieces).join(" · "),
    isQuiet: true,
  };
}

/** The value that counts most, then whose it is and what the next one says. */
function notesText(hass: HomeAssistant, notes: Note[]): { figure: string; line: string } {
  const [first, second] = noteLines(hass, notes);
  return {
    figure: first ? stateText(hass, hass.states[first.entity]) : t(hass, "quiet"),
    line: [first?.name, second && `${second.name}: ${second.text}`]
      .filter((text) => text !== undefined)
      .join(" · "),
  };
}

type Machines = NonNullable<FieldTile["technology"]>;

/** Nothing runs where every server was stopped and nothing else is there to say more. */
function machinesFigure(hass: HomeAssistant, technology: Machines): string {
  const { servers, storages, lines } = technology;
  const isResting =
    servers.length > 0 &&
    servers.every((server) => isStopped(hass, server)) &&
    storages.every(({ thing }) => servers.some((server) => server.thing === thing)) &&
    lines.length === 0 &&
    serviceLines(hass, technology).count === 0;
  return isResting ? stateText(hass, hass.states[servers[0]!.running!]) : t(hass, "all_running");
}

function machinesText(hass: HomeAssistant, technology: Machines): string[] {
  const [servers, storages] = [serverLines(hass, technology), storageLines(hass, technology)];
  return [
    ...(servers.length > 0 ? [t(hass, "count_servers", { count: servers.length })] : []),
    ...(storages.length > 0 ? [t(hass, "count_storages", { count: storages.length })] : []),
  ];
}

/** Where there is neither a server nor a storage nor a project, what the first thing says. */
function firstThing(hass: HomeAssistant, technology: Machines): string[] {
  const { count } = serviceLines(hass, technology);
  if (count > 0) return [t(hass, "services_running", { count })];
  const [first] = [
    ...technology.lines.map((line) => connectionLine(hass, line)),
    ...keeperLines(hass, technology),
    ...technology.others.map((id) => plainLine(hass, id)),
  ];
  return first ? [`${first.name}: ${first.text}`] : [];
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
  const { development, technology, notes } = tile;
  const ids = (list: (string | undefined)[]): string[] => [
    ...new Set(list.flatMap((id) => id ?? [])),
  ];
  const needs = ids([
    // The list and its popup have nothing else.
    ...(notes?.flatMap(({ headline, entities, warnings }) => [
      ...headline,
      ...entities,
      ...warnings,
    ]) ?? []),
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
    ...(technology?.servers.flatMap(({ cpu, memory, status, running }) => [
      cpu,
      memory,
      status,
      running,
    ]) ?? []),
    ...(technology?.storages.flatMap(({ id, used, free, total, sizes, running }) => [
      ...[id, used, free, total, running],
      ...(sizes ? [...sizes.used, ...sizes.total] : []),
    ]) ?? []),
    // The tile names them where there is no server and no storage.
    ...(technology?.keepers.flatMap(({ entities }) => entities) ?? []),
    ...(technology?.others ?? []),
    ...(technology?.services ?? []),
  ]);
  const page = ids([
    ...needs,
    ...(development?.projects ?? []).flatMap(({ commits, solved, open }) => [
      commits?.id,
      solved?.id,
      open,
    ]),
    ...(development?.accounts ?? []).flatMap(({ commits, solved }) => [commits?.id, solved?.id]),
    ...(technology?.lines ?? []).flatMap(({ down, up, latency, others, unclear }) => [
      down,
      up,
      latency,
      ...others,
      ...unclear,
    ]),
    ...(development?.others ?? []),
  ]);
  const watched = { needs, page };
  known.set(tile, watched);
  return watched;
}
