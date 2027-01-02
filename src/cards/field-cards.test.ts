import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../test/fixture";
import { contact, many } from "../../test/homes/parts";
import {
  device,
  guest,
  host,
  repository,
  speedTest,
  storage,
  trackerProject,
} from "../../test/homes/topic-pages";
import { find, findAll, mount, tapWhile, textOf, withState } from "../../test/mount";
import { adminOf } from "../../test/found";
import { limit } from "../../test/speed";
import { topicHass } from "../../test/topics";
import { guardTaps } from "../components/tap-guard";
import type { Page } from "../core/bar";
import type { FullHouseConfig, TopicsConfig } from "../core/config";
import { discoveryOf } from "../core/discovery/discovery";
import { fieldTileFor, type FieldTopic } from "../core/discovery/field-topics";
import { buildHome } from "../core/home-model";
import { watchedOfField } from "../core/topics/field-summary";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import type { FieldCard } from "./field-card";
import type { FieldPageCard } from "./field-page-card";
import type { HeaderCard } from "./header-card";
import type { HeadingCard } from "./heading-card";
import type { NavigationCard } from "./navigation-card";

const PAGES_OF_DEVELOPER: Page[] = [
  { title: "Home", path: "home" },
  { title: "Projects", path: "topic-projects" },
];
const NOW = new Date("2026-03-12T17:00:00Z");
const PROJECTS = [
  ...repository("garden", { commits: 9, days: 1 }),
  ...repository("notes", { commits: 14, days: 0 }),
  ...trackerProject("recipes", { open: 6, solved: 2 }),
];
const MACHINES = [
  ...host("main"),
  ...guest("media", "main"),
  ...storage("pool", "main", 40),
  ...speedTest(),
];

const service = (name: string, key: string, unit: string, device_class?: string) =>
  device(name, `mystery_${name}`, [[key, 12, { unit_of_measurement: unit, device_class }]], {
    service: true,
  });
const PRICES = service("prices", "current_price", "€/kWh");
const NOTES = [
  ...PRICES,
  ...service("air", "pm25", "µg/m³", "pm25"),
  ...device(
    "storms",
    "mystery_storms",
    [["storm", "off", { device_class: "safety" }, "binary_sensor"]],
    {
      service: true,
    },
  ),
];
const GOOD_TO_KNOW = { topic: "good_to_know" };

const at = (entities: FixtureEntity[], isAdmin = true, language = "en"): HomeAssistant => ({
  ...topicHass(entities, {}, language),
  user: { is_admin: isAdmin },
});
const dashboardOf = (topics?: TopicsConfig): FullHouseConfig => ({
  type: "custom:full-house",
  ...(topics && { topics }),
});
type Props = { hass: HomeAssistant; topic?: string; topics?: TopicsConfig };
const show = async <T extends HTMLElement>(
  tag: string,
  { hass, topic = "projects", topics }: Props,
): Promise<T> =>
  (await mount(tag, {
    hass,
    config: { type: "", topic, dashboard: dashboardOf(topics) },
  })) as unknown as T;
const tile = (props: Props): Promise<FieldCard> => show("fh-field-card", props);
const page = (props: Props): Promise<FieldPageCard> => show("fh-field-page-card", props);
const says = (element: Element): string[] =>
  [".name", ".figure", ".label"].map((part) => textOf(find(element, part)));
/** Headings, figures and lines in their order. */
const content = (element: Element): string[] =>
  findAll(element, "h2, h3, .caption, .line, .empty, dl > div").map((item) =>
    item.localName.startsWith("h")
      ? `${"#".repeat(Number(item.localName[1]))} ${textOf(item)}`
      : [...item.querySelectorAll(".name, .label, dt, dd")].map(textOf).join(": ") || textOf(item),
  );
const press = async (element: FieldPageCard, name: string): Promise<void> => {
  findAll(element, "button.line")
    .find((line) => textOf(line).startsWith(name))!
    .click();
  await element.updateComplete;
};
const update = async (element: FieldPageCard | FieldCard, hass: HomeAssistant): Promise<void> => {
  element.hass = hass;
  await element.updateComplete;
};

beforeEach(() => void vi.useFakeTimers({ now: NOW, toFake: ["Date"] }));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  forgetDashboards();
});

describe("fh-field-card", () => {
  it("needs a topic", () => {
    const element = document.createElement("fh-field-card") as FieldCard;
    for (const topic of [undefined, "household", "constructor"])
      expect(() => element.setConfig({ type: "", topic } as never)).toThrow("topic is required");
  });

  it("steps back while all is well, and opens its page", async () => {
    const element = await tile({ hass: at(PROJECTS) });
    expect(says(element)).toEqual(["Projects", "Quiet", "Last: notes, today"]);
    expect(findAll(element, ".quiet")).toHaveLength(1);
    window.history.replaceState(null, "", "/full-house/home");
    find(element, "button").click();
    expect(window.location.pathname).toBe("/full-house/topic-projects");
  });

  it("counts what needs the user, and follows it", async () => {
    const hass = at(PROJECTS);
    const element = await tile({ hass });
    await update(element, withState(hass, "sensor.notes_ci_state", "failure"));
    expect(says(element)).toEqual(["Projects", "1 needs you", "Build failed: notes"]);
    expect(findAll(element, ".quiet")).toHaveLength(0);
  });

  it("has the name of the user", async () => {
    const names = { development: "Work" };
    expect(says(await tile({ hass: at(PROJECTS), topics: { names } }))[0]).toBe("Work");
  });

  it("is only for administrators, unless the user shows it to everybody", async () => {
    const hass = at(PROJECTS, false);
    const element = await tile({ hass });
    expect([element.hidden, findAll(element, "button").length]).toEqual([true, 0]);
    await update(element, { ...hass, user: { is_admin: true } });
    expect(element.hidden).toBe(false);
    expect((await tile({ hass, topics: { show_to_everyone: true } })).hidden).toBe(false);
  });

  it("shows what is good to know to everybody, and opens the only note where there is no page", async () => {
    const element = await tile({ hass: at(PRICES, false), ...GOOD_TO_KNOW });
    expect(says(element)).toEqual(["Good to know", "12 €/kWh", "prices"]);
    Object.assign(element, { hasPage: () => false });
    element.requestUpdate();
    await element.updateComplete;
    find(element, "button").click();
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    expect(textOf(find(popup, "header"))).toContain("Good to know");
  });

  it("disappears when its topic is hidden or has nothing left", async () => {
    expect((await tile({ hass: at(PROJECTS), topics: { hide: ["development"] } })).hidden).toBe(
      true,
    );
    // With less than a new tile needs, it stays.
    expect((await tile({ hass: at(repository("one")) })).hidden).toBe(false);
    expect((await tile({ hass: at(speedTest()) })).hidden).toBe(true);
  });

  it("waits for the saved settings on a dashboard that is edited by hand", async () => {
    const callWS = (async () => ({
      full_house: dashboardOf({ show_to_everyone: true }),
      views: [],
    })) as HomeAssistant["callWS"];
    window.history.replaceState(null, "", "/my-home/home");
    const element = await tile({ hass: { ...at(PROJECTS, false), callWS } });
    expect(element.hidden).toBe(true);
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    expect(element.hidden).toBe(false);
  });
});

describe("what is good to know on a dashboard that is edited by hand", () => {
  const METER = device("meter", "mystery_meter", [
    ["grid_power", 400, { device_class: "power", unit_of_measurement: "W" }],
  ]);
  const shown = async (...others: object[]): Promise<string[]> => {
    window.history.replaceState(null, "", "/my-home/home");
    forgetDashboards();
    const cards = [{ type: "custom:fh-field-page-card", ...GOOD_TO_KNOW }, ...others];
    const callWS = (async () => ({
      full_house: dashboardOf(),
      views: [{ path: "home", cards }],
    })) as HomeAssistant["callWS"];
    const hass = { ...at([...NOTES, ...METER], false), callWS };
    const element = await page({ hass, ...GOOD_TO_KNOW });
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    return content(element);
  };

  it("keeps energy where nothing else shows it", async () => {
    expect(await shown()).toEqual(
      expect.arrayContaining(["## Energy", "prices: 12 €/kWh", "meter: 400 W"]),
    );
  });

  it.each([
    ["the tile", { type: "custom:fh-field-card", topic: "energy" }],
    ["the page", { type: "custom:fh-energy-page-card" }],
  ])("leaves energy to %s of its own", async (_, card) => {
    const lines = await shown(card);
    expect(lines).not.toContain("## Energy");
    expect(lines).toContain("## Environment");
  });
});

describe("fh-field-page-card", () => {
  it("lists what is good to know by field, and above it what warns now", async () => {
    const hass = at(NOTES, false);
    const element = await page({ hass, ...GOOD_TO_KNOW });
    expect(content(element)).toEqual([
      "## Needs you",
      "Nothing needs you",
      "## Energy",
      "prices: 12 €/kWh",
      "## Environment",
      "air: 12 µg/m³",
      expect.stringMatching(/^storms: /),
    ]);
    await update(element, withState(hass, "binary_sensor.storms_storm", "on"));
    expect(findAll(element, ".warning").map(textOf)).toHaveLength(1);
    expect(content(element).slice(0, 2)).toEqual([
      "## Needs you",
      expect.stringMatching(/^storms: /),
    ]);
    expect(content(element)).toHaveLength(6);
  });

  it("keeps a warning legible on own colours", async () => {
    const entities = [
      ...host("main"),
      ...storage("pool", "main", 94),
      ...storage("media", "main", 40),
    ];
    const own = { type: "custom:full-house", style: "lamplight" };
    const textOfWarning = async (dashboard: object): Promise<string> => {
      const config = { type: "", topic: "technology", dashboard };
      const element = await mount("fh-field-page-card", { hass: at(entities), config });
      expect(findAll(element, ".line.warning")).toHaveLength(1);
      return find(element, ".page").style.getPropertyValue("--fh-warning-text");
    };
    const builtIn = await textOfWarning(own);
    const onOwn = await textOfWarning({
      ...own,
      backgrounds: { lamplight: { colors: ["#999999"] } },
    });
    expect(onOwn).toMatch(/^#/);
    expect(onOwn).not.toBe(builtIn);
  });

  it("shows first what needs the user, then each integration with its own figures and projects", async () => {
    const hass = at([
      ...PROJECTS,
      ...repository("station", { ci: "failure", days: 3, changed: "2026-03-12T15:00:00Z" }),
    ]);
    expect(content(await page({ hass }))).toEqual([
      "## Needs you",
      "station: Build failed",
      "## mystery_code",
      "This month",
      "Commits: 23",
      "Tickets open: 0",
      "Recently active",
      expect.stringMatching(/^notes: /),
      expect.stringMatching(/^garden: /),
      expect.stringMatching(/^station: /),
      "## mystery_tracker",
      "At a glance",
      "Tickets open: 6",
      "Tickets solved in 7 days: 2",
      "Recently active",
      expect.stringMatching(/^recipes: /),
    ]);
  });

  it("has no section for the only integration", async () => {
    const hass = at(many(3, (index) => repository(`repo_${index}`, { days: index })));
    expect(content(await page({ hass })).filter((line) => !line.startsWith("repo_"))).toEqual([
      "## Needs you",
      "Nothing needs you",
      "## This month",
      "Commits: 0",
      "Tickets open: 0",
      "## Recently active",
    ]);
  });

  it("calls an integration by the name that Home Assistant has for it", async () => {
    const hass = {
      ...at(PROJECTS),
      localize: (key: string) => (key === "component.mystery_code.title" ? "Mystery Code" : ""),
    };
    expect(content(await page({ hass }))).toContain("## Mystery Code");
  });

  it("keeps the lists short from three integrations on, and opens each alone", async () => {
    const projectsOf = (platform: string): FixtureEntity[] =>
      many(5, (index) => repository(`${platform}_${index}`, { days: index })).map((entity) => ({
        ...entity,
        platform,
      }));
    const element = await page({ hass: at(["one", "two", "three"].flatMap(projectsOf)) });
    const shown = (): number[] =>
      ["one", "two", "three"].map(
        (platform) => content(element).filter((line) => line.startsWith(`${platform}_`)).length,
      );
    expect(shown()).toEqual([2, 2, 2]);
    await press(element, "3 more");
    expect(shown().sort()).toEqual([2, 2, 5]);
  });

  it("has no empty section for an integration that says nothing", async () => {
    const silent = trackerProject("recipes").map((entity) => ({ ...entity, state: "unavailable" }));
    const lines = content(await page({ hass: at([...PROJECTS.slice(0, 20), ...silent]) }));
    expect(lines.filter((line) => line.startsWith("## "))).toEqual([
      "## Needs you",
      "## mystery_code",
    ]);
  });

  it("says in one quiet line that nothing needs the user", async () => {
    const element = await page({ hass: at(PROJECTS) });
    expect(content(element).slice(0, 2)).toEqual(["## Needs you", "Nothing needs you"]);
    expect(findAll(element, ".warning")).toHaveLength(0);
  });

  it("never lists all projects by itself, but opens the rest", async () => {
    const hass = at(many(12, (index) => repository(`repo_${index}`, { days: index })));
    const element = await page({ hass });
    const projects = (): string[] => content(element).filter((line) => line.startsWith("repo_"));
    expect(projects()).toHaveLength(4);
    const opener = findAll(element, "[aria-expanded]");
    expect(opener.map(textOf)).toEqual(["8 more projects"]);
    await press(element, "8 more");
    expect(projects()).toHaveLength(12);
    expect(find(element, "[aria-expanded]").getAttribute("aria-expanded")).toBe("true");
    await press(element, "8 more");
    expect(projects()).toHaveLength(4);
  });

  it("says once that a whole integration is silent, and lists none of its projects", async () => {
    const silent = many(45, (index) => repository(`repo_${index}`)).map((entity) => ({
      ...entity,
      state: "unavailable",
    }));
    expect(content(await page({ hass: at(silent) }))).toEqual([
      "## Needs you",
      expect.stringMatching(/Not reachable$/),
    ]);
  });

  it("does not call an integration silent of which only the builds are missing", async () => {
    const partly = many(3, (index) => repository(`repo_${index}`, { commits: 4, days: 0 })).map(
      (entity) =>
        /ci_state|actions_/.test(entity.id) ? { ...entity, state: "unavailable" } : entity,
    );
    const lines = content(await page({ hass: at(partly) }));
    expect(lines[1]).toBe("Nothing needs you");
    expect(lines.filter((line) => line.includes("repo_"))).toHaveLength(3);
  });

  it("does not call servers silent of which only the memory answers", async () => {
    const partly = ["main", "second", "third"]
      .flatMap((name) => host(name))
      .map((entity) => (/cpu|disk/.test(entity.id) ? { ...entity, state: "unavailable" } : entity));
    const lines = content(await page({ hass: at(partly), topic: "technology" }));
    expect(lines[1]).toBe("Nothing needs you");
    expect(lines).toContain("main: Memory 62 %");
  });

  it("keeps the place of a line that is done while the page is open", async () => {
    const hass = at([...PROJECTS, ...repository("station", { ci: "failure" })]);
    const element = await page({ hass });
    await update(element, withState(hass, "sensor.station_ci_state", "success"));
    expect(content(element).slice(0, 2)).toEqual(["## Needs you", "station: Done"]);
    const parent = element.parentElement!;
    element.remove();
    parent.append(element);
    await element.updateComplete;
    expect(content(element)[1]).toBe("Nothing needs you");
  });

  describe("while the page is open and a failed build starts again", () => {
    const station = (ci: string, run: string) =>
      at([...PROJECTS, ...repository("station", { ci, run })]);
    const linesOf = (element: Element): string[] =>
      content(element).slice(
        1,
        content(element).findIndex((line) => line === "## mystery_code"),
      );

    it("has one line for the project, which fails as long as one of its results does", async () => {
      const element = await page({ hass: station("failure", "failure") });
      await update(element, station("pending", "failure"));
      expect(linesOf(element)).toEqual(["station: Build failed"]);
    });

    it("says that it is running, and only then that it is done", async () => {
      const element = await page({ hass: station("failure", "success") });
      await update(element, station("pending", "success"));
      expect(linesOf(element)).toEqual(["station: Build running"]);
      await update(element, station("success", "success"));
      expect(linesOf(element)).toEqual(["station: Done"]);
      await update(element, station("failure", "failure"));
      expect(linesOf(element)).toEqual(["station: Build failed"]);
    });
  });

  it("has one line for critical tickets, also when only the count falls silent", async () => {
    const hass = at([...PROJECTS, ...trackerProject("plans", { open: 3, critical: 2 })]);
    const element = await page({ hass });
    expect(content(element)[1]).toBe("plans: 2 critical tickets");
    await update(element, withState(hass, "sensor.plans_issues_critical_open", "unknown"));
    const lines = content(element);
    expect(lines[1]).toMatch(/: Fault$/);
    expect(lines[2]).toMatch(/^## /);
  });

  it("does not call a storage done of which nobody can say how full it is", async () => {
    const full = [...MACHINES, ...storage("archive", "main", 94)];
    const hass = at(full);
    const element = await page({ hass, topic: "technology" });
    await update(element, withState(hass, "sensor.archive_disk_used_perc", "unknown"));
    expect(content(element)[1]).toBe("archive: Not reachable");
  });

  it("calls a server and an integration done as soon as one of their values is back", async () => {
    const names = ["main", "second", "third"];
    const homeWith = (silent: RegExp) =>
      at(
        names
          .flatMap((name) => host(name))
          .map((entity) => (silent.test(entity.id) ? { ...entity, state: "unavailable" } : entity)),
      );
    const element = await page({ hass: homeWith(/main_(cpu|mem)/), topic: "technology" });
    expect(content(element)[1]).toBe("main: Not reachable");
    await update(element, homeWith(/main_cpu/));
    expect(content(element)[1]).toBe("main: Done");

    const all = await page({ hass: homeWith(/./), topic: "technology" });
    expect(content(all)[1]).toMatch(/Not reachable$/);
    await update(all, homeWith(/main_cpu/));
    expect(content(all)[1]).toMatch(/Done$/);
  });

  it("does not call done what only fell silent while the page is open", async () => {
    const failing = repository("station", { ci: "failure", pulls: 2 });
    const entities = [...PROJECTS, ...failing];
    const element = await page({ hass: at(entities) });
    const silent = entities.map((entity) =>
      entity.device === "station" ? { ...entity, state: "unavailable" } : entity,
    );
    await update(element, at(silent));
    expect(content(element).slice(1, 3)).toEqual([
      "station: Not reachable",
      "2 pull requests open: Not reachable",
    ]);
    await update(element, at([...PROJECTS, ...repository("station")]));
    expect(content(element).slice(1, 3)).toEqual(["station: Done", "2 pull requests open: Done"]);
  });

  it("does not call a full storage done that no longer answers", async () => {
    const element = await page({
      hass: at([...MACHINES, ...storage("archive", "main", 94)]),
      topic: "technology",
    });
    await update(
      element,
      at([...MACHINES, ...storage("archive", "main", "unavailable", "unavailable")]),
    );
    expect(content(element)[1]).toBe("archive: Not reachable");
    expect(findAll(element, ".warning")).toHaveLength(1);
  });

  it("has servers, storage and the connection of the home", async () => {
    const element = await page({ hass: at(MACHINES), topic: "technology" });
    const lines = content(element);
    expect(lines.filter((line) => line.startsWith("#"))).toEqual([
      "## Needs you",
      "## Servers",
      "## Storage",
      "## Internet",
    ]);
    expect(lines).toContain("main: CPU 18 % · Memory 62 %");
    expect(lines.filter((line) => line.startsWith("1 service"))).toHaveLength(1);
    expect(lines.slice(-3)).toEqual([
      "Mbit/s · download: 912",
      "Mbit/s · upload: 486",
      "ms latency: 6",
    ]);
  });

  it("calls the list of all projects as the user calls them", async () => {
    const old = [1, 2, 3].flatMap((index) => repository(`old_${index}`, { days: 90 }));
    const titles = async (topics?: TopicsConfig): Promise<string[]> =>
      content(await page({ hass: at(old), topics })).filter((line) => line.startsWith("#"));
    expect(await titles()).toContain("## Projects");
    expect(await titles({ names: { development: "Work" } })).toContain("## Work");
    expect(await titles({ names: { development: "Work" } })).not.toContain("## Projects");
  });

  it("is red only where a storage is nearly full", async () => {
    const hass = at([...MACHINES, ...storage("archive", "main", 94)]);
    const element = await page({ hass, topic: "technology" });
    expect(findAll(element, ".warning").map((line) => textOf(line).split(" ")[0])).toEqual([
      "archive",
    ]);
  });

  it("holds both topics where they share a page, each under a heading", async () => {
    const hass = at([...repository("a"), ...repository("b"), ...speedTest()]);
    const element = await page({
      hass,
      topic: "projects_technology",
      topics: { names: { development: "Work" } },
    });
    expect(content(element).filter((line) => line.startsWith("## "))).toEqual([
      "## Technology",
      "## Work",
    ]);
    expect(content(element).filter((line) => line.startsWith("### Needs"))).toHaveLength(2);
  });

  it("says in the usual words that it has nothing where a topic has a card of its own", async () => {
    const element = await page({
      hass: at([...PROJECTS, ...PRICES]),
      topic: "energy",
      topics: { fields: { energy: "show" } },
    });
    expect(content(element)).toEqual(["Nothing so far"]);
  });

  it("tells others that it is for administrators, and nothing else", async () => {
    const hass = at(PROJECTS, false);
    const element = await page({ hass });
    expect(textOf(find(element, ".note"))).toMatch(/^This page is for administrators/);
    expect(content(element)).toEqual([]);
    expect(content(await page({ hass, topics: { show_to_everyone: true } }))).not.toEqual([]);
  });

  describe("a tap", () => {
    const popup = async (): Promise<FullHousePopup> => {
      const element = document.querySelector<FullHousePopup>("fh-popup")!;
      await element.updateComplete;
      return element;
    };
    const readings = async (): Promise<string[]> => {
      const list = find(await popup(), "fh-reading-list");
      await (list as FullHousePopup).updateComplete;
      return findAll(list, ".line .name").map(textOf);
    };
    const details = vi.fn();
    beforeEach(() => {
      details.mockClear();
      document.addEventListener("hass-more-info", details);
    });
    afterEach(() => {
      expect(details).not.toHaveBeenCalled();
      document.removeEventListener("hass-more-info", details);
    });

    it("opens the values of a server in our popup, without what could stop it", async () => {
      await press(await page({ hass: at(MACHINES), topic: "technology" }), "main");
      expect(textOf(find(await popup(), "h2"))).toBe("main");
      const names = await readings();
      expect(names.slice(0, 2)).toEqual(["main cpu_used", "main memory_used_perc"]);
      expect(names.join()).not.toMatch(/reboot|stop/);
    });

    it("opens the values of a project, the most important first", async () => {
      await press(await page({ hass: at(PROJECTS) }), "recipes");
      expect((await readings()).slice(0, 3)).toEqual([
        "recipes issues_critical_open",
        "recipes issues_open",
        "recipes issues_resolved_7d",
      ]);
    });

    it("leads from open pull requests to every project that has some", async () => {
      const hass = at([
        ...repository("a", { pulls: 2 }),
        ...repository("b", { pulls: 1 }),
        ...PROJECTS,
      ]);
      await press(await page({ hass }), "3 pull requests");
      expect(await readings()).toEqual(["a", "b"]);
    });

    it("names the one project that has some, and opens it", async () => {
      const hass = at([...repository("a", { pulls: 2 }), ...PROJECTS]);
      await press(await page({ hass }), "2 pull requests");
      expect((await popup()).stack).toEqual([
        { entityId: "sensor.a_open_pull_requests", isReadOnly: true },
      ]);
    });

    it("lists what a router says, without its switches", async () => {
      const router = device("gate", "mystery_gate", [
        ["guest_wifi", "off", {}, "switch"],
        ["wan_status", "on", { device_class: "connectivity" }, "binary_sensor"],
      ]);
      const hass = at([...MACHINES, ...router]);
      const element = await page({ hass, topic: "technology" });
      expect(content(element)).toContain("## Network and services");
      await press(element, "gate");
      expect((await popup()).stack).toMatchObject([
        { title: "gate", readings: ["binary_sensor.gate_wan_status", "switch.gate_guest_wifi"] },
      ]);
    });

    it("leads to each of them also without devices, and not to the one that has a switch", async () => {
      const projects = [
        ...repository("a", { pulls: 2 }),
        ...device("b", "mystery_code", [
          ["open_pull_requests", 1],
          ["ci_state", "success"],
          ["watched", "on", {}, "switch"],
        ]),
        ...PROJECTS,
      ];
      const list = async (entities: FixtureEntity[]): Promise<string[]> => {
        await press(await page({ hass: at(entities) }), "3 pull requests");
        const names = await readings();
        expect(findAll(await popup(), ".foot")).toHaveLength(0);
        document.querySelector("fh-popup")!.remove();
        return names;
      };
      expect(await list(projects)).toEqual(["a", "b"]);
      const alone = projects.map(({ device: name, ...entity }) =>
        ["a", "b"].includes(name!) ? entity : { ...entity, device: name },
      );
      expect(await list(alone)).toEqual(["a open_pull_requests", "b open_pull_requests"]);
    });

    it("opens the popup of a single value, which only shows", async () => {
      await press(await page({ hass: at(MACHINES), topic: "technology" }), "pool");
      expect((await popup()).stack).toEqual([
        { entityId: "sensor.pool_disk_used_perc", isReadOnly: true },
      ]);
    });

    it("never opens a line that was added while the finger was down", async () => {
      guardTaps();
      const before = at([...PROJECTS, ...repository("station", { pulls: 1 })]);
      const element = await page({ hass: before });
      const lines = (): HTMLElement[] => findAll(element, "button.line");
      for (const [index, line] of lines().entries()) {
        await update(element, before);
        const name = textOf(line);
        const change = (): Promise<void> =>
          update(element, withState(before, "sensor.garden_ci_state", "failure"));
        await tapWhile(line, change, () => lines()[index]!);
        const opened = document.querySelector<FullHousePopup>("fh-popup");
        // It opens what the finger came down on, or nothing where another line is there now.
        const isSame = textOf(lines()[index]!) === name;
        expect(opened?.stack.length ?? 0).toBe(isSame ? 1 : 0);
        opened?.remove();
      }
      // Lines below the new one have moved.
      expect(textOf(lines()[1]!)).toContain("garden");
    });

    it("does nothing on the line of a whole integration", async () => {
      const gone = many(4, (index) =>
        repository(`repo_${index}`).map((entity) => ({ ...entity, state: "unavailable" })),
      );
      const element = await page({ hass: at([...PROJECTS.slice(20), ...gone]) });
      expect(content(element)[1]).toContain("mystery_code");
      expect(findAll(element, "div.line")).toHaveLength(1);
    });
  });

  it("offers no switch and no button of a server", async () => {
    const element = await page({ hass: at(MACHINES), topic: "technology" });
    await press(element, "1 service");
    expect(findAll(element, "ha-switch, [role=switch], input")).toEqual([]);
    expect(content(element).join()).not.toMatch(/reboot|stop/);
  });

  it("draws again only when something it shows changes", async () => {
    const hass = at(PROJECTS);
    const element = await page({ hass });
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    await update(element, withState(hass, "sensor.notes_stars", "8"));
    expect(render).not.toHaveBeenCalled();
    await update(element, withState(hass, "sensor.notes_commits_this_month", "15"));
    expect(render).toHaveBeenCalledOnce();
  });
});

describe("the other cards", () => {
  const HOME: Page = { title: "Home", path: "home" };
  const PAGES: Page[] = [
    HOME,
    { title: "Projects", path: "topic-projects" },
    { title: "Technology", path: "topic-technology" },
  ];
  const failed = [...PROJECTS, ...repository("station", { ci: "failure", pulls: 2 })];
  const bar = (hass: HomeAssistant, topics?: TopicsConfig): Promise<NavigationCard> =>
    mount("fh-navigation-card", {
      hass,
      config: { type: "", pages: PAGES, current: "home", dashboard: dashboardOf(topics) },
    });
  const pagesOf = (element: Element): string[] => findAll(element, ".page").map(textOf);

  it("have both pages in the bar, with the number on the tile", async () => {
    const hass = at([...failed, ...MACHINES]);
    expect(pagesOf(await bar(hass))).toEqual(["Home", "Projects 2", "Technology"]);
    expect(says(await tile({ hass }))[1]).toBe("2 need you");
  });

  it("have no entry for others, and the name of the user for all", async () => {
    const guest = at([...failed, ...MACHINES], false);
    expect(pagesOf(await bar(guest))).toEqual([]);
    const topics = { show_to_everyone: true, names: { technology: "Machines" } };
    expect(pagesOf(await bar(guest, topics))).toEqual(["Home", "Projects 2", "Machines"]);
    expect(pagesOf(await bar(at(failed), { hide: ["technology"] }))).toEqual([
      "Home",
      "Projects 2",
    ]);
  });

  it("hide a heading that has no other tile below it", async () => {
    const heading = (
      hass: HomeAssistant,
      forFields: boolean | FieldTopic[],
    ): Promise<HeadingCard> =>
      mount("fh-heading-card", {
        hass,
        config: {
          type: "",
          heading: "Topics",
          for_field_topics: forFields,
          dashboard: dashboardOf(),
        },
      });
    expect((await heading(at(PROJECTS), true)).hidden).toBe(false);
    expect((await heading(at(PROJECTS, false), true)).hidden).toBe(true);
    expect((await heading(at(PROJECTS, false), false)).hidden).toBe(false);
    expect((await heading(at(PROJECTS), ["projects"])).hidden).toBe(false);
    // The tile hides once nothing is there for it any more.
    expect((await heading(at(PROJECTS), ["technology"])).hidden).toBe(true);
    expect((await heading(at([]), true)).hidden).toBe(true);
  });

  it("hide a heading whose tiles were all hidden or have nothing any more", async () => {
    const isHidden = async (
      hass: HomeAssistant,
      for_topics?: string[],
      topics?: TopicsConfig,
    ): Promise<boolean> => {
      const config = { type: "", heading: "Topics", for_topics, dashboard: dashboardOf(topics) };
      return (await mount<HeadingCard>("fh-heading-card", { hass, config })).hidden === true;
    };
    expect(await isHidden(at(PROJECTS), ["projects"])).toBe(false);
    expect(await isHidden(at(PROJECTS, false), ["projects"])).toBe(true);
    expect(await isHidden(at(PROJECTS, false))).toBe(false);
    // The user hid the topic after the dashboard was saved, or has no such devices any more.
    expect(await isHidden(at(PROJECTS), ["projects"], { hide: ["development"] })).toBe(true);
    expect(await isHidden(at(MACHINES), ["projects"])).toBe(true);
    const all = ["household", "security", "projects"];
    expect(await isHidden(at(MACHINES), all)).toBe(true);
    expect(await isHidden(at(PROJECTS), all)).toBe(false);
    expect(await isHidden(at([...MACHINES, ...contact("door")]), all)).toBe(false);
    expect(await isHidden(at([...MACHINES, ...contact("door")]), all, { hide: ["security"] })).toBe(
      true,
    );
  });

  it("have a place for energy, for everybody and under the name of the user", async () => {
    const meter = device("meter", "mystery_meter", [
      ["grid_power", 400, { device_class: "power", unit_of_measurement: "W" }],
    ]);
    const hass = at([...meter, ...PRICES], false);
    const topics = { names: { energy: "Power" } };
    const element = await tile({ hass, topic: "energy", topics });
    expect([element.hidden, textOf(find(element, ".name"))]).toEqual([false, "Power"]);
    expect(textOf(find(element, ".figure"))).toBe("400 W");
    expect(textOf(find(element, ".label"))).toBe("From the grid");
    element.hass = withState(hass, "sensor.meter_grid_power", "500");
    await element.updateComplete;
    expect(textOf(find(element, ".figure"))).toBe("500 W");
    expect(find(await show("fh-energy-page-card", { hass }), ".page")).toBeTruthy();
    expect((await tile({ hass, ...GOOD_TO_KNOW })).hidden).toBe(true);
    const dashboard = dashboardOf();
    markGenerated(dashboard);
    const heading = { type: "", heading: "Topics", for_topics: ["energy"], dashboard };
    expect((await mount("fh-heading-card", { hass, config: heading })).hidden).toBe(false);
    const header = await mount("fh-header-card", { hass, config: { type: "", dashboard } });
    expect(find(header, "ha-icon")).toBeTruthy();
  });

  it("do not build what they watch anew with every state, also without a tile of their own", () => {
    const hass = at([...PROJECTS, ...MACHINES]);
    const config = dashboardOf();
    const discovery = discoveryOf(hass, config, buildHome(hass, config));
    expect(discovery.layout.fieldTiles.map(({ topic }) => topic)).not.toContain(
      "projects_technology",
    );
    const watched = () => watchedOfField(fieldTileFor(discovery, "projects_technology")!);
    expect(watched()).toBe(watched());
  });

  it("do not say that all is good above a tile that needs the user", async () => {
    const dashboard = dashboardOf();
    markGenerated(dashboard);
    const chips = async (hass: HomeAssistant): Promise<string[]> => {
      const config = { type: "", dashboard };
      const header = await mount<HeaderCard>("fh-header-card", { hass, config });
      return findAll(header, ".chip:not(.reserved)").map(textOf);
    };
    expect(await chips(at(PROJECTS))).toContain("All good");
    expect(await chips(at(failed))).not.toContain("All good");
    // Who does not see the tile is not told of it either.
    expect(await chips(at(failed, false))).toContain("All good");
  });

  it("name only what has a tile on a dashboard that is edited by hand", async () => {
    window.history.replaceState(null, "", "/my-home/home");
    const chips = async (cards: object[]): Promise<string[]> => {
      forgetDashboards();
      const callWS = (async () => ({
        full_house: dashboardOf(),
        views: [{ path: "home", sections: [{ cards }] }],
      })) as HomeAssistant["callWS"];
      const header = await mount<HeaderCard>("fh-header-card", {
        hass: { ...at(failed), callWS },
        config: { type: "", dashboard: dashboardOf() },
      });
      await new Promise((resolve) => setTimeout(resolve));
      await header.updateComplete;
      return findAll(header, ".chip:not(.reserved)").map(textOf);
    };
    const own = { type: "custom:fh-field-card", topic: "projects" };
    expect(await chips([own])).not.toContain("All good");
    expect(await chips([])).toContain("All good");
  });
});

describe("a developer with 45 repositories, 44 projects and 2000 entities", () => {
  const entities = [
    ...many(45, (index) => [
      ...repository(`repo_${index}`, { days: index, pulls: index % 9 === 0 ? 1 : 0 }),
      ...many(20, (value) => ({
        id: `sensor.repo_${index}_extra_${value}`,
        device: `repo_${index}`,
        platform: "mystery_code",
        service: true,
      })),
    ]),
    ...many(44, (index) => [
      ...trackerProject(`plan_${index}`, { open: index, solved: index % 3 }),
      ...many(10, (value) => ({
        id: `sensor.plan_${index}_extra_${value}`,
        device: `plan_${index}`,
        platform: "mystery_tracker",
        service: true,
      })),
    ]),
  ];

  it("gets a short page", async () => {
    const element = await page({ hass: at(entities) });
    expect(Object.keys(at(entities).states).length).toBeGreaterThan(2000);
    // What needs the user, and a list of five for each of the two integrations.
    expect(findAll(element, ".line").length).toBeLessThanOrEqual(11);
    expect(content(element)[1]).toMatch(/^5 pull requests open: /);
  });

  it("takes less than a millisecond for each state of something else", async () => {
    vi.useRealTimers();
    const hass = adminOf(at(entities));
    const dashboard = dashboardOf();
    const cards = await Promise.all(
      [
        ["fh-field-card", { topic: "projects" }],
        ["fh-field-page-card", { topic: "projects" }],
        ["fh-navigation-card", { pages: PAGES_OF_DEVELOPER, current: "home" }],
        ["fh-header-card", {}],
      ].map(([tag, options]) =>
        mount<FieldCard>(tag as string, {
          hass,
          config: { type: "", dashboard, ...(options as object) },
        }),
      ),
    );
    const states = many(60, (index) => withState(hass, "sensor.repo_1_extra_1", String(index)));
    const times: number[] = [];
    for (const next of states) {
      const start = performance.now();
      for (const card of cards) card.hass = next;
      await Promise.all(cards.map((card) => card.updateComplete));
      times.push(performance.now() - start);
    }
    // The fastest, because a busy computer only ever adds time.
    expect(Math.min(...times)).toBeLessThan(limit(1));
  });
});
