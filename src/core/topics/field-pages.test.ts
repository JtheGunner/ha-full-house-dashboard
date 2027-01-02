import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { many } from "../../../test/homes/parts";
import {
  account,
  guest,
  host,
  repository,
  speedTest,
  storage,
  storageServer,
  trackerProject,
} from "../../../test/homes/topic-pages";
import { topicHass } from "../../../test/topics";
import { withState } from "../../../test/mount";
import type { FullHouseConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import type { FieldTile } from "../discovery/field-topics";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { maySeeFieldTopic, nameOfFieldTopic } from "./field-pages";
import { fieldNeeds, fieldSummary, watchedOfField } from "./field-summary";
import { projectFigures, projectLine, sortedProjects, sourcesOf } from "./projects";
import { connectionFigures, serverLines, serviceLines, storageLines } from "./technology";

const CONFIG: FullHouseConfig = { type: "custom:full-house" };
const NOW = new Date("2026-03-12T17:00:00Z");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  vi.useRealTimers();
});

function tileOf(hass: HomeAssistant, index = 0): FieldTile {
  const tile = discoveryOf(hass, CONFIG, buildHome(hass, CONFIG)).layout.fieldTiles[index];
  if (!tile) throw new Error("no tile");
  return tile;
}
const needsOf = (entities: FixtureEntity[]): string[] => {
  const hass = topicHass(entities);
  return fieldNeeds(hass, tileOf(hass)).map(({ name, text }) => `${name}: ${text}`);
};
const summaryOf = (entities: FixtureEntity[]): string => {
  const hass = topicHass(entities);
  const { figure, line, isQuiet } = fieldSummary(hass, tileOf(hass), NOW);
  return `${figure} | ${line}${isQuiet ? " (quiet)" : ""}`;
};

const quietProjects = [
  ...repository("notes", { commits: 14, days: 0 }),
  ...repository("garden", { commits: 9, days: 1 }),
  ...trackerProject("recipes", { open: 6, solved: 2 }),
];
const quietMachines = [...host("main"), ...host("second", { memory: 41 }), ...speedTest()];

describe("what needs the user in the projects", () => {
  it("is nothing while all is well", () => {
    expect(needsOf(quietProjects)).toEqual([]);
    expect(summaryOf(quietProjects)).toBe("Quiet | Last: notes, today (quiet)");
  });

  it("is a failed build once for each project, critical tickets once, and all pull requests together", () => {
    const entities = [
      ...repository("station", {
        ci: "failure",
        run: "failure",
        changed: "2026-03-12T15:00:00Z",
        pulls: 1,
      }),
      ...repository("garden", { pulls: 2 }),
      ...repository("notes"),
      ...trackerProject("recipes", { open: 6, critical: 1 }),
    ];
    expect(needsOf(entities)).toEqual([
      "station: Build failed",
      "recipes: 1 critical ticket",
      "3 pull requests open: station, garden",
    ]);
    expect(summaryOf(entities)).toBe("3 need you | Build failed: station");
  });

  it("names the projects of pull requests on the tile", () => {
    expect(summaryOf([...quietProjects, ...repository("shop", { pulls: 2 })])).toBe(
      "1 needs you | 2 pull requests open: shop",
    );
  });

  it("is one line for an integration that says nothing any more, also with many projects", () => {
    const silent = many(45, (index) =>
      repository(`repo_${index}`, {
        ci: "unavailable",
        run: "unavailable",
        commits: "unavailable",
        pulls: "unavailable",
        issues: "unavailable",
        days: "unavailable",
      }),
    );
    expect(needsOf(silent)).toEqual(["mystery_code: Not reachable"]);
  });
});

describe("critical tickets that are told twice", () => {
  const withCritical = (count: string, isOn: boolean): string[] =>
    needsOf([
      ...quietProjects,
      ...trackerProject("tasks", { open: 6, critical: 2 }).map((entity) =>
        entity.key === "issues_critical_open"
          ? { ...entity, state: count }
          : entity.key === "has_critical_open"
            ? { ...entity, state: isOn ? "on" : "off" }
            : entity,
      ),
    ]);

  it("are one line, with their number where it is known", () => {
    expect(withCritical("2", true)).toEqual(["tasks: 2 critical tickets"]);
    expect(withCritical("0", false)).toEqual([]);
  });

  it.each(["unknown", "unavailable"])("are not lost while their number is %s", (count) => {
    expect(withCritical(count, true)).toEqual(["tasks has_critical_open: Fault"]);
    expect(withCritical(count, false)).toEqual([]);
  });

  it("are watched either way", () => {
    const hass = topicHass(quietProjects);
    const { needs } = watchedOfField(tileOf(hass));
    expect(needs).toContain("sensor.recipes_issues_critical_open");
    expect(needs).toContain("binary_sensor.recipes_has_critical_open");
  });
});

describe("the figures of the projects", () => {
  const figuresOf = (entities: FixtureEntity[]): string[] => {
    const hass = topicHass(entities);
    const { title, figures } = projectFigures(hass, tileOf(hass).development!);
    return [title, ...figures.map(({ value, label }) => `${value} ${label}`)];
  };

  it("say of which time they are, and do not count the account again", () => {
    expect(figuresOf([...quietProjects, ...account(900)])).toEqual([
      "title_month",
      "23 Commits",
      "6 Tickets open",
      "2 Tickets solved in 7 days",
    ]);
  });

  it("are not about a month where nobody counts one", () => {
    expect(figuresOf(many(3, (index) => trackerProject(`plan_${index}`, { open: 1 })))).toEqual([
      "title_glance",
      "3 Tickets open",
      "0 Tickets solved in 7 days",
    ]);
  });

  it("leave out what nobody knows instead of counting it as zero", () => {
    const silent = many(3, (index) =>
      repository(`repo_${index}`, { commits: "unknown", issues: "unavailable" }),
    );
    expect(figuresOf(silent)).toEqual(["title_glance"]);
  });
});

describe("the integrations of the projects", () => {
  const of = (platform: string, entities: FixtureEntity[]): FixtureEntity[] =>
    entities.map((entity) => ({ ...entity, platform }));
  const figuresBySource = (entities: FixtureEntity[]): Record<string, string[]> => {
    const hass = topicHass(entities);
    return Object.fromEntries(
      sourcesOf(tileOf(hass).development!).map((source) => [
        source.platform,
        projectFigures(hass, source).figures.map(({ value, label }) => `${value} ${label}`),
      ]),
    );
  };

  it("each count only what is theirs", () => {
    expect(figuresBySource(quietProjects)).toEqual({
      mystery_code: ["23 Commits", "0 Tickets open"],
      mystery_tracker: ["6 Tickets open", "2 Tickets solved in 7 days"],
    });
  });

  it("do not lose the commits that one of them only counts for an account", () => {
    const other = of("other_code", [
      ...account(900),
      ...repository("shop").filter(({ key }) => key !== "commits_this_month"),
    ]);
    expect(figuresBySource([...other, ...quietProjects])).toMatchObject({
      mystery_code: ["23 Commits", "0 Tickets open"],
      other_code: ["900 Commits", "0 Tickets open"],
    });
  });
});

describe("the projects that are listed", () => {
  const linesOf = (entities: FixtureEntity[]): { recent: string[]; others: number } => {
    const hass = topicHass(entities);
    const { recent, others } = sortedProjects(hass, tileOf(hass).development!, NOW);
    return {
      recent: recent.map((project) => {
        const { name, text } = projectLine(hass, project, NOW);
        return `${name}: ${text}`;
      }),
      others: others.length,
    };
  };

  it("are those somebody worked on last, then those with solved tickets", () => {
    expect(
      linesOf([
        ...repository("old", { days: 200 }),
        ...quietProjects,
        ...trackerProject("sleeping", { open: 3 }),
      ]),
    ).toEqual({
      recent: [
        "notes: 14 commits this month · active today",
        "garden: 9 commits this month · active yesterday",
        "recipes: 6 tickets open · 2 solved in 7 days",
      ],
      others: 2,
    });
  });

  it("are none where nothing is known", () => {
    const silent = many(3, (index) => repository(`repo_${index}`, { days: "unknown" }));
    expect(linesOf(silent)).toEqual({ recent: [], others: 3 });
  });

  it("are not those of an integration that says nothing at all, which needs the user", () => {
    const silent = many(45, (index) => repository(`repo_${index}`)).map((entity) => ({
      ...entity,
      state: "unavailable",
    }));
    expect(linesOf(silent)).toEqual({ recent: [], others: 0 });
    expect(linesOf([...silent, ...trackerProject("recipes", { open: 6 })])).toEqual({
      recent: [],
      others: 1,
    });
    // One that is silent among others keeps its line, which says so.
    const single = repository("gone").map((entity) => ({ ...entity, state: "unavailable" }));
    expect(linesOf([...quietProjects, ...single])).toMatchObject({ others: 1 });
  });
});

describe("what needs the user in the technology", () => {
  it("is nothing while all is well", () => {
    expect(needsOf([...quietMachines, ...storage("media", "main", 54)])).toEqual([]);
    expect(summaryOf([...quietMachines, ...storage("media", "main", 54)])).toBe(
      "Running | 2 servers · 1 storage (quiet)",
    );
  });

  it("is a fault, a server that does not answer and a storage from 90 % on, in this order", () => {
    const entities = [
      ...host("main"),
      ...host("second", { cpu: "unavailable", memory: "unavailable", disk: "unavailable" }).map(
        (entity) => ({ ...entity, changed: "2026-03-12T13:20:00Z" }),
      ),
      ...storage("archive", "main", 91, "0.7"),
      ...storage("media", "main", 89.4),
      ...storageServer({ critical: "on" }),
    ];
    expect(needsOf(entities)).toEqual([
      "vault system_alerts_critical: Fault",
      "second: Not reachable",
      "archive: 91 % full, 0.7 TB free",
    ]);
  });

  it("is a pool that is not healthy, and a service that is stopped is not", () => {
    expect(needsOf(storageServer({ healthy: "off" }))).toEqual([
      "vault tank healthy: Fault",
      "vault backup healthy: Fault",
    ]);
    expect(needsOf([...quietMachines, ...guest("mail", "main", { isRunning: false })])).toEqual([]);
  });

  it("is the full disk of a service as well, which has no line while it has space", () => {
    const entities = (used: number): FixtureEntity[] => [
      ...quietMachines,
      ...storage("media", "main", 54),
      ...guest("web", "main", { disk: used }),
    ];
    expect(needsOf(entities(93))).toEqual(["web: 93 % full"]);
    const hass = topicHass(entities(20));
    expect(storageLines(hass, tileOf(hass).technology!).map(({ name }) => name)).toEqual(["media"]);
  });

  it("is one line for an integration that does not answer, and none for each of its servers", () => {
    const silent = ["main", "second", "third"]
      .flatMap((name) => host(name))
      .map((entity) => ({ ...entity, state: "unavailable" }));
    expect(needsOf(silent)).toEqual(["mystery_virtual: Not reachable"]);
  });
});

describe("a server that is off", () => {
  const offline = host("main", { cpu: 0, memory: 0 }).map((entity) =>
    entity.key === "node_status" ? { ...entity, state: "offline" } : entity,
  );
  const stopped: FixtureEntity = {
    ...guest("main", "", { isRunning: false }).find(({ key }) => key === "status")!,
    via: undefined,
  };

  it("needs the user although it also says that it does not run", () => {
    const home = [...offline, stopped, ...guest("web", "main"), ...host("second")];
    expect(needsOf(home)).toEqual(["main: Not reachable"]);
  });

  it("is no fault of a guest that was stopped, until that runs again", () => {
    const home = topicHass([...quietMachines, ...guest("mail", "main", { isRunning: false })]);
    const needs = (hass: HomeAssistant) => fieldNeeds(hass, tileOf(hass));
    expect(needs(home)).toEqual([]);
    expect(needs(withState(home, "binary_sensor.mail_status", "on"))).toHaveLength(1);
    expect(watchedOfField(tileOf(home)).needs).toContain("binary_sensor.mail_status");
  });

  it("is not repeated below when its whole integration is silent", () => {
    const silent = [...host("main"), ...host("second")].map((entity) => ({
      ...entity,
      state: "unavailable",
    }));
    const hass = topicHass([...silent, ...speedTest()]);
    expect(needsOf([...silent, ...speedTest()])).toHaveLength(1);
    expect(serverLines(hass, tileOf(hass).technology!)).toEqual([]);
  });
});

describe("the lists of the technology", () => {
  const entities = [
    ...host("main"),
    ...guest("web", "main"),
    ...guest("mail", "main", { isRunning: false }),
    ...storage("archive", "main", 95),
    ...storage("media", "main", 54),
    ...speedTest({ hasKeys: true }),
  ];
  const hass = topicHass(entities);

  it("say the load of the servers, and count what runs on them", () => {
    const { technology } = tileOf(hass);
    expect(serverLines(hass, technology!)).toEqual([
      expect.objectContaining({ name: "main", text: "CPU 18 % · Memory 62 %", level: 62 }),
    ]);
    const { count, lines } = serviceLines(hass, technology!);
    expect(count).toBe(1);
    expect(lines.map(({ name }) => name)).toEqual(["web", "mail"]);
  });

  it("keep a server whose load is unknown, and do not call it a fault", () => {
    const unknown = topicHass([
      ...host("main", { cpu: "unknown", memory: "unknown" }),
      ...host("second"),
      ...speedTest(),
    ]);
    const { technology } = tileOf(unknown);
    expect(serverLines(unknown, technology!).map(({ name, level }) => [name, level])).toEqual([
      ["main", undefined],
      ["second", 62],
    ]);
    expect(serverLines(unknown, technology!)[0]!.text).toMatch(/^unknown$/i);
    expect(fieldNeeds(unknown, tileOf(unknown))).toEqual([]);
  });

  it("do not repeat the storage that is nearly full", () => {
    expect(storageLines(hass, tileOf(hass).technology!)).toEqual([
      expect.objectContaining({ name: "media", text: "54 % full, 3.7 TB free", level: 54 }),
    ]);
  });

  it("leave out how large a server is, which says nothing about its space", () => {
    const sized = [...host("main"), ...guest("web", "main"), ...guest("mail", "main")].filter(
      ({ key }) => key !== "disk_used_perc",
    );
    const size = { attributes: { device_class: "data_size", unit_of_measurement: "GB" } };
    const extra = ["web", "mail"].map((name) => ({
      ...sized.find(({ device }) => device === name)!,
      id: `sensor.${name}_disk_total`,
      key: "disk_total",
      state: "250",
      ...size,
    }));
    const home = topicHass([...sized, ...extra, ...storage("media", "main", 54), ...speedTest()]);
    expect(storageLines(home, tileOf(home).technology!).map(({ name }) => name)).toEqual(["media"]);
  });

  it("say only what is free where nobody knows how much there is", () => {
    const nas = topicHass(storageServer());
    expect(
      storageLines(nas, tileOf(nas).technology!).map(({ name, text, level }) => [
        name,
        text,
        level,
      ]),
    ).toEqual([
      ["tank free", "1.2 TB free", undefined],
      ["backup free", "0.8 TB free", undefined],
    ]);
  });

  it("have the speeds with their units, or with their own names", () => {
    const figuresOf = (home: HomeAssistant): string[] =>
      connectionFigures(home, tileOf(home).technology!.lines[0]!).map(
        ({ value, label }) => `${value} ${label}`,
      );
    expect(figuresOf(hass)).toEqual(["912 Mbit/s down", "486 Mbit/s up", "6 ms latency"]);
    const nameless = topicHass(quietMachines);
    expect(figuresOf(nameless)).toEqual([
      "912 Mbit/s · download",
      "486 Mbit/s · upload",
      "6 ms latency",
    ]);
    expect(figuresOf(withState(nameless, "sensor.speed_download", "unknown"))[0]).toBe(
      "– Mbit/s · download",
    );
  });

  it("do not take a jitter for the latency, and name both where no key tells them apart", () => {
    const figuresOf = (hasKeys: boolean): string[] => {
      const speeds = speedTest({ hasKeys });
      const ping = speeds.find(({ id }) => id.endsWith("_ping"))!;
      const jitter = {
        ...ping,
        id: "sensor.speed_jitter",
        name: "jitter",
        state: "2",
        ...(hasKeys && { key: "jitter" }),
      };
      // The one that comes first must not win.
      const home = topicHass([...host("main"), ...host("second"), jitter, ...speeds]);
      return connectionFigures(home, tileOf(home).technology!.lines[0]!).map(
        ({ value, label }) => `${value} ${label}`,
      );
    };
    expect(figuresOf(true)).toEqual(["912 Mbit/s down", "486 Mbit/s up", "6 ms latency"]);
    expect(figuresOf(false)).toEqual([
      "912 Mbit/s · download",
      "486 Mbit/s · upload",
      "2 ms · jitter",
      "6 ms · ping",
    ]);
  });
});

describe("a page for both", () => {
  it("counts what needs the user in either, and speaks of both while all is well", () => {
    const speed = speedTest().map((entity) => ({ ...entity, state: "unavailable" }));
    const failed = repository("notes", { ci: "failure", days: 3 });
    const fine = repository("garden", { days: 3 });
    expect(needsOf([...failed, ...fine, ...speed])).toEqual([
      "Speed test: Not reachable",
      "notes: Build failed",
    ]);
    expect(summaryOf([...failed, ...fine, ...speed])).toBe(
      "2 need you | Not reachable: Speed test",
    );
    expect(summaryOf([...repository("notes", { days: 9 }), ...fine, ...speedTest()])).toBe(
      "Running | Last: garden, 3 days ago (quiet)",
    );
  });
});

describe("the names", () => {
  it("are those of the user, also on a shared page", () => {
    const hass = topicHass([], {}, "de");
    const named = { ...CONFIG, topics: { names: { development: "Arbeit" } } };
    expect(nameOfFieldTopic(hass, CONFIG, "projects")).toBe("Projekte");
    expect(nameOfFieldTopic(hass, CONFIG, "projects_technology")).toBe("Projekte und Technik");
    expect(nameOfFieldTopic(hass, named, "projects")).toBe("Arbeit");
    expect(nameOfFieldTopic(hass, named, "projects_technology")).toBe("Arbeit und Technik");
  });
});

describe("who sees the pages", () => {
  it.each([
    [true, undefined, true],
    [false, undefined, false],
    [undefined, undefined, false],
    [false, true, true],
    [false, false, false],
  ])("administrator %j, for everybody %j: %j", (is_admin, show_to_everyone, expected) => {
    const hass = { ...topicHass([]), user: { is_admin } };
    expect(maySeeFieldTopic(hass, { ...CONFIG, topics: { show_to_everyone } }, "technology")).toBe(
      expected,
    );
  });
});

describe("the entities that are watched", () => {
  it("are only those that are shown, also in a large home", () => {
    const hass = topicHass([
      ...many(45, (index) => repository(`repo_${index}`)),
      ...many(44, (index) => trackerProject(`plan_${index}`)),
      ...storageServer(),
      ...quietMachines,
    ]);
    const [projects, technology] = [tileOf(hass), tileOf(hass, 1)].map(watchedOfField);
    // All that is read of them: only together do they say that an integration is silent.
    expect(projects!.needs.length).toBeLessThanOrEqual(45 * 6 + 44 * 4);
    expect(projects!.page).not.toContain("sensor.repo_1_stars");
    expect(technology!.page.filter((id) => id.includes("dataset"))).toEqual([]);
    expect(watchedOfField(tileOf(hass)).page).toEqual(projects!.page);
  });
});
