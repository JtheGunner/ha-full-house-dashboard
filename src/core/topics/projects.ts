/** What the page Projects says of repositories and of the projects of issue trackers. */
import type { Development, Period, Project } from "../discovery/field-topics";
import { t, type LocaleKey } from "../i18n";
import { friendlyName, nameOfDevice } from "../names";
import { DURATIONS, isUnavailable, reportedNumber, reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import { dayText, silentIds, silentLines, type FieldLine, type Figure } from "./field-pages";

/** The last result of a build or a run that did not work. */
const FAILED = [
  "failure",
  "failed",
  "error",
  "errored",
  "timed_out",
  "startup_failure",
  "broken",
  "failing",
];
/** A result is still to come. */
const RUNNING = [
  ...["pending", "running", "in_progress", "queued", "waiting", "requested", "created"],
  ...["expected", "scheduled", "building", "preparing", "started"],
];
/** What was touched before that is not recently active. */
const RECENT = 30 * 86_400_000;
const FAILED_ICON = "mdi:close-circle-outline";
const TICKET_ICON = "mdi:ticket-outline";

const nameOf = (hass: HomeAssistant, { thing }: Project): string =>
  nameOfDevice(hass, thing.facts[0]!.id);

const countOf = (hass: HomeAssistant, id: string | undefined): number =>
  reportedNumber(hass, id) ?? 0;

const resultOf = (hass: HomeAssistant, build: string): string | undefined =>
  reportedState(hass, build)?.toLowerCase();

/** The most urgent first: builds, critical tickets, problems, silence, then what waits for a look. */
export function projectNeeds(hass: HomeAssistant, { projects, origins }: Development): FieldLine[] {
  const failed = projects.flatMap((project): FieldLine[] => {
    // A build and its run fail together, which is one thing to look after.
    const id = project.builds.find((build) => FAILED.includes(resultOf(hass, build) ?? ""));
    if (!id) return [];
    const after: FieldLine["after"] = (now) => {
      if (project.builds.some((build) => RUNNING.includes(resultOf(now, build) ?? "")))
        return "running";
      return resultOf(now, id) === undefined ? "silent" : "done";
    };
    const text = t(hass, "build_failed");
    return [
      {
        entity: id,
        key: `build ${project.thing.id}`,
        after,
        name: nameOf(hass, project),
        // Not when: with every start of Home Assistant, a state begins anew.
        text,
        need: text,
        icon: FAILED_ICON,
        isWarning: true,
      },
    ];
  });
  const critical = projects.flatMap((project): FieldLine[] => {
    const count = countOf(hass, project.critical);
    if (count === 0) return [];
    const text = t(hass, "tickets_critical", { count });
    return [
      {
        entity: project.critical!,
        key: criticalKey(project),
        name: nameOf(hass, project),
        text,
        need: text,
        icon: "mdi:alert-circle-outline",
        isWarning: true,
      },
    ];
  });
  const isOn = (id: string): boolean => hass.states[id]?.state === "on";
  const faults = projects.flatMap((project) => {
    // The count says the same and more, as long as it says anything.
    const isCounted = reportedNumber(hass, project.critical) !== undefined;
    const same = isCounted ? undefined : project.criticalFaults.find(isOn);
    return [
      ...project.faults.filter(isOn).map((id) => faultLine(hass, id)),
      ...(same ? [{ ...faultLine(hass, same), key: criticalKey(project) }] : []),
    ];
  });
  return [
    ...failed,
    ...critical,
    ...faults,
    ...silentLines(hass, origins),
    ...pullLine(hass, projects),
  ];
}

const criticalKey = ({ thing }: Project): string => `critical ${thing.id}`;

export const faultLine = (hass: HomeAssistant, id: string): FieldLine => ({
  entity: id,
  name: friendlyName(hass.states[id], id),
  text: t(hass, "fault"),
  need: t(hass, "fault"),
  icon: "mdi:alert-circle-outline",
  isWarning: true,
});

/** All of them together, because each alone is nothing that burns. */
function pullLine(hass: HomeAssistant, projects: Project[]): FieldLine[] {
  const open = projects.filter(({ pulls }) => countOf(hass, pulls) > 0);
  if (open.length === 0) return [];
  const count = open.reduce((sum, { pulls }) => sum + countOf(hass, pulls), 0);
  const names = open.map((project) => nameOf(hass, project)).join(", ");
  const ids = open.map(({ pulls }) => pulls!);
  return [
    {
      // One line whichever projects they are of.
      entity: PULLS_KEY,
      opens: ids.length === 1 ? ids[0]! : ids,
      name: t(hass, "pulls_open", { count }),
      text: names,
      need: t(hass, "pulls_open", { count }),
      about: names,
      icon: "mdi:source-pull",
    },
  ];
}
const PULLS_KEY = "pulls";

/** What one integration knows of projects. Those of others are something else and never added to it. */
export interface Source extends Pick<Development, "projects" | "accounts"> {
  platform: string;
}

/** By the integration, always in the same order. */
export function sourcesOf({ projects, accounts }: Development): Source[] {
  const platforms = new Set([...projects, ...accounts].map(({ platform }) => platform));
  return [...platforms].sort().map((platform) => ({
    platform,
    projects: projects.filter((project) => project.platform === platform),
    accounts: accounts.filter((account) => account.platform === platform),
  }));
}

export interface Month {
  title: LocaleKey;
  figures: Figure[];
}

/** At most three figures, each only where somebody knows it. */
export function projectFigures(
  hass: HomeAssistant,
  source: Pick<Development, "projects" | "accounts">,
): Month {
  const commits = sumOf(hass, source, ({ commits }) => commits);
  const open = sumOf(hass, source, ({ open }) => (open ? { id: open } : undefined));
  const solved = sumOf(hass, source, ({ solved }) => solved);
  const figure = (sum: Sum | undefined, label: LocaleKey, ofWeek = label): Figure[] =>
    sum
      ? [
          {
            value: String(sum.value),
            label: [t(hass, sum.period === "week" ? ofWeek : label), sum.of ?? []]
              .flat()
              .join(" · "),
          },
        ]
      : [];
  return {
    title: [commits, solved].some((sum) => sum?.period === "month")
      ? "title_month"
      : "title_glance",
    figures: [
      ...figure(commits, "figure_commits", "figure_commits_week"),
      ...figure(open, "figure_open"),
      ...figure(solved, "figure_solved", "figure_solved_week"),
    ],
  };
}

interface Sum {
  value: number;
  period?: Period;
  /** What it is for, where it is not for everything. */
  of?: string;
}

type Counting = Pick<Project, "thing" | "open" | "commits" | "solved">;
type CounterOf = (item: Counting) => { id: string; period?: Period } | undefined;

/**
 * What the projects or accounts of an integration count together. Only counters over the same time
 * can be added: those over the one that most of them tell, and over a month where as many tell
 * either. Where that is not everything, `of` says what it is for.
 */
function sumOf(
  hass: HomeAssistant,
  source: Pick<Development, "projects" | "accounts">,
  counterOf: CounterOf,
): Sum | undefined {
  const hosts = byHost(hass, source).map(({ name, projects, accounts }) => {
    const isKnown = (item: Counting): boolean =>
      reportedNumber(hass, counterOf(item)?.id) !== undefined;
    const isOfAccounts = !projects.some(isKnown) && accounts.some(isKnown);
    const items = countingOf(isOfAccounts ? [] : projects, accounts, counterOf).map((item) => {
      const counter = counterOf(item);
      return {
        item,
        isProject: projects.some((project) => project === item),
        period: counter?.period,
        value: reportedNumber(hass, counter?.id),
      };
    });
    return { name, items };
  });
  const all = hosts.flatMap(({ items }) => items);
  const known = all.filter(({ value }) => value !== undefined);
  if (known.length === 0) return undefined;
  const ofWeek = known.filter((item) => item.period === "week").length;
  const period =
    ofWeek > known.length - ofWeek ? "week" : known.find((item) => item.period !== "week")?.period;
  type Item = (typeof all)[number];
  const isAdded = (item: Item): boolean => item.value !== undefined && item.period === period;
  const sum = (items: Item[], of?: string): Sum => ({
    value: items.reduce((total, { value }) => total + (value ?? 0), 0),
    period,
    ...(of !== undefined && { of }),
  });
  const whole = hosts.filter(({ items }) => items.length > 0 && items.every(isAdded));
  if (whole.length === hosts.length) return sum(all);
  if (whole.length > 0)
    return sum(
      whole.flatMap(({ items }) => items),
      whole.map(({ name }) => name).join(", "),
    );
  const added = all.filter(isAdded);
  return sum(
    added,
    added.every(({ isProject }) => isProject)
      ? t(hass, "figure_of_projects", {
          known: added.length,
          count: all.filter(({ isProject }) => isProject).length,
        })
      : added.map(({ item }) => nameOfDevice(hass, item.thing.facts[0]!.id)).join(", "),
  );
}

/**
 * Whose counters hold everything of a host, each thing once: its projects, also those that do not
 * tell it while others of their integration do, else its accounts. The total of an account holds
 * those of its projects, and may hold more.
 */
function countingOf(projects: Project[], accounts: Counting[], counterOf: CounterOf): Counting[] {
  const counting = new Set(projects.filter(counterOf).map(({ platform }) => platform));
  if (counting.size === 0) return accounts.filter(counterOf);
  return projects.filter(
    // Without a device, each value stands for itself, so that one says nothing about the others.
    (project) =>
      counterOf(project) !== undefined ||
      (counting.has(project.platform) && project.thing.isDevice),
  );
}

interface Host extends Pick<Development, "projects" | "accounts"> {
  name: string;
}

/**
 * Some integrations know several hosts, such as one of the company and a public one. Where it is not
 * known of everything on which it is, all counts as on the same, so that nothing is counted twice.
 */
function byHost(
  hass: HomeAssistant,
  { projects, accounts }: Pick<Development, "projects" | "accounts">,
): Host[] {
  const hostOf = ({ thing }: Pick<Project, "thing">): string => {
    const url = hass.devices[thing.id]?.configuration_url;
    return url && URL.canParse(url) ? new URL(url).hostname : "";
  };
  const names = new Set([...projects, ...accounts].map(hostOf));
  if (names.size < 2 || names.has("")) return [{ name: "", projects, accounts }];
  return [...names].sort().map((name) => ({
    name,
    projects: projects.filter((project) => hostOf(project) === name),
    accounts: accounts.filter((account) => hostOf(account) === name),
  }));
}

/** When a project was worked on last. */
export function activeAt(hass: HomeAssistant, { active }: Project, now: Date): Date | undefined {
  if (!active) return undefined;
  const unit = hass.states[active]?.attributes.unit_of_measurement;
  const length = DURATIONS[String(unit)];
  const time = length
    ? now.getTime() - (reportedNumber(hass, active) ?? NaN) * length
    : Date.parse(reportedState(hass, active) ?? "");
  return Number.isNaN(time) ? undefined : new Date(time);
}

interface Activity {
  project: Project;
  at: number;
  solved: number;
}

export interface SortedProjects {
  /** Those that somebody worked on lately, the last one first. */
  recent: Project[];
  others: Project[];
}

/**
 * Without those of an integration that says nothing at all, which needs the user and is not repeated.
 * Trackers do not say when something happened, so a ticket solved in the period counts as well.
 */
export function sortedProjects(
  hass: HomeAssistant,
  { projects, origins }: Pick<Development, "projects" | "origins">,
  now: Date,
): SortedProjects {
  const silent = silentIds(hass, origins);
  const isSilent = ({ builds, critical, open, pulls, active }: Project): boolean =>
    [...builds, critical, open, pulls, active].some((id) => id !== undefined && silent.has(id));
  const all = projects
    .filter((project) => !isSilent(project))
    .map((project): Activity => ({
      project,
      at: activeAt(hass, project, now)?.getTime() ?? 0,
      solved: countOf(hass, project.solved?.id),
    }))
    .sort(
      (a, b) =>
        b.at - a.at ||
        b.solved - a.solved ||
        countOf(hass, b.project.open) - countOf(hass, a.project.open),
    );
  const isRecent = ({ at, solved }: Activity): boolean => now.getTime() - at < RECENT || solved > 0;
  return {
    recent: all.filter(isRecent).map(({ project }) => project),
    others: all.filter((item) => !isRecent(item)).map(({ project }) => project),
  };
}

/** What a project says of itself. */
export function projectLine(hass: HomeAssistant, project: Project, now: Date): FieldLine {
  const { commits, solved, open, active, builds, pulls, critical, faults } = project;
  const count = (id: string | undefined, text: LocaleKey, from = 1): string[] => {
    const value = reportedNumber(hass, id);
    return value === undefined || value < from ? [] : [t(hass, text, { count: value })];
  };
  const made = count(commits?.id, commits?.period === "week" ? "commits_week" : "commits_month");
  const date = activeAt(hass, project, now);
  const pieces = [
    ...made,
    // Beside commits, tickets would be too much for one line.
    ...(made.length === 0 ? count(open, "tickets_open", date || solved ? 1 : 0) : []),
    ...count(solved?.id, solved?.period === "month" ? "solved_month" : "solved_week"),
    ...(date ? [t(hass, "last_active", { when: dayText(hass, date, now) })] : []),
  ];
  const entity = active ?? open ?? commits?.id ?? builds[0] ?? critical ?? pulls!;
  const isOfTracker = !active && !commits && builds.length === 0;
  const fallback = isUnavailable(hass.states[entity]) ? t(hass, "unavailable") : t(hass, "quiet");
  const values = [critical, open, solved?.id, pulls, ...builds, commits?.id, active, ...faults];
  return {
    entity,
    opens: values.flatMap((id) => id ?? []),
    name: nameOf(hass, project),
    text: pieces.length > 0 ? pieces.join(" · ") : fallback,
    icon: isOfTracker ? TICKET_ICON : "mdi:source-branch",
  };
}

/** What only the user put there says, in the words of Home Assistant. */
export const plainLine = (hass: HomeAssistant, id: string): FieldLine => ({
  entity: id,
  name: friendlyName(hass.states[id], id),
  text: stateText(hass, hass.states[id]),
  icon: "mdi:gauge",
});
