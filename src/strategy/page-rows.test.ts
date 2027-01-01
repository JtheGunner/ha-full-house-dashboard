import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { calendar, contact, detector, machine } from "../../test/homes/parts";
import { repository, speedTest } from "../../test/homes/topic-pages";
import type { FullHouseConfig } from "../core/config";
import { forgetDashboards, noteDashboard } from "../core/shown-dashboard";
import { pageRows, type PageRow, type PageRows } from "./page-rows";

const type = "custom:full-house";
const DOORS = ["front", "back"].map((name) => detector("door", name));
const VIEWS = [
  { title: "Energy", path: "energy", cards: [] },
  { title: "Inside", path: "inside", cards: [], subview: true },
  { title: "Garden", path: "garden", cards: [] },
];

const namesOf = (rows: PageRow[]): string[] => rows.map(({ page }) => page.title);
const rowsOf = (
  config: Partial<FullHouseConfig>,
  entities: FixtureEntity[] = DOORS,
  isTakenOver = false,
  paths = (config.views ?? []).map(({ path }) => path!),
): PageRows | undefined =>
  pageRows(fixtureHass({ bath: "Bath" }, entities), { type, ...config }, isTakenOver, paths);

describe("the pages of a dashboard that builds itself", () => {
  it("come in the order of the bar, with Start and the subviews apart", () => {
    const rows = rowsOf({ views: VIEWS }, [...DOORS, calendar("family")])!;
    expect(rows.start).toMatchObject({ title: "Home", path: "home" });
    expect(namesOf(rows.sorted)).toEqual(["Today", "Security", "Energy", "Garden"]);
    expect(namesOf(rows.subviews)).toEqual(["Inside"]);
    expect(rows.hasBar).toBe(true);
    const order = ["garden", "topic-security"];
    const sorted = rowsOf({ views: VIEWS, bar: { order } }, [...DOORS, calendar("family")])!;
    expect(namesOf(sorted.sorted)).toEqual(["Garden", "Security", "Today", "Energy"]);
    expect(sorted.automatic).toEqual(["topic-today", "topic-security", "energy", "garden"]);
  });

  it("say what each of them is: a topic, or one of the user with its place in `views`", () => {
    const { sorted, subviews } = rowsOf({ views: VIEWS })!;
    expect(sorted.map(({ topic, index }) => [topic, index])).toEqual([
      ["security", undefined],
      [undefined, 0],
      [undefined, 2],
    ]);
    expect(subviews.map(({ topic, index }) => [topic, index])).toEqual([[undefined, 1]]);
  });

  it("know a shared page as one", () => {
    const shared = [
      ...machine("washer", "miele", "bath"),
      ...contact("front"),
      ...repository("notes"),
      ...repository("tools"),
      ...speedTest(),
    ];
    expect(rowsOf({}, shared)!.sorted.map(({ topic }) => topic)).toEqual([
      "home",
      "projects_technology",
    ]);
  });

  it("are only those that the home has and the settings do not hide", () => {
    const names = { names: { security: "Safety", technology: "Lab" } };
    expect(namesOf(rowsOf({ topics: names })!.sorted)).toEqual(["Safety"]);
    expect(rowsOf({ topics: { ...names, hide: ["security"] } })!.sorted).toEqual([]);
    expect(rowsOf({ topics: names }, [])!.sorted).toEqual([]);
  });

  it("stay apart while two have the same address, each where the bar knows it", () => {
    const views = [VIEWS[0]!, { ...VIEWS[2]!, path: "energy" }];
    const bar = { order: ["garden", "energy"] };
    const { sorted } = rowsOf({ views, bar }, [], false, ["energy", "garden"])!;
    expect(sorted.map(({ page, index }) => [page.title, page.path, index])).toEqual([
      ["Garden", "garden", 1],
      ["Energy", "energy", 0],
    ]);
  });
});

describe("the pages after Take control", () => {
  afterEach(forgetDashboards);

  const page = (path: string): object => ({ title: `Old ${path}`, path });
  const PAGES = ["home", "topic-today", "topic-household", "energy"].map(page);
  const save = (paths: string[], cards: object[] = []): void =>
    noteDashboard(null, { full_house: { type }, views: paths.map((path) => ({ path, cards })) });
  const BAR = [{ type: "custom:fh-navigation-card", pages: PAGES }];

  it("are unknown until the dashboard is", () => {
    expect(rowsOf({}, DOORS, true)).toBeUndefined();
  });

  it("are those of the bar that are left, each once and with nothing to edit", () => {
    save(["home", "topic-household", "energy", "attic"], BAR);
    const rows = rowsOf({ views: VIEWS }, DOORS, true)!;
    expect(rows.start!.title).toBe("Old home");
    expect(rows.sorted.map(({ page: { title }, topic, index }) => [title, topic, index])).toEqual([
      ["Old topic-household", "household", undefined],
      ["Old energy", undefined, undefined],
    ]);
    expect(rows.subviews).toEqual([]);
    expect(rows.automatic).toEqual(["topic-household", "energy"]);
  });

  it("follow the names and the order of the settings, as the bar does", () => {
    save(["home", "topic-household", "energy"], BAR);
    const config = {
      topics: { names: { household: "Chores" } },
      bar: { home: "Base", order: ["energy"] },
    };
    const rows = rowsOf(config, DOORS, true)!;
    expect(rows.start!.title).toBe("Base");
    expect(namesOf(rows.sorted)).toEqual(["Old energy", "Chores"]);
  });

  it("have no Start where its page is gone", () => {
    save(["energy"], BAR);
    expect(rowsOf({}, DOORS, true)!.start).toBeUndefined();
  });

  it("have those that the bar lacks apart, if they are automatic and not hidden", () => {
    save(
      [
        "home",
        "topic-household",
        "energy",
        "topic-technology",
        "topic-today",
        "attic",
        "topic-home",
      ],
      [{ type: "custom:fh-navigation-card", pages: ["home", "energy"].map(page) }],
    );
    const topics = { names: { technology: "Lab" }, hide: ["household", "security"] as const };
    const rows = rowsOf({ topics: { ...topics, hide: [...topics.hide] } }, [], true)!;
    expect(namesOf(rows.sorted)).toEqual(["Old energy"]);
    expect(rows.automatic).toEqual(["energy"]);
    expect(rows.outside.map(({ page: { title }, topic }) => [title, topic])).toEqual([
      ["Today", "today"],
      ["Lab", "technology"],
    ]);
    expect(rows.hasBar).toBe(true);
  });

  it("are as without a bar where the card of the bar has no pages", () => {
    save(["home", "topic-today", "energy"], [{ type: "custom:fh-navigation-card" }]);
    const rows = rowsOf({}, [], true)!;
    expect(rows.start).toBeUndefined();
    expect(namesOf([...rows.sorted, ...rows.outside])).toEqual(["Today"]);
    expect(rows.hasBar).toBe(false);
  });

  it("are only the automatic ones without a bar, whatever the home has", () => {
    save(["home", "topic-projects", "topic-today", "topic-security", "topic-found", "energy"]);
    const rows = rowsOf({ topics: { hide: ["security"] } }, [], true)!;
    expect(namesOf(rows.sorted)).toEqual(["Today", "Projects"]);
    expect(rows.start).toBeUndefined();
    expect(rows.hasBar).toBe(false);
  });
});
