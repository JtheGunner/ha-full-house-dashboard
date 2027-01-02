import { describe, expect, it } from "vitest";
import type { StyleBackground } from "./background";
import {
  validateConfig,
  type FullHouseConfig,
  type MomentConfig,
  type MomentRule,
  type MomentWhen,
} from "./config";
import { connectLights, keepLightsApart } from "./light-pairs-edit";
import { addRule, changeOtherwise, changeRule, moveRule, removeRule } from "./moment/edit";
import {
  addPage,
  changeBackground,
  changePage,
  changePopup,
  changeRoom,
  changeSettings,
  hideEntities,
  hideInBar,
  leaveOutHints,
  orderBar,
  orderRooms,
  removePage,
  removePopup,
} from "./settings-edit";
import { mergeSettings } from "./settings-merge";
import { hideWeight, nameTopic } from "./topics-edit";

const type = "custom:full-house";

/** Merges, and checks what always holds: the result is valid, and saving again changes nothing. */
function merge(
  saved: FullHouseConfig,
  opened: FullHouseConfig,
  edited: FullHouseConfig,
): FullHouseConfig {
  const merged = mergeSettings(saved, opened, edited);
  expect(() => validateConfig(merged)).not.toThrow();
  expect(mergeSettings(merged, opened, edited)).toEqual(merged);
  return merged;
}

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

describe("a change that nobody else has touched", () => {
  const when: MomentWhen = { type: "time", start: "06:00", end: "09:00" };
  const full: FullHouseConfig = {
    type,
    title: "Home",
    rooms: { bath: { name: "Bath", color: "1, 2, 3" } },
    room_order: ["bath", "attic"],
    hide: ["light.a", { entity: "light.b" }],
    hints: { leave_out: ["sensor.a"] },
    topics: { names: { today: "Now" }, hide_weight: true },
    light_pairs: { "light.s": "light.l" },
    popups: { domains: { light: { title: "Lamp", sections: [] } } },
    backgrounds: { sky: { colors: ["#112233"] } },
    views: [
      { title: "One", cards: [] },
      { title: "Two", path: "two", cards: [{ type: "clock" }] },
    ],
    bar: { hide: ["two"], order: ["two", "topic-today"], home: "Start" },
    moment: {
      enabled: true,
      rules: [
        { name: "Morning", when, tiles: ["weather"] },
        { name: "Noon", when, cards: [{ type: "clock" }] },
      ],
      otherwise: { tiles: ["lights"] },
    },
  };
  const inMoment =
    (change: (moment: MomentConfig) => MomentConfig) =>
    (config: FullHouseConfig): FullHouseConfig =>
      changeSettings(config, { moment: change(config.moment!) });

  it.each<[string, (config: FullHouseConfig) => FullHouseConfig]>([
    ["title", (config) => changeSettings(config, { title: undefined, style: "sky" })],
    ["a room", (config) => changeRoom(config, "bath", { name: "", hide: true })],
    ["rooms sorted", (config) => orderRooms(config, ["attic", "bath"])],
    ["rooms by name", (config) => changeSettings(config, { room_order: undefined })],
    ["hidden devices", (config) => hideEntities(config, ["light.b", "light.c"])],
    ["no hidden devices", (config) => hideEntities(config, [])],
    ["hints", (config) => leaveOutHints(config, [])],
    ["the name of a page", (config) => nameTopic(config, "today", "")],
    ["the weight", (config) => hideWeight(config, false)],
    ["a pair", (config) => connectLights(config, "light.l", "light.x")],
    ["a released pair", (config) => keepLightsApart(config, "light.s")],
    ["a popup", (config) => changePopup(config, "domains", "light", { sections: undefined })],
    ["no popup", (config) => removePopup(config, "domains", "light")],
    ["a background", (config) => changeBackground(config, "sky", undefined)],
    ["a new page", (config) => addPage(config, "New")],
    ["a changed page", (config) => changePage(config, 0, { title: "Uno" }).config],
    ["another address", (config) => changePage(config, 1, { path: "deux" }).config],
    ["a deleted page", (config) => removePage(config, 1).config],
    ["no cards", (config) => changePage(config, 1, { cards: [] }).config],
    ["a page in the bar", (config) => hideInBar(config, "two", false)],
    ["the bar", (config) => orderBar(config, ["page-1", "topic-today", "two"], ["topic-today"])],
    ["a new rule", inMoment((moment) => addRule(moment, "date", "New").moment)],
    ["a moved rule", inMoment((moment) => moveRule(moment, 0, 1))],
    ["no rule", inMoment((moment) => removeRule(removeRule(moment, 0), 0))],
    [
      "cards instead of tiles",
      inMoment((moment) =>
        changeRule(moment, 0, { tiles: undefined, cards: [{ type: "markdown" }] }),
      ),
    ],
    ["the rest", inMoment((moment) => changeOtherwise(moment, { tiles: undefined }))],
  ])("is saved as it is: %s", (_, change) => {
    const edited = change(full);
    expect(edited).not.toEqual(full);
    expect(mergeSettings(full, full, edited)).toEqual(edited);
  });
});

describe("lists that were changed at the same time", () => {
  it("keeps what each device has hidden, and how it was written", () => {
    const opened: FullHouseConfig = { type, hide: ["light.a", "light.b"] };
    const saved: FullHouseConfig = { type, hide: [{ entity: "light.a" }, "light.b", "light.t"] };
    expect(merge(saved, opened, hideEntities(opened, ["light.a", "light.m"])).hide).toEqual([
      { entity: "light.a" },
      "light.t",
      "light.m",
    ]);
    expect(merge(saved, opened, hideEntities(opened, [])).hide).toEqual(["light.t"]);
    expect(merge({ type }, opened, hideEntities(opened, []))).toEqual({ type });
  });

  it("keeps the hints that each device has left out", () => {
    const opened: FullHouseConfig = { type };
    const merged = merge(
      leaveOutHints(opened, ["sensor.t"]),
      opened,
      leaveOutHints(opened, ["sensor.m"]),
    );
    expect(merged.hints).toEqual({ leave_out: ["sensor.t", "sensor.m"] });
  });

  it("never writes what was not changed", () => {
    const opened: FullHouseConfig = { type, hide: ["light.a"], room_order: ["bath", "attic"] };
    const saved: FullHouseConfig = { type, room_order: ["attic", "bath"] };
    expect(merge(saved, opened, { ...opened, title: "Home" })).toEqual({ ...saved, title: "Home" });
  });

  it("keeps the names that each device has given to automatic pages", () => {
    const opened: FullHouseConfig = {
      type,
      topics: { names: { media: "Media", energy: "Power" } },
    };
    const saved = nameTopic(nameTopic(opened, "environment", "Outside"), "energy", "Theirs");
    const edited = nameTopic(nameTopic(opened, "media", "Music"), "technology", "Servers");
    expect(merge(saved, opened, edited).topics).toEqual({
      names: { media: "Music", energy: "Theirs", environment: "Outside", technology: "Servers" },
    });
    expect(merge(saved, opened, nameTopic(opened, "media", "")).topics!.names).toEqual({
      energy: "Theirs",
      environment: "Outside",
    });
  });

  it("sorts an automatic page as it was saved last, without a place that was not chosen", () => {
    const opened: FullHouseConfig = { type, bar: { order: ["topic-today"] } };
    const saved = { type, bar: { order: ["topic-good-to-know", "topic-today"] } };
    const edited = { type, bar: { order: ["topic-security", "topic-today"] } };
    expect(merge(saved, opened, edited).bar).toEqual(edited.bar);
    expect(merge(saved, opened, { ...opened, title: "Home" }).bar).toEqual(saved.bar);
  });

  it("keeps what was chosen on other pages while the settings were open", () => {
    const opened: FullHouseConfig = { type, topics: { leave_out: ["sensor.a"] } };
    const saved: FullHouseConfig = {
      type,
      assumed_rooms: { device: "bath", other: false },
      topics: {
        show: ["sensor.b"],
        switchable: ["switch.a"],
        machines: { "switch.b": "cooling" },
        presence: { "person.a": "device_tracker.a" },
        owners: { device: "person.a" },
        sources: { device: "leave_out" },
        fields: { energy: "show" },
      },
    };
    const edited = hideWeight(nameTopic(opened, "media", "Music"), true);
    expect(merge(saved, opened, edited)).toEqual({
      ...saved,
      topics: { ...saved.topics, names: { media: "Music" }, hide_weight: true },
    });
  });

  it("uses the order of rooms that was saved last, with new ones beside their neighbour", () => {
    const opened: FullHouseConfig = { type, room_order: ["bath", "kitchen"] };
    const saved: FullHouseConfig = { type, room_order: ["bath", "attic", "kitchen"] };
    expect(merge(saved, opened, orderRooms(opened, ["kitchen", "bath"])).room_order).toEqual([
      "kitchen",
      "bath",
      "attic",
    ]);
    expect(merge(saved, { type }, orderRooms({ type }, ["kitchen", "bath"])).room_order).toEqual([
      "kitchen",
      "bath",
      "attic",
    ]);
    expect(merge(saved, opened, { type })).toEqual({ type });
  });

  it("repairs a list that somebody has damaged by hand only with a change there", () => {
    const opened: FullHouseConfig = { type, hide: ["light.a"] };
    const saved = { type, hide: "light.t" } as unknown as FullHouseConfig;
    expect(mergeSettings(saved, opened, { ...opened, title: "Home" }).hide).toBe("light.t");
    expect(mergeSettings(saved, opened, hideEntities(opened, ["light.a", "light.m"])).hide).toEqual(
      ["light.a", "light.m"],
    );
  });

  it("keeps each light in one pair, the one that was connected last", () => {
    const opened: FullHouseConfig = { type, light_pairs: { "light.s": "light.l" } };
    const saved = connectLights(connectLights(opened, "light.t", "light.x"), "light.u", "light.y");
    const edited = connectLights(opened, "light.m", "light.x");
    expect(merge(saved, opened, edited).light_pairs).toEqual({
      "light.s": "light.l",
      "light.u": "light.y",
      "light.m": "light.x",
    });
  });

  it("keeps a popup that was changed on one device and removed on the other", () => {
    const opened: FullHouseConfig = {
      type,
      popups: { entities: { "light.a": { title: "Old", sections: ["controls"] } } },
    };
    const removed = removePopup(opened, "entities", "light.a");
    const changed = changePopup(opened, "entities", "light.a", { sections: ["history"] });
    expect(merge(changed, opened, removed)).toEqual(changed);
    expect(merge(removed, opened, changed)).toEqual(changed);
    const reset = changePopup(opened, "entities", "light.a", { sections: undefined });
    expect(merge(changed, opened, reset)).toEqual(changed);
  });
});

describe("rules of the moment area that were changed at the same time", () => {
  const rule = (name: string, hour = 6, more: Partial<MomentRule> = {}): MomentRule => ({
    name,
    when: { type: "time", start: `0${hour}:00`, end: "12:00" },
    tiles: ["weather"],
    ...more,
  });
  const of = (...rules: MomentRule[]): FullHouseConfig => ({ type, moment: { rules } });
  const [a, b, c] = [rule("A", 1), rule("B", 2), rule("C", 3)] as const;

  it.each<[string, MomentRule[], MomentRule[], MomentRule[], MomentRule[]]>([
    ["each adds one", [a, rule("T")], [a], [a, rule("M")], [a, rule("T"), rule("M")]],
    [
      "each adds one of the same name",
      [rule("N", 1)],
      [],
      [rule("N", 2)],
      [rule("N", 1), rule("N", 2)],
    ],
    ["both add the same", [a, b], [a], [a, b], [a, b]],
    ["sorted here, added there", [a, rule("T"), b], [a, b], [b, a], [b, a, rule("T")]],
    ["changed there, moved here", [rule("A", 5), b], [a, b], [b, a], [b, rule("A", 5)]],
    ["changed there, removed here", [rule("A", 5), b], [a, b], [b], [rule("A", 5), b]],
    ["removed there, changed here", [b], [a, b], [rule("A", 5), b], [rule("A", 5), b]],
    ["removed there, not touched here", [b, c], [a, b, c], [a, c, b], [c, b]],
    [
      "renamed here, other tiles there",
      [rule("A", 1, { tiles: ["weather", "lights"] }), b],
      [a, b],
      [rule("Z", 1), b],
      [rule("Z", 1, { tiles: ["weather", "lights"] }), b],
    ],
    ["the time on both sides", [rule("A", 5)], [a], [rule("A", 7)], [rule("A", 7)]],
    [
      "tiles on both sides",
      [rule("A", 1, { tiles: ["weather", "events"] })],
      [a],
      [rule("A", 1, { tiles: ["weather", "tasks"] })],
      [rule("A", 1, { tiles: ["weather", "events", "tasks"] })],
    ],
  ])("%s", (_, saved, opened, edited, expected) => {
    expect(merge(of(...saved), of(...opened), of(...edited)).moment!.rules).toEqual(expected);
  });

  it("never mixes tiles and cards, nor the parts of two times", () => {
    const cards = [{ type: "clock" }];
    const withCards = rule("A", 1, { tiles: undefined, cards });
    const withTiles = rule("A", 1, { tiles: ["weather", "tasks"] });
    expect(merge(of(withCards), of(a), of(withTiles)).moment!.rules).toEqual([withTiles]);
    expect(merge(of(withTiles), of(a), of(withCards)).moment!.rules).toEqual([withCards]);
    const date = rule("A", 1, { when: { type: "date", from: "12-24", to: "12-26" } });
    expect(merge(of(rule("A", 5)), of(a), of(date)).moment!.rules).toEqual([date]);
  });

  it("keeps the tiles that each device has added for the rest of the time", () => {
    const otherwise = (...tiles: string[]): FullHouseConfig => ({
      type,
      moment: { otherwise: { tiles } },
    });
    expect(
      merge(
        otherwise("light.a", "light.t"),
        otherwise("light.a", "light.b"),
        otherwise("light.a", "light.b", "light.m"),
      ).moment,
    ).toEqual({ otherwise: { tiles: ["light.a", "light.t", "light.m"] } });
  });
});
