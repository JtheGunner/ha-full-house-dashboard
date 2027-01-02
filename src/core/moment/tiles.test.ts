import { describe, expect, it } from "vitest";
import { lampWithSwitch, LIGHT_PAIRS, PAIR, type FixtureEntity } from "../../../test/fixture";
import { calendar, detector, EDITABLE, list, single } from "../../../test/homes/parts";
import { recordCalls, withState } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import { bathroom, RUNNING, WASHER, washer } from "../../../test/washer";
import { automaticTap } from "../card-actions";
import type { FullHouseConfig, MomentContent, MomentItem } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import { TOPIC_PATHS } from "../navigate";
import type { Events } from "../topics/event-store";
import { homeTime } from "../topics/events";
import { MACHINE_ICON } from "../topics/machine";
import type { HomeAssistant } from "../types";
import {
  AUTOMATIC_TILES,
  contentOf,
  hasContent,
  isGoneForGood,
  momentTiles,
  watchedByTiles,
  type MomentTile,
  type TileContext,
} from "./tiles";

const AREAS = { hall: "Hall" };
const SPORTS = "calendar.sports";
const TODOS = "todo.chores";
const WEATHER = "weather.home";
const LAMP = "light.lamp";
const DOOR = "binary_sensor.patio";

const lamp = (state = "off"): FixtureEntity => single("light", "lamp", "hall", { state });
const door = (state = "off"): FixtureEntity => ({ ...detector("door", "patio", "hall"), state });
const weather: FixtureEntity = {
  id: WEATHER,
  state: "cloudy",
  attributes: { temperature: 4, friendly_name: "Forecast" },
};
const todos = (state = "3"): FixtureEntity =>
  list("chores", EDITABLE, {
    state,
    attributes: { friendly_name: "Chores", supported_features: EDITABLE },
  });
const everything = (): FixtureEntity[] => [lamp(), door(), weather, todos(), calendar("sports")];

/** A contact that may belong to the home or to the device, such as a fridge, in no room. */
const fridge = (state: string): FixtureEntity[] => [
  { ...detector("door", "fridge"), state },
  { id: "number.fridge_target", device: "fridge", state: "4" },
];
const FRIDGE = "binary_sensor.fridge";

const homeOf = (...entities: FixtureEntity[]): HomeAssistant => topicHass(entities, AREAS);

const speaking = (hass: HomeAssistant, language: string): HomeAssistant => ({
  ...hass,
  language,
  locale: { ...hass.locale!, language },
});

const READY: Events = { state: "ready", events: [] };

function contextOf(hass: HomeAssistant, extra: Partial<TileContext> = {}): TileContext {
  const config: FullHouseConfig = extra.config ?? { type: "x" };
  const home = buildHome(hass, config);
  return {
    hass,
    config,
    home,
    discovery: discoveryOf(hass, config, home),
    events: READY,
    now: homeTime(hass, "2026-12-30", "12:00:00"),
    hasPage: () => true,
    ...extra,
  };
}

const tilesOf = (
  items: MomentItem[],
  hass: HomeAssistant,
  extra?: Partial<TileContext>,
): MomentTile[] => momentTiles(items, contextOf(hass, extra));

const tileOf = (item: MomentItem, hass: HomeAssistant, extra?: Partial<TileContext>): MomentTile =>
  tilesOf([item], hass, extra)[0]!;

const withEvent = (state: Events["state"], title?: string): Events => ({
  state,
  events: title
    ? [
        {
          calendar: SPORTS,
          title,
          start: "2026-12-30T14:00:00+01:00",
          end: "2026-12-30T16:00:00+01:00",
          isAllDay: false,
        },
      ]
    : [],
});

describe("a tile of an entity", () => {
  it("is missing for what does not exist", () => {
    expect(tilesOf(["light.gone", { entity: "switch.gone" }], homeOf(lamp()))).toEqual([]);
  });

  it("stays while the entity cannot be reached", () => {
    expect(tileOf(LAMP, homeOf(lamp("unavailable")))).toMatchObject({
      id: LAMP,
      state: "Not available",
      isActive: false,
    });
  });

  it("shows name, state, icon and kind of a device that is on", () => {
    const hass = homeOf({ ...lamp("on"), attributes: { friendly_name: "Reading lamp" } });
    expect(tileOf({ entity: LAMP }, hass)).toEqual({
      id: LAMP,
      icon: "mdi:lightbulb-outline",
      name: "Reading lamp",
      state: "Open",
      isActive: true,
      kind: "light",
      tap: { automatic: LAMP },
    });
  });

  it("is never active for a reading", () => {
    const hass = homeOf({ id: "sensor.level", state: "42" });
    expect(tileOf("sensor.level", hass)).toMatchObject({
      isActive: false,
      tap: { automatic: "sensor.level" },
    });
  });

  it("has the name and icon of the machine for the sensor of its state", () => {
    expect(tileOf(WASHER, bathroom(...washer(RUNNING)))).toMatchObject({
      id: WASHER,
      name: "Washing machine",
      icon: MACHINE_ICON,
      tap: { automatic: WASHER },
    });
  });

  it("toggles a light and opens the popup of a switch", () => {
    const hass = homeOf(lamp(), single("switch", "plug", "hall"));
    const calls = recordCalls(hass);
    const opened: string[] = [];
    for (const tile of tilesOf([LAMP, "switch.plug"], hass)) {
      expect(tile.tap).toEqual({ automatic: tile.id });
      automaticTap(hass, tile.id, () => opened.push(tile.id));
    }
    expect(calls.map(({ domain, service }) => `${domain}.${service}`)).toEqual(["light.toggle"]);
    expect(opened).toEqual(["switch.plug"]);
  });
});

describe("a tile of a word", () => {
  it.each([
    ["ru", "1 лампа горит", "3 открытые задачи", "Календарь не читается"],
    ["uk", "1 лампа світиться", "3 відкриті справи", "Календар не читається"],
    ["cs", "1 světlo svítí", "3 úkoly ke splnění", "Kalendář nelze načíst"],
    ["pl", "1 światło włączone", "3 zadania do zrobienia", "Kalendarz nieczytelny"],
  ])("has short texts of its own in %s", (language, lights, tasks, calendarText) => {
    const hass = speaking(homeOf(lamp("on"), todos("3"), calendar("sports")), language);
    const tiles = tilesOf(["lights", "tasks", "events"], hass, {
      events: { state: "failed", events: [] },
    });
    expect(tiles.map(({ state }) => state)).toEqual([lights, tasks, calendarText]);
  });

  it.each(["events", "tasks", "weather", "lights", "openings"] as const)(
    "is missing for %s in a home without a source",
    (word) => {
      expect(tilesOf([word], homeOf({ id: "sensor.level", state: "1" }))).toEqual([]);
    },
  );

  it("is missing for a source that is gone", () => {
    const config: FullHouseConfig = { type: "x", weather: "weather.gone" };
    expect(tilesOf(["weather"], homeOf(lamp()), { config })).toEqual([]);
  });

  it("shows the next event and leads to Today", () => {
    const events = withEvent("ready", "Cup final");
    expect(tileOf("events", homeOf(calendar("sports")), { events })).toMatchObject({
      id: "events",
      name: "Cup final",
      state: "14:00",
      tap: { page: TOPIC_PATHS.today },
    });
  });

  it.each([
    ["ready", "No events"],
    ["loading", "Loading …"],
    ["failed", "A calendar is not readable"],
  ] as const)("says without an event while the calendars are %s: %s", (state, text) => {
    const events = withEvent(state);
    expect(tileOf("events", homeOf(calendar("sports")), { events })).toMatchObject({
      name: "Today",
      state: text,
    });
  });

  it("waits for all calendars before it names an event", () => {
    const events = withEvent("loading", "Cup final");
    expect(tileOf("events", homeOf(calendar("sports")), { events }).state).toBe("Loading …");
  });

  it.each([
    ["3", "3 tasks open"],
    ["0", "Nothing to do"],
    ["unavailable", "Tasks not readable"],
  ])("says of a list with %s open tasks: %s", (state, text) => {
    expect(tileOf("tasks", homeOf(todos(state), calendar("sports")))).toMatchObject({
      id: "tasks",
      name: "Chores",
      state: text,
      tap: { page: TOPIC_PATHS.today },
    });
  });

  it("names several lists after Today", () => {
    const hass = homeOf(todos(), list("errands", EDITABLE));
    expect(tileOf("tasks", hass)).toMatchObject({ name: "Today", state: "6 tasks open" });
  });

  it("has the names that the user chose for Today and Security", () => {
    const names = { today: "Agenda", security: "Safety" };
    const config: FullHouseConfig = { type: "x", topics: { names } };
    const hass = homeOf(todos(), list("errands", EDITABLE), calendar("sports"), door());
    const tiles = tilesOf(["events", "tasks", "openings"], hass, { config });
    expect(tiles.map(({ name }) => name)).toEqual(["Agenda", "Agenda", "Safety"]);
  });

  it("is no button where there is no page Today", () => {
    const hass = homeOf(todos(), calendar("sports"));
    for (const tile of tilesOf(["events", "tasks"], hass, { hasPage: () => false }))
      expect(tile.tap).toBeUndefined();
  });

  it("shows the weather and opens its popup", () => {
    expect(tileOf("weather", homeOf(weather))).toEqual({
      id: "weather",
      icon: "mdi:weather-cloudy",
      name: "Weather",
      state: "4° Cloudy",
      isActive: false,
      kind: "media",
      tap: { popup: { entityId: WEATHER } },
    });
  });

  it("keeps the weather while it cannot be reached", () => {
    const hass = homeOf({ id: WEATHER, state: "unavailable" });
    expect(tileOf("weather", hass).state).toBe("Not available");
  });

  it("counts the lights and opens the list of the chip", () => {
    expect(tileOf("lights", homeOf(lamp("on")))).toMatchObject({
      name: "Lights",
      state: "1 light on",
      isActive: true,
      kind: "light",
      tap: {
        popup: {
          title: "Light on",
          icon: "mdi:lightbulb-group-outline",
          entities: [LAMP],
          kind: "light",
          allOff: true,
        },
      },
    });
  });

  it.each([
    ["openings", "pl", "Ochrona"],
    ["openings", "ru", "Охрана"],
    ["weather", "pt", "Tempo"],
    ["weather", "pt-BR", "Tempo"],
  ] as const)("has a name for %s in %s that fits on a narrow tile", (word, language, name) => {
    const hass = speaking(homeOf(door(), weather), language);
    expect(tileOf(word, hass).name).toBe(name);
  });

  it.each([
    ["pl", "Ładowanie…"],
    ["uk", "Зачекайте…"],
  ])("says in %s that it waits for a calendar in a word that fits", (language, state) => {
    const hass = speaking(homeOf(calendar("sports")), language);
    expect(tileOf("events", hass, { events: withEvent("loading") }).state).toBe(state);
  });

  it("is quiet and no button with no light on", () => {
    const tile = tileOf("lights", homeOf(lamp()));
    expect(tile).toMatchObject({ state: "All off", isActive: false });
    expect(tile.tap).toBeUndefined();
  });

  it("counts what stands open and opens the list of the chip", () => {
    expect(tileOf("openings", homeOf(door("on")))).toMatchObject({
      name: "Security",
      icon: "mdi:window-open-variant",
      state: "1 open",
      isActive: true,
      kind: "cover",
      tap: {
        popup: {
          title: "Open",
          icon: "mdi:window-open-variant",
          entities: [DOOR],
          kind: "cover",
        },
      },
    });
  });

  it("leads to Security with nothing open, where there is that page", () => {
    const hass = homeOf(door());
    expect(tileOf("openings", hass)).toMatchObject({
      state: "All closed",
      isActive: false,
      tap: { page: TOPIC_PATHS.security },
    });
    const tile = tileOf("openings", hass, { hasPage: () => false });
    expect(tile.state).toBe("All closed");
    expect(tile.tap).toBeUndefined();
  });

  it("never says that all is closed while a contact cannot be reached", () => {
    expect(tileOf("openings", homeOf(door("unavailable")))).toMatchObject({
      icon: "mdi:help-circle-outline",
      state: "1 not reachable",
      tap: { popup: { title: "Not reachable", entities: [DOOR] } },
    });
  });

  describe("with an unsure contact and Security hidden", () => {
    const config: FullHouseConfig = { type: "x", topics: { hide: ["security"] } };
    const openingsWith = (state: string): MomentTile =>
      tileOf("openings", homeOf(door(), ...fridge(state)), { config });

    it("counts one that is open and lists it", () => {
      expect(openingsWith("on")).toMatchObject({
        state: "1 open",
        isActive: true,
        tap: { popup: { title: "Open", entities: [FRIDGE] } },
      });
    });

    it("says of one that cannot be reached just that", () => {
      expect(openingsWith("unavailable")).toMatchObject({
        state: "1 not reachable",
        tap: { popup: { title: "Not reachable", entities: [FRIDGE] } },
      });
    });

    it("says all closed while it is off", () => {
      expect(openingsWith("off").state).toBe("All closed");
    });

    it("keeps the tile where it is the only contact", () => {
      for (const [state, text] of [
        ["on", "1 open"],
        ["off", "All closed"],
      ] as const)
        expect(tileOf("openings", homeOf(...fridge(state)), { config }).state).toBe(text);
    });
  });

  it("has the tiles of Today that a rule names, also while the topic is hidden", () => {
    const config: FullHouseConfig = { type: "x", topics: { hide: ["today"] } };
    const hass = homeOf(todos(), calendar("sports"));
    const context = contextOf(hass, { config, hasPage: () => false });
    const tiles = momentTiles(["events", "tasks"], context);
    expect(tiles.map(({ id, state }) => [id, state])).toEqual([
      ["events", "No events"],
      ["tasks", "3 tasks open"],
    ]);
    expect(tiles.map(({ tap }) => tap)).toEqual([undefined, undefined]);
    expect(watchedByTiles(["events", "tasks"], context)).toEqual([SPORTS, TODOS]);
  });

  it("leaves out what the user left out, also while Today is hidden", () => {
    const config: FullHouseConfig = {
      type: "x",
      hide: [SPORTS],
      topics: { hide: ["today"], leave_out: [TODOS] },
    };
    const hass = homeOf(todos(), calendar("sports"));
    expect(tilesOf(["events", "tasks"], hass, { config })).toEqual([]);
  });

  it("has no tasks for the shopping list of every home alone", () => {
    const config: FullHouseConfig = { type: "x", topics: { hide: ["today"] } };
    const hass = homeOf(list("shopping", EDITABLE, { platform: "shopping_list" }));
    expect(tilesOf(["tasks"], hass, { config })).toEqual([]);
  });

  it("keeps every tile when a window closes", () => {
    const hass = homeOf(...everything().filter(({ id }) => id !== DOOR), door("on"));
    const ids = (one: HomeAssistant): string[] => tilesOf(AUTOMATIC_TILES, one).map(({ id }) => id);
    expect(ids(hass)).toEqual(["weather", "lights", "openings", "tasks"]);
    expect(ids(withState(hass, DOOR, "off"))).toEqual(ids(hass));
  });
});

describe("the content of a choice", () => {
  const rule = { name: "Rule", when: { type: "time", start: "05:00", end: "10:00" } as const };

  it("is that of its rule", () => {
    const own = { ...rule, tiles: [LAMP] };
    expect(contentOf({ key: "0", rule: own }, contextOf(homeOf())).tiles).toEqual([LAMP]);
  });

  const otherwiseIn = (
    hass: HomeAssistant,
    otherwise?: MomentContent,
    extra: Partial<FullHouseConfig> = {},
  ): MomentContent => {
    const config: FullHouseConfig = { type: "x", moment: { otherwise }, ...extra };
    return contentOf({ key: "otherwise" }, contextOf(hass, { config }));
  };

  it("is that of otherwise when it has any", () => {
    const hass = homeOf(...everything());
    const tiles: MomentContent = { tiles: ["weather"] };
    const cards: MomentContent = { cards: [{ type: "custom:some-card" }] };
    expect(otherwiseIn(hass, tiles)).toEqual(tiles);
    expect(otherwiseIn(hass, cards)).toEqual(cards);
  });

  it.each([undefined, {}, { tiles: [] }, { cards: [] }])(
    "is chosen by the area itself with otherwise as %j",
    (otherwise) => {
      expect(otherwiseIn(homeOf(), otherwise)).toEqual({ tiles: AUTOMATIC_TILES });
    },
  );

  it.each([
    ["today", ["weather", "lights", "openings"]],
    ["security", ["weather", "lights", "tasks"]],
    ["household", ["weather", "lights", "openings", "tasks"]],
  ] as const)("does not pick the tile of the hidden topic %s by itself", (topic, tiles) => {
    const hass = homeOf(...everything());
    const hidden = { topics: { hide: [topic] } };
    expect(otherwiseIn(hass, undefined, hidden)).toEqual({ tiles });
    const otherwise: MomentContent = { tiles: ["tasks", "openings"] };
    expect(otherwiseIn(hass, otherwise, hidden)).toEqual(otherwise);
  });

  describe("of otherwise whose tiles are gone", () => {
    const gone: MomentContent = { tiles: ["light.gone", "weather"] };

    it("is chosen by the area itself", () => {
      expect(otherwiseIn(homeOf(lamp()), gone)).toEqual({ tiles: AUTOMATIC_TILES });
    });

    it("stays while one of them is there", () => {
      const partly: MomentContent = { tiles: ["light.gone", LAMP] };
      expect(otherwiseIn(homeOf(lamp()), partly)).toEqual(partly);
    });

    it.each([
      ["NOT_RUNNING", false],
      ["STARTING", false],
      ["RUNNING", true],
    ])("waits while Home Assistant is %s: %s", (state, isGone) => {
      const hass = homeOf(lamp());
      const config = { ...hass.config, state };
      const context = contextOf({ ...hass, config });
      expect(isGoneForGood(gone, context)).toBe(isGone);
      const expected = isGone ? { tiles: AUTOMATIC_TILES } : gone;
      expect(otherwiseIn({ ...hass, config }, gone)).toEqual(expected);
    });

    it("waits for the state of an entity that Home Assistant knows", () => {
      const hass = homeOf(lamp(), single("light", "late", "hall"));
      const { [LAMP]: lampState } = hass.states;
      const states = { [LAMP]: lampState! };
      const late: MomentContent = { tiles: ["light.late"] };
      expect(otherwiseIn({ ...hass, states }, late)).toEqual(late);
    });

    it("is not so while the calendars have not answered", () => {
      const hass = homeOf(lamp(), calendar("sports"));
      const config: FullHouseConfig = { type: "x", moment: { otherwise: { tiles: ["events"] } } };
      const context = contextOf(hass, { config, events: { state: "loading", events: [] } });
      expect(contentOf({ key: "otherwise" }, context)).toEqual({ tiles: ["events"] });
    });

    it("is no matter of cards or of nothing chosen", () => {
      const context = contextOf(homeOf(lamp()));
      expect(isGoneForGood({ cards: [{ type: "x" }] }, context)).toBe(false);
      expect(isGoneForGood({ tiles: [] }, context)).toBe(false);
    });
  });

  it("picks weather, lights, openings and tasks", () => {
    expect(AUTOMATIC_TILES).toEqual(["weather", "lights", "openings", "tasks"]);
  });

  it("counts with a tile that exists or with a card", () => {
    const context = contextOf(homeOf(lamp()));
    expect(hasContent({ tiles: ["weather", LAMP] }, context)).toBe(true);
    expect(hasContent({ tiles: ["weather", "light.gone"] }, context)).toBe(false);
    expect(hasContent({ cards: [{ type: "custom:some-card" }] }, context)).toBe(true);
    expect(hasContent({ cards: [] }, context)).toBe(false);
    expect(hasContent({}, context)).toBe(false);
  });
});

describe("watchedByTiles", () => {
  it("has every entity that can change a tile", () => {
    // The lock is in no room and only the topic watches it; nobody knows what the fridge is.
    const hass = homeOf(
      ...everything(),
      single("switch", "plug", "hall"),
      single("lock", "front"),
      ...fridge("off"),
    );
    const items: MomentItem[] = [...AUTOMATIC_TILES, "events", { entity: "switch.plug" }, LAMP];
    expect(watchedByTiles(items, contextOf(hass)).sort()).toEqual(
      [WEATHER, LAMP, DOOR, "lock.front", FRIDGE, TODOS, SPORTS, "switch.plug"].sort(),
    );
  });

  it("has an entity that does not exist yet, and nothing of words that are not asked for", () => {
    const hass = homeOf(...everything());
    expect(watchedByTiles(["switch.later"], contextOf(hass))).toEqual(["switch.later"]);
  });
});

describe("a lamp and its switch", () => {
  const { switchId, lampId } = PAIR;
  const paired = { config: { type: "x", light_pairs: LIGHT_PAIRS } };
  const pairHome = (on: boolean): HomeAssistant =>
    homeOf(...lampWithSwitch("hall", { on }), lamp("on"));

  it.each([switchId, lampId])("have one tile with the name of the lamp under %s", (id) => {
    expect(tileOf(id, pairHome(true), paired)).toMatchObject({
      id,
      name: "Arc lamp",
      state: "50 %",
      isActive: true,
      kind: "light",
      tap: { automatic: id },
    });
  });

  it.each([switchId, lampId])("are off and not out of reach without power under %s", (id) => {
    const tile = tileOf(id, pairHome(false), paired);
    expect(tile.isActive).toBe(false);
    expect(tile.state).not.toBe("Not available");
  });

  it("say when the lamp does not answer although it has power", () => {
    const hass = withState(pairHome(true), lampId, "unavailable");
    hass.states[switchId]!.last_changed = new Date(Date.now() - 3_600_000).toISOString();
    expect(tileOf(lampId, hass, paired)).toMatchObject({
      state: "Lamp not reachable",
      isActive: true,
    });
  });

  it("are shown once where a rule names both, in the place of the first", () => {
    const tiles = tilesOf([lampId, LAMP, { entity: switchId }], pairHome(true), paired);
    expect(tiles.map(({ id }) => id)).toEqual([lampId, LAMP]);
  });

  it("are two tiles while they are not connected", () => {
    expect(tilesOf([switchId, lampId], pairHome(true))).toHaveLength(2);
  });

  it("are content of a rule that names only the lamp", () => {
    const context = contextOf(pairHome(false), paired);
    expect(hasContent({ tiles: [lampId] }, context)).toBe(true);
    expect(isGoneForGood({ tiles: [lampId] }, context)).toBe(false);
  });

  it("count as one light", () => {
    expect(tileOf("lights", pairHome(true), paired)).toMatchObject({
      state: "2 lights on",
      tap: { popup: { entities: [LAMP, switchId] } },
    });
    expect(tileOf("lights", pairHome(false), paired)).toMatchObject({ state: "1 light on" });
  });

  it("count as off when the lamp was turned off by itself", () => {
    const hass = withState(pairHome(true), lampId, "off");
    expect(tileOf("lights", hass, paired)).toMatchObject({ state: "1 light on" });
  });

  it("are one light in what the area picks for itself", () => {
    const context = contextOf(pairHome(true), paired);
    const { tiles } = contentOf({ key: "otherwise" }, context);
    expect(momentTiles(tiles!, context)).toMatchObject([{ id: "lights", state: "2 lights on" }]);
  });
});
