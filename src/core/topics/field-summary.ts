/** What the tile of a field of life says, and the number in the bar. */
import { tellersOf, type FieldTile } from "../discovery/field-topics";
import type { Note } from "../discovery/notes";
import { t } from "../i18n";
import { friendlyName, nameOfDevice } from "../names";
import { stateText } from "../state";
import type { HomeAssistant } from "../types";
import { energySummary, energyWatched } from "./energy";
import type { PrefsState } from "./energy-prefs";
import { dayText, isSilent, type FieldLine } from "./field-pages";
import { noteLines, noteNeeds } from "./notes";
import { activeAt, projectNeeds, sortedProjects } from "./projects";
import type { Summary } from "./summary";
import {
  connectionLine,
  countOfRunning,
  keeperLines,
  serverLines,
  serviceLines,
  stoppedText,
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

/** `prefs` are those of energy, which the tile asks for only after its first drawing. */
export function fieldSummary(
  hass: HomeAssistant,
  tile: FieldTile,
  now: Date,
  prefs: PrefsState = { is: "loading" },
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
  const { development, technology, notes, energy } = tile;
  if (energy) return { ...energySummary(hass, energy, prefs), isQuiet: true };
  if (notes) return { ...notesText(hass, notes), isQuiet: true };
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
  const keepers = technology ? keeperLines(hass, technology) : [];
  const others = [...(technology?.others ?? []), ...(development?.others ?? [])];
  const [keeper] = keepers;
  // A router alone is known by its name already; what it says is the news.
  if (keeper && lines.length + others.length === 0) return `${keeper.name}: ${keeper.text}`;
  return [
    ...[...lines, ...keepers].map(({ name }) => name),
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
  /** What `fieldNeeds` reads; the header and the bar are drawn anew with each of its changes. */
  needs: string[];
  tile: string[];
  page: string[];
}
const known = new WeakMap<FieldTile, Watched>();

/**
 * The entities that decide what needs the user, what the tile says and what the page shows. Asked
 * for with every new state, so the answer is kept as long as the devices are the same.
 */
export function watchedOfField(tile: FieldTile): Watched {
  const cached = known.get(tile);
  if (cached) return cached;
  const { development, technology, notes, energy } = tile;
  const ofEnergy = energy && energyWatched(energy);
  const ids = (list: (string | undefined)[]): string[] => [
    ...new Set(list.flatMap((id) => id ?? [])),
  ];
  const needs = ids([
    ...(notes?.flatMap(({ warnings }) => warnings) ?? []),
    ...(development?.projects.flatMap(({ builds, critical, criticalFaults, pulls, faults }) => [
      ...builds,
      critical,
      ...criticalFaults,
      pulls,
      ...faults,
    ]) ?? []),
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
  const tileIds = ids([
    ...needs,
    ...(ofEnergy?.tile ?? []),
    // It names the project that was worked on last.
    ...(development?.projects.map(({ active }) => active) ?? []),
    // It names them where there is no server and no storage.
    ...(technology?.keepers.flatMap(({ entities }) => entities) ?? []),
    ...(technology?.others ?? []),
    ...(technology?.services ?? []),
    // The list and its popup have nothing else.
    ...(notes?.flatMap(({ headline, entities }) => [...headline, ...entities]) ?? []),
  ]);
  const page = ids([
    ...tileIds,
    ...(ofEnergy?.page ?? []),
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
  const watched = { needs, tile: tileIds, page };
  known.set(tile, watched);
  return watched;
}
