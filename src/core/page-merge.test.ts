import { describe, expect, it } from "vitest";
import { validateConfig, type FullHouseConfig, type ViewConfig } from "./config";
import type { PageOrigins } from "./page-merge";
import { addPage, changePage, hideInBar, orderBar, ownPaths, removePage } from "./settings-edit";
import { mergeSettings } from "./settings-merge";

const type = "custom:full-house";
const DASHBOARD = "my-home";
const AUTOMATIC = ["topic-today", "topic-home"];

const page = (path: string, more: Partial<ViewConfig> = {}): ViewConfig => ({
  title: path,
  path,
  cards: [],
  ...more,
});
const link = (path: string, type = "button"): { type: string; tap_action: object } => ({
  type,
  tap_action: { action: "navigate", navigation_path: `/${DASHBOARD}/${path}` },
});

const garden = page("garden");
const office = page("office");
const opened: FullHouseConfig = { type, views: [garden, office] };

/** Merges, and checks what always holds: the result is valid, and saving again changes nothing. */
function merge(
  saved: FullHouseConfig,
  edited: FullHouseConfig,
  before = opened,
  origins: PageOrigins | undefined = undefined,
): FullHouseConfig {
  const options = { origins, dashboard: DASHBOARD };
  const merged = mergeSettings(saved, before, edited, options);
  expect(() => validateConfig(merged)).not.toThrow();
  expect(mergeSettings(merged, before, edited, options)).toEqual(merged);
  return merged;
}

describe("own pages that were changed at the same time", () => {
  it("keeps the page that each device has added", () => {
    const saved = { type, views: [garden, office, page("theirs")] };
    const edited = { type, views: [garden, office, page("mine")] };
    expect(ownPaths(merge(saved, edited))).toEqual(["garden", "office", "theirs", "mine"]);
  });

  it("gives a new page the next free address when another device has taken it", () => {
    const saved = addPage(addPage(opened, "Theirs"), "Theirs, too");
    const edited = addPage(opened, "Mine");
    expect(ownPaths(saved).slice(2)).toEqual(["page-3", "page-4"]);
    expect(ownPaths(edited).slice(2)).toEqual(["page-3"]);
    expect(merge(saved, edited).views!.slice(2)).toEqual([
      page("page-3", { title: "Theirs" }),
      page("page-4", { title: "Theirs, too" }),
      page("page-5", { title: "Mine" }),
    ]);
  });

  it("gives an address that was typed a number when another device has taken it", () => {
    const saved = { type, views: [garden, office, page("attic", { title: "Theirs" })] };
    const added = { type, views: [garden, office, page("attic", { title: "Mine" })] };
    expect(ownPaths(merge(saved, added)).slice(2)).toEqual(["attic", "attic-2"]);
    const renamed = { type, views: [{ ...garden, path: "attic" }, office] };
    const merged = mergeSettings(saved, opened, renamed, { origins: ["garden", "office"] });
    expect(ownPaths(merged)).toEqual(["attic-2", "office", "attic"]);
  });

  it("does not give a new page an address that the bar still has for another one", () => {
    const saved = { ...addPage(opened, "Theirs"), bar: { hide: ["page-4"] } };
    const merged = merge(saved, addPage(opened, "Mine"));
    expect(ownPaths(merged).slice(2)).toEqual(["page-3", "page-5"]);
    expect(merged.bar).toEqual({ hide: ["page-4"] });
  });

  it("lets everything that leads to a new page follow its address", () => {
    const edited: FullHouseConfig = {
      type,
      views: [
        garden,
        { ...office, cards: [link("page-3"), link("garden")] },
        page("page-3", {
          title: "Mine",
          cards: [
            { type: "markdown", content: `[Top](/${DASHBOARD}/page-3#top), [no](/other/page-3)` },
            { type: "button", tap_action: { navigation_path: "page-3" } },
            link("page-33"),
          ],
        }),
      ],
      bar: { hide: ["page-3"], order: ["page-3", "garden"] },
      popups: { entities: { "light.a": { add: [{ type: "cards", cards: [link("page-3")] }] } } },
      moment: {
        rules: [
          {
            name: "Morning",
            when: { type: "time", start: "06:00", end: "09:00" },
            cards: [link("page-3")],
          },
        ],
        otherwise: { cards: [link("page-3")] },
      },
    };
    const theirs = page("page-3", { title: "Theirs", cards: [link("page-3", "tile")] });
    const saved: FullHouseConfig = {
      type,
      views: [garden, office, theirs],
      bar: { order: ["page-3"] },
      moment: { otherwise: { cards: [link("page-3", "tile")] } },
    };
    const merged = merge(saved, edited);
    expect(merged.views).toEqual([
      garden,
      { ...office, cards: [link("page-4"), link("garden")] },
      theirs,
      page("page-4", {
        title: "Mine",
        cards: [
          { type: "markdown", content: `[Top](/${DASHBOARD}/page-4#top), [no](/other/page-3)` },
          { type: "button", tap_action: { navigation_path: "page-4" } },
          link("page-33"),
        ],
      }),
    ]);
    // The order that was saved last counts, and the other page has no neighbour in it.
    expect(merged.bar).toEqual({ hide: ["page-4"], order: ["page-4", "garden"] });
    expect(merged.popups!.entities!["light.a"]!.add).toEqual([
      { type: "cards", cards: [link("page-4")] },
    ]);
    expect(merged.moment!.rules![0]!.cards).toEqual([link("page-4")]);
    expect(merged.moment!.otherwise!.cards).toEqual([link("page-3", "tile"), link("page-4")]);
  });

  it("leaves links alone that were there before", () => {
    const before = { type, views: [{ ...garden, cards: [link("page-3")] }, office] };
    const edited = addPage(changePage(before, 0, { title: "Yard" }).config, "Mine");
    const merged = merge(addPage(before, "Theirs"), edited, before);
    expect(merged.views![0]).toEqual(page("garden", { title: "Yard", cards: [link("page-3")] }));
  });

  it("tells addresses apart by case, as Home Assistant does", () => {
    const saved = { type, views: [garden, office, page("Attic")] };
    const edited = { type, views: [garden, office, page("attic")] };
    expect(ownPaths(merge(saved, edited)).slice(2)).toEqual(["Attic", "attic"]);
  });

  it("does not add the same page twice", () => {
    const added = addPage(opened, "New page");
    expect(merge(added, added)).toEqual(added);
  });

  it("does not add a page again that was saved under another address", () => {
    const edited = {
      type,
      views: [garden, office, page("page-3", { title: "Mine", cards: [link("page-3")] })],
    };
    const merged = merge(addPage(opened, "Theirs"), edited);
    expect(ownPaths(merged).slice(2)).toEqual(["page-3", "page-4"]);
  });

  it("lets the later save win where both changed the same of a page, and keeps the rest", () => {
    const saved = { type, views: [page("garden", { title: "Theirs", icon: "mdi:leaf" }), office] };
    const edited = { type, views: [page("garden", { title: "Mine" }), office] };
    expect(merge(saved, edited).views).toEqual([
      page("garden", { title: "Mine", icon: "mdi:leaf" }),
      office,
    ]);
  });

  it("knows a page by its former address when this device has changed it", () => {
    const edited = changePage(opened, 0, { path: "yard" }).config;
    const saved = { type, views: [page("garden", { title: "Theirs" }), office] };
    expect(merge(saved, edited, opened, ["garden", "office"]).views).toEqual([
      page("yard", { title: "Theirs" }),
      office,
    ]);
  });

  it("knows a page that was moved elsewhere and changed here", () => {
    const edited = { type, views: [page("garden", { title: "Mine" }), office] };
    expect(merge({ type, views: [office, garden] }, edited).views).toEqual([
      office,
      page("garden", { title: "Mine" }),
    ]);
  });

  it("keeps the cards that each device has added to a page", () => {
    const [clock, sun, rain] = ["clock", "sun", "rain"].map((name) => ({ type: name }));
    const before = { type, views: [page("garden", { cards: [clock!] })] };
    const saved = { type, views: [page("garden", { cards: [clock!, sun!] })] };
    const edited = { type, views: [page("garden", { cards: [clock!, rain!] })] };
    expect(merge(saved, edited, before).views![0]!.cards).toEqual([clock, sun, rain]);
  });

  it("lets the later save win for a card that both changed", () => {
    const text = (content: string): { type: string; content: string } => ({
      type: "markdown",
      content,
    });
    const of = (...cards: ViewConfig["cards"] & object): FullHouseConfig => ({
      type,
      views: [page("garden", { cards })],
    });
    const before = of(text("a"), text("b"));
    expect(merge(of(text("theirs"), text("b")), of(text("mine"), text("b")), before)).toEqual(
      of(text("mine"), text("b")),
    );
  });

  it("does not mix cards with the sections that another device has made of them", () => {
    const sections = [{ type: "grid", cards: [] }];
    const saved = {
      type,
      views: [{ title: "garden", path: "garden", type: "sections", sections }, office],
    };
    const before = { type, views: [page("garden", { cards: [{ type: "sun" }] }), office] };
    const edited = {
      type,
      views: [page("garden", { cards: [{ type: "sun" }, { type: "clock" }] }), office],
    };
    expect(merge(saved, edited, before)).toEqual(edited);
    const renamed = { type, views: [page("garden", { title: "Mine" }), office] };
    expect(merge(saved, renamed).views![0]).toEqual({ ...saved.views[0], title: "Mine" });
  });

  it("does not bring a page back that another device has deleted", () => {
    const saved = { type, views: [office] };
    expect(ownPaths(merge(saved, addPage(opened, "Mine")))).toEqual(["office", "page-3"]);
    expect(merge(saved, { ...opened, style: "sky" })).toEqual({ ...saved, style: "sky" });
    expect(merge({ type }, { ...opened, style: "sky" })).toEqual({ type, style: "sky" });
  });

  it("keeps a page that one device has changed and the other deleted, whoever is later", () => {
    const changed: FullHouseConfig = {
      type,
      views: [page("garden", { title: "Changed" }), office],
    };
    const deleted: FullHouseConfig = { type, views: [office] };
    const both = [page("garden", { title: "Changed" }), office];
    expect(merge(changed, deleted).views).toEqual(both);
    expect(merge(deleted, changed).views).toEqual(both);
    expect(merge(changed, { type }).views).toEqual([page("garden", { title: "Changed" })]);
  });

  it("gives a new page another address when the deleted one with it stays", () => {
    const before = addPage(opened, "Old");
    const saved = changePage(before, 2, { title: "Changed" }).config;
    const edited = addPage(removePage(before, 2).config, "Mine");
    expect(ownPaths(edited).at(-1)).toBe("page-3");
    const merged = merge(saved, edited, before, ["garden", "office", undefined]);
    expect(merged.views!.slice(2)).toEqual([
      page("page-3", { title: "Changed" }),
      page("page-4", { title: "Mine" }),
    ]);
  });

  it("keeps the addresses that follow from the position", () => {
    const [first, second] = ["One", "Two"].map((title) => ({ title, cards: [] }));
    const before = { type, views: [first!, second!] };
    const merged = merge(addPage(before, "Theirs"), addPage(before, "Mine"), before);
    expect(ownPaths(merged)).toEqual(["page-1", "page-2", "page-3", "page-4"]);
    // Nobody else has saved, so nothing is written that was not changed.
    const renamed = { type, views: [{ ...first!, title: "Uno" }, second!] };
    expect(mergeSettings(before, before, renamed)).toEqual(renamed);
  });
});

describe("the bar after changes at the same time", () => {
  const sorted = (config: FullHouseConfig, ...paths: string[]): FullHouseConfig =>
    orderBar(config, paths, [...AUTOMATIC, ...ownPaths(config)]);

  it("keeps what each device has hidden", () => {
    const merged = merge(hideInBar(opened, "garden", true), hideInBar(opened, "office", true));
    expect(merged.bar).toEqual({ hide: ["garden", "office"] });
    const before = { ...opened, bar: { hide: ["garden", "office"] } };
    expect(
      merge(hideInBar(before, "garden", false), hideInBar(before, "office", false), before),
    ).toEqual(opened);
  });

  it("uses the order saved last, with a new page beside its neighbour", () => {
    const before = { ...opened, bar: { order: ["office", "garden"] } };
    const added = { ...before, views: [...opened.views!, page("attic")] };
    const saved = { ...added, bar: { order: ["office", "attic", "garden"] } };
    const edited = { ...before, bar: { order: ["garden", "topic-home", "office"] } };
    expect(merge(saved, edited, before).bar).toEqual({
      order: ["garden", "topic-home", "office", "attic"],
    });
  });

  it("keeps the order of the other device while only a page was added here", () => {
    const saved = sorted(opened, "office", "garden", ...AUTOMATIC);
    const merged = merge(saved, addPage(opened, "Mine"));
    expect(merged.bar).toEqual(saved.bar);
  });

  it("goes back to the usual order when that was saved last", () => {
    const before = { ...opened, bar: { order: ["office"], home: "Start" } };
    const saved = { ...before, bar: { order: ["garden", "office"], home: "Start" } };
    expect(merge(saved, { ...opened, bar: { home: "Start" } }, before).bar).toEqual({
      home: "Start",
    });
  });

  it("follows an address, also where another device has just hidden or sorted the page", () => {
    const edited = changePage(opened, 0, { path: "yard" }).config;
    const saved = { ...opened, bar: { hide: ["garden"], order: ["office", "garden"] } };
    expect(merge(saved, edited, opened, ["garden", "office"]).bar).toEqual({
      hide: ["yard"],
      order: ["office", "yard"],
    });
  });

  it("forgets a deleted page", () => {
    const before = { ...opened, bar: { hide: ["garden"], order: ["office", "garden"] } };
    const deleted = removePage(before, 0).config;
    const resorted = { ...before, bar: { hide: ["garden"], order: ["garden", "office"] } };
    expect(merge(resorted, deleted, before).bar).toEqual({ order: ["office"] });
    expect(merge(deleted, resorted, before).bar).toEqual({ order: ["office"] });
  });

  it("leaves a page hidden and in its place that stays because it was changed", () => {
    const before = { ...opened, bar: { hide: ["garden"], order: ["office", "garden"] } };
    const deleted = removePage(before, 0).config;
    const changed = changePage(before, 0, { title: "Changed" }).config;
    expect(merge(changed, deleted, before).bar).toEqual(before.bar);
    expect(merge(deleted, changed, before).bar).toEqual(before.bar);
  });
});

describe("a saved configuration that somebody has damaged by hand", () => {
  it.each<[string, Partial<Record<keyof FullHouseConfig, unknown>>]>([
    ["pages that are no list", { views: "garden" }],
    ["a page that is none", { views: [garden, null, 5] }],
    ["an order that is no list", { views: opened.views, bar: { order: "garden" } }],
    ["a bar that is none", { views: opened.views, bar: "garden" }],
  ])("stays as it is without a change there: %s", (_, damage) => {
    const saved = { type, ...damage } as FullHouseConfig;
    const merged = mergeSettings(saved, opened, { ...opened, style: "sky" });
    expect(merged).toEqual({ ...saved, style: "sky" });
  });

  it("does not lose a bar that is none to a change of the pages", () => {
    const saved = { ...opened, bar: "garden" } as unknown as FullHouseConfig;
    expect(mergeSettings(saved, opened, addPage(opened, "Mine")).bar).toBe("garden");
  });

  it("is repaired by a change there only where no list is left", () => {
    const edited = addPage(opened, "Mine");
    const of = (views: unknown): FullHouseConfig => ({ type, views }) as FullHouseConfig;
    expect(mergeSettings(of("garden"), opened, edited)).toEqual(edited);
    expect(mergeSettings(of([garden, office, null]), opened, edited).views).toEqual([
      garden,
      office,
      null,
      page("page-3", { title: "Mine" }),
    ]);
  });
});
