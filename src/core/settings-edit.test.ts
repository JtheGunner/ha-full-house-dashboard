import { describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import type { StyleBackground } from "./background";
import { validateConfig, type FullHouseConfig } from "./config";
import { buildHome } from "./home-model";
import type { Relation } from "./relations/types";
import {
  addPage,
  changeBackground,
  changePage,
  changePages,
  changePopup,
  changeRoom,
  changeSettings,
  hideEntities,
  leaveOutHints,
  hideInBar,
  mergeSettings,
  orderBar,
  orderRooms,
  popupEntries,
  removePage,
  removePopup,
  resetBarOrder,
  roomEntries,
  withoutEmptyPopups,
} from "./settings-edit";

const store = vi.hoisted(() => ({ relations: [] as Relation[] }));
vi.mock("./relations/store", () => ({ relationsOf: () => store.relations }));

const type = "custom:full-house";
const home = () =>
  fixtureHass({ bath: "Bath", kitchen: "Kitchen", attic: "Attic" }, [
    { id: "light.bath", area: "bath" },
    { id: "light.kitchen", area: "kitchen" },
    { id: "sensor.attic", area: "attic" },
  ]);

describe("settings", () => {
  it("removes a setting that is emptied and leaves the rest alone", () => {
    const config: FullHouseConfig = { type, title: "Home", style: "sky", weather: "weather.a" };
    expect(changeSettings(config, { title: "", style: undefined })).toEqual({
      type,
      weather: "weather.a",
    });
    expect(config.title).toBe("Home");
  });

  it("hides entities and keeps how the others were written", () => {
    const config: FullHouseConfig = { type, hide: [{ entity: "light.a" }, "light.b"] };
    expect(hideEntities(config, ["light.a", "light.c"]).hide).toEqual([
      { entity: "light.a" },
      "light.c",
    ]);
    expect(hideEntities(config, [])).toEqual({ type });
  });

  it("leaves hints out and removes the setting with the last one", () => {
    const config: FullHouseConfig = { type, hints: { leave_out: [{ entity: "sensor.a" }] } };
    expect(leaveOutHints(config, ["sensor.a", "plant.b"]).hints).toEqual({
      leave_out: [{ entity: "sensor.a" }, "plant.b"],
    });
    expect(leaveOutHints(config, [])).toEqual({ type });
  });
});

describe("rooms", () => {
  it("lists hidden rooms in their place, but no area without devices", () => {
    const rooms = { bath: { hide: true, name: "Spa" } };
    expect(roomEntries(home(), { type, rooms })).toEqual([
      {
        id: "bath",
        name: "Spa",
        icon: "mdi:home-outline",
        color: expect.any(String),
        isHidden: true,
      },
      {
        id: "kitchen",
        name: "Kitchen",
        icon: "mdi:home-outline",
        color: expect.any(String),
        isHidden: false,
      },
    ]);
  });

  it("lists a room that has something only by assumption", () => {
    const hass = fixtureHass({ attic: "Attic", hall: "Hall" }, [
      { id: "light.lost", device: "lost" },
      { id: "sensor.meter", device: "meter", area: "attic" },
    ]);
    const beside = { a: "light.lost", b: "sensor.meter", confidence: 1, shown: true, isSure: true };
    store.relations = [{ relation: "same_room", ...beside }];
    expect(roomEntries(hass, { type }).map(({ id }) => id)).toEqual(["attic"]);
    store.relations = [];
    expect(roomEntries(hass, { type })).toEqual([]);
  });

  it("stores the order together with rooms that are not there right now", () => {
    const config: FullHouseConfig = { type, room_order: ["cellar", "bath"] };
    expect(orderRooms(config, ["kitchen", "bath"]).room_order).toEqual([
      "kitchen",
      "bath",
      "cellar",
    ]);
  });

  it("shows the colour a room has on the dashboard, also after a hidden one", () => {
    const config: FullHouseConfig = { type, rooms: { bath: { hide: true } } };
    const kitchen = roomEntries(home(), config).find(({ id }) => id === "kitchen");
    expect(kitchen!.color).toBe(buildHome(home(), config).rooms[0]!.color);
  });

  it("keeps what it does not know", () => {
    const rooms = { bath: { later: false, name: "Spa" } as object };
    expect(changeRoom({ type, rooms }, "bath", { name: "" }).rooms).toEqual({
      bath: { later: false },
    });
  });

  it("stores only what differs", () => {
    const hidden = changeRoom({ type }, "bath", { hide: true });
    expect(hidden).toEqual({ type, rooms: { bath: { hide: true } } });
    expect(changeRoom(hidden, "bath", { hide: false })).toEqual({ type });
  });
});

describe("backgrounds", () => {
  const colors = { colors: ["#112233"] };
  const config: FullHouseConfig = {
    type,
    style: "sky",
    backgrounds: { sky: colors, rooms: { evening: { image: "/local/a.jpg" } } },
  };

  it("leaves the backgrounds of other styles alone", () => {
    const night = { night: { colors: ["#000000"] } };
    expect(changeBackground(config, "sky", night)).toEqual({
      ...config,
      backgrounds: { ...config.backgrounds, sky: night },
    });
    expect(changeBackground(config, "sky", undefined).backgrounds).toEqual({
      rooms: config.backgrounds!.rooms,
    });
  });

  it("removes the setting with the last one", () => {
    const only = { type, backgrounds: { focus: colors } };
    expect(changeBackground(only, "focus", undefined)).toEqual({ type });
    expect(changeBackground(only, "focus", {})).toEqual({ type });
    expect(changeBackground({ type }, "focus", colors)).toEqual(only);
  });
});

describe("pages", () => {
  it("adds a page that Home Assistant can show at once", () => {
    const config = addPage({ type, views: [{ title: "A", path: "page-2", cards: [] }] }, "New");
    expect(config.views![1]).toEqual({ title: "New", path: "page-3", cards: [] });
    expect(() => validateConfig(config)).not.toThrow();
  });

  it("keeps the address of every page when they are sorted", () => {
    const views = [
      { title: "A", cards: [] },
      { title: "B", cards: [] },
    ];
    const sorted = changePages({ type, views }, (all) => [...all].reverse());
    expect(sorted.views!.map(({ title, path }) => [title, path])).toEqual([
      ["B", "page-2"],
      ["A", "page-1"],
    ]);
  });

  it("removes the setting with the last page", () => {
    expect(changePages({ type, views: [{ title: "A", cards: [] }] }, () => [])).toEqual({ type });
  });

  it("changes a page without touching what it does not know", () => {
    const views = [{ title: "A", icon: "mdi:a", theme: "x", cards: [] }];
    expect(changePage({ type, views }, 0, { title: "B", icon: "" }).config.views).toEqual([
      { title: "B", theme: "x", cards: [] },
    ]);
  });
});

describe("the bar", () => {
  const PATHS = ["topic-today", "topic-household", "topic-security", "energy"];
  const order = (paths: string[], config: Partial<FullHouseConfig> = {}): FullHouseConfig =>
    orderBar({ type, ...config }, paths, PATHS);

  it("stores only what differs from the usual order", () => {
    expect(order(["energy", "topic-today", "topic-household", "topic-security"]).bar).toEqual({
      order: ["energy"],
    });
    expect(order(["topic-household", "topic-today", "energy", "topic-security"]).bar).toEqual({
      order: ["topic-household", "topic-today", "energy"],
    });
    expect(order(PATHS, { bar: { order: ["energy"] } })).toEqual({ type });
  });

  it("keeps the place of a page that is not there right now", () => {
    expect(order(PATHS, { bar: { order: ["topic-home"], hide: ["energy"] } }).bar).toEqual({
      order: ["topic-home"],
      hide: ["energy"],
    });
  });

  it("hides a page, brings it back and forgets the order", () => {
    const hidden = hideInBar({ type }, "energy", true);
    expect(hidden).toEqual({ type, bar: { hide: ["energy"] } });
    expect(hideInBar(hidden, "energy", false)).toEqual({ type });
    expect(resetBarOrder({ type, bar: { order: ["a"], hide: ["b"] } }).bar).toEqual({
      hide: ["b"],
    });
  });

  it("follows a page to its new address and forgets it with the page", () => {
    const config: FullHouseConfig = {
      type,
      views: [
        { title: "A", cards: [] },
        { title: "B", path: "b", cards: [] },
      ],
      bar: { hide: ["page-1"], order: ["b", "page-1"] },
    };
    const moved = changePage(config, 0, { path: "a" }).config;
    expect(moved.bar).toEqual({ hide: ["a"], order: ["b", "a"] });
    expect(changePage(config, 0, { title: "New" }).config.bar).toBe(config.bar);
    expect(changePage(config, 0, { path: "b" }).config.bar).toBe(config.bar);
    expect(removePage(moved, 0).config.bar).toEqual({ order: ["b"] });
    expect(removePage(removePage(moved, 0).config, 0).config).toEqual({ type });
  });

  const at = (paths: string[], bar?: FullHouseConfig["bar"]): FullHouseConfig => ({
    type,
    views: paths.map((path) => ({ title: path, path, cards: [] })),
    ...(bar && { bar }),
  });

  it("knows a page by its former address as long as another one has the new one", () => {
    expect(changePage(at(["a", "b"]), 1, { path: "a" }).paths).toEqual(["a", "b"]);
    expect(changePage(at(["a", "b"]), 1, { path: "topic-today" }).paths).toEqual(["a", "b"]);
    expect(changePage(at(["a", "a"]), 0, { path: "c" }, ["a", "b"]).paths).toEqual(["c", "a"]);
    // The bar still has "b" for the second page, so the first cannot have it there yet.
    expect(changePage(at(["a", "home"]), 0, { path: "b" }, ["a", "b"]).paths).toEqual(["a", "b"]);
    expect(removePage(at(["a", "a"]), 0, ["a", "b"]).paths).toEqual(["a"]);
  });

  it("follows two pages that swap their addresses", () => {
    const config = at(["a", "a"], { hide: ["b"], order: ["b", "a"] });
    expect(changePage(config, 0, { path: "b" }, ["a", "b"]).config.bar).toEqual({
      hide: ["a"],
      order: ["a", "b"],
    });
  });

  it.each([
    ["order", ["green", "e", "garden"], ["e", "green"], ["e", "greenhouse"]],
    ["hide", ["green", "garden"], ["green"], ["greenhouse"]],
    ["hide", ["green", "e"], ["e"], ["e"]],
  ])("stores no address twice in `%s` on the way through a missing page", (key, ...steps) => {
    const [before, between, after] = steps;
    const first = changePage(at(["e", "garden"], { [key]: before }), 1, { path: "green" });
    expect(first.config.bar).toEqual({ [key]: between });
    const second = changePage(first.config, 1, { path: "greenhouse" }, first.paths);
    expect(second.config.bar).toEqual({ [key]: after });
  });

  it("adds no page with an address that the bar knows for another one", () => {
    expect(addPage(at(["x", "x"]), "New", ["page-3", "x"]).views![2]!.path).toBe("page-4");
  });

  it.each<[unknown, RegExp]>([
    ["energy", /bar needs entries/],
    [{ hide: "energy" }, /bar\.hide must be a list of paths/],
    [{ order: [1] }, /bar\.order must be a list of paths/],
  ])("refuses %j", (bar, message) => {
    expect(() => validateConfig({ type, bar: bar as never })).toThrow(message);
    expect(() => validateConfig({ type, bar: { hide: ["gone"], order: [] } })).not.toThrow();
  });
});

describe("popups", () => {
  const popups = {
    domains: { light: { sections: ["controls" as const] } },
    entities: { "light.a": { title: "Lamp" } },
  };

  it("lists kinds before devices, also an entry without content", () => {
    const list = popupEntries({ ...popups, domains: { light: null as never } });
    expect(list.map(({ scope, id }) => `${scope}.${id}`)).toEqual([
      "domains.light",
      "entities.light.a",
    ]);
    expect(list[0]!.popup).toEqual({});
  });

  it("changes the title and keeps the content", () => {
    const config = changePopup({ type, popups }, "domains", "light", { title: "Light" });
    expect(config.popups!.domains!.light).toEqual({ title: "Light", sections: ["controls"] });
  });

  it("does not save a popup without changes", () => {
    const config = changePopup({ type, popups }, "entities", "light.a", { title: "" });
    expect(config.popups!.entities).toEqual({ "light.a": {} });
    expect(withoutEmptyPopups(config).popups).toEqual({ domains: popups.domains });
  });

  it("keeps a popup that is empty on purpose, and what it does not know", () => {
    const own = { domains: { light: { sections: [] } }, entities: {}, later: 1 };
    const config: FullHouseConfig = { type, popups: own };
    expect(withoutEmptyPopups(config).popups).toEqual({
      domains: { light: { sections: [] } },
      later: 1,
    });
  });

  it("removes the setting with the last popup", () => {
    expect(
      removePopup({ type, popups: { entities: popups.entities } }, "entities", "light.a"),
    ).toEqual({ type });
  });
});

describe("mergeSettings", () => {
  const opened: FullHouseConfig = {
    type,
    title: "Home",
    popups: { domains: { light: { title: "Lamp" } } },
  };

  it("keeps what was saved elsewhere in the meantime", () => {
    const saved: FullHouseConfig = {
      ...opened,
      weather: "weather.a",
      popups: { ...opened.popups, entities: { "light.a": { sections: [] } } },
    };
    const edited: FullHouseConfig = {
      type,
      style: "sky",
      popups: { domains: { light: { title: "Lights" } } },
    };
    expect(mergeSettings(saved, opened, edited)).toEqual({
      type,
      style: "sky",
      weather: "weather.a",
      popups: {
        domains: { light: { title: "Lights" } },
        entities: { "light.a": { sections: [] } },
      },
    });
  });

  it("removes what was removed, but nothing beside it", () => {
    expect(mergeSettings(opened, opened, { type, title: "Home" })).toEqual({ type, title: "Home" });
    const saved = {
      ...opened,
      popups: { domains: { light: { title: "Lamp" }, fan: { title: "Fan" } } },
    };
    expect(mergeSettings(saved, opened, { type, title: "Home" }).popups).toEqual({
      domains: { fan: { title: "Fan" } },
    });
  });

  it("never mixes two versions of a background, which could not be shown", () => {
    const of = (sky: StyleBackground, rooms?: StyleBackground): FullHouseConfig => ({
      type,
      backgrounds: { sky, ...(rooms && { rooms }) },
    });
    const colors = { colors: ["#112233"] };
    const before = of({ evening: colors });
    const saved = of({ evening: colors, night: colors }, colors);
    const merged = mergeSettings(saved, before, of(colors));
    expect(merged).toEqual(of(colors, colors));
    expect(() => validateConfig(merged)).not.toThrow();
    expect(mergeSettings(saved, before, { type })).toEqual({
      type,
      backgrounds: { rooms: colors },
    });
    expect(mergeSettings(saved, before, { ...before, title: "Home" })).toEqual({
      ...saved,
      title: "Home",
    });
  });
});
