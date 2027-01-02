import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { calendar, contact, detector, machine } from "../../test/homes/parts";
import { findAll, mount, textOf } from "../../test/mount";
import type { Page } from "../core/bar";
import type { FullHouseConfig } from "../core/config";
import { forgetDashboards, noteDashboard } from "../core/shown-dashboard";
import type { LovelaceCardConfig } from "../core/types";
import "../cards/navigation-card";
import "../cards/topic-card";
import { generateDashboard } from "./dashboard";
import { pageRows } from "./page-rows";
import type { GeneratedView } from "./view";

const type = "custom:full-house";
const WASHER = machine("washer", "miele", "bath");
const DOORS = ["front", "back"].map((name) => detector("door", name));
const MACHINES = [...WASHER, ...machine("dryer", "miele", "bath")];
const NAMED: FullHouseConfig = {
  type,
  topics: { names: { today: "Agenda", household: "Chores", security: "Safety" } },
  bar: { home: "Base" },
};
const USUAL = ["Home", "Today", "Household", "Security"];

/** The dashboard as Home Assistant stores it when it takes control: without what is only known here. */
function takeOver(config: FullHouseConfig, entities = [...MACHINES, ...DOORS, calendar("family")]) {
  const hass = fixtureHass({ bath: "Bath" }, entities);
  const { views } = JSON.parse(JSON.stringify(generateDashboard(config, hass))) as {
    views: GeneratedView[];
  };
  const cards = views[0]!.sections.flatMap((section) => section.cards);
  const only = (card: string): LovelaceCardConfig => cards.find((other) => other.type === card)!;
  const bar = only("custom:fh-navigation-card") as LovelaceCardConfig & { pages: Page[] };
  return {
    bar,
    /** What bar, tiles and settings say with these settings. */
    names: async (full_house: FullHouseConfig) => {
      noteDashboard(null, { full_house, views });
      const textsOf = async (config: LovelaceCardConfig, part: string): Promise<string[]> =>
        findAll(await mount(config.type.replace("custom:", ""), { hass, config }), part).map(
          textOf,
        );
      const rows = pageRows(hass, full_house, true, [])!;
      const tiles = cards.filter((card) => card.type === "custom:fh-topic-card");
      return {
        bar: await textsOf(bar, ".title"),
        rows: [rows.start!, ...rows.sorted.map(({ page }) => page)].map(({ title }) => title),
        tiles: (await Promise.all(tiles.map((tile) => textsOf(tile, ".name")))).flat(),
      };
    },
  };
}

afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
});

describe("names given before Take control", () => {
  it("stay, and give way to the usual ones once they are emptied", async () => {
    const { names } = takeOver(NAMED);
    const own = ["Base", "Agenda", "Chores", "Safety"];
    const before = await names(NAMED);
    expect([before.bar, before.rows]).toEqual([own, own]);
    expect([...before.tiles].sort()).toEqual(["Chores", "Safety"]);

    const after = await names({ type });
    expect([after.bar, after.rows]).toEqual([USUAL, USUAL]);
    expect([...after.tiles].sort()).toEqual(["Household", "Security"]);
  });

  it("do so on a shared page", async () => {
    const { names } = takeOver(NAMED, [...WASHER, ...contact("front")]);
    const before = await names(NAMED);
    expect([before.bar, before.rows]).toEqual([
      ["Base", "Chores and Safety"],
      ["Base", "Chores and Safety"],
    ]);
    const after = await names({ type });
    expect([after.bar, after.rows]).toEqual([
      ["Home", "At home"],
      ["Home", "At home"],
    ]);
  });

  it("leave a title alone that was changed by hand in the card of the bar", async () => {
    const { bar, names } = takeOver(NAMED);
    bar.pages = bar.pages.map((page) =>
      page.path === "topic-household" ? { ...page, title: "Laundry" } : page,
    );
    expect((await names(NAMED)).bar).toContain("Chores");
    const { bar: shown, rows } = await names({ type });
    expect([shown, rows]).toEqual([
      ["Home", "Today", "Laundry", "Security"],
      ["Home", "Today", "Laundry", "Security"],
    ]);
  });
});

it("a dashboard that builds itself shows the own names in its bar", async () => {
  const hass = fixtureHass({ bath: "Bath" }, [...MACHINES, ...DOORS, calendar("family")]);
  const { views } = generateDashboard(NAMED, hass);
  const config = (views[0] as GeneratedView).sections
    .flatMap(({ cards }) => cards)
    .find((card) => card.type === "custom:fh-navigation-card")!;
  const bar = await mount("fh-navigation-card", { hass, config });
  expect(findAll(bar, ".title").map(textOf)).toEqual(["Base", "Agenda", "Chores", "Safety"]);
});
