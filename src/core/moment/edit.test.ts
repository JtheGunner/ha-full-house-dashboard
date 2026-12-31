import { describe, expect, it } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../../test/fixture";
import {
  calendar,
  contact,
  detector,
  EDITABLE,
  light,
  list,
  machine,
  many,
  single,
  vacuum,
} from "../../../test/homes/parts";
import {
  validateConfig,
  type FullHouseConfig,
  type MomentConfig,
  type MomentItem,
  type MomentRule,
} from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import {
  addRule,
  changeKind,
  changeMoment,
  changeOtherwise,
  changeRule,
  changeWhen,
  moveRule,
  removeRule,
  suggestRules,
  withSuggestions,
} from "./edit";

const rule = (name: string, extra: Partial<MomentRule> = {}): MomentRule => ({
  name,
  when: { type: "time", start: "08:00", end: "12:00" },
  ...extra,
});
const MOMENT: MomentConfig = { enabled: true, rules: [rule("A"), rule("B")] };
const names = ({ rules }: MomentConfig): string[] => (rules ?? []).map(({ name }) => name);

describe("a new rule", () => {
  it("by time comes last, for the morning", () => {
    const { moment, index } = addRule(MOMENT, "time", "New rule");
    expect(index).toBe(2);
    expect(moment.rules![2]).toEqual(rule("New rule"));
    expect(moment.enabled).toBe(true);
  });

  it("by date comes first, for today in every year", () => {
    const { moment, index } = addRule(MOMENT, "date", "New rule", undefined, "2026-12-30");
    expect(index).toBe(0);
    expect(moment.rules![0]!.when).toEqual({ type: "date", from: "12-30", to: "12-30" });
    expect(addRule({}, "date", "New rule").moment.rules![0]!.when).toMatchObject({
      from: expect.stringMatching(/^\d\d-\d\d$/),
    });
  });

  it("by calendar comes first, with half an hour before and after", () => {
    const { moment, index } = addRule(MOMENT, "calendar", "New rule", "calendar.sports");
    expect(index).toBe(0);
    expect(names(moment)).toEqual(["New rule", "A", "B"]);
    expect(moment.rules![0]!.when).toEqual({
      type: "calendar",
      calendar: "calendar.sports",
      before: 30,
      after: 30,
    });
  });
});

describe("changing the area", () => {
  it("stores neither what is off nor the usual height", () => {
    expect(changeMoment(MOMENT, { height: "large" }).height).toBe("large");
    const next = changeMoment({ ...MOMENT, height: "large" }, { height: "medium", enabled: false });
    expect(next).toEqual({ rules: MOMENT.rules });
    expect(changeMoment({ enabled: true }, { enabled: false })).toEqual({});
  });

  it("changes one rule and leaves the settings before as they were", () => {
    const next = changeRule(MOMENT, 1, { icon: "mdi:star", tiles: ["weather"] });
    expect(next.rules).toEqual([rule("A"), rule("B", { icon: "mdi:star", tiles: ["weather"] })]);
    expect(changeRule(next, 1, { icon: "", tiles: [] })).toEqual(MOMENT);
    expect(MOMENT.rules).toEqual([rule("A"), rule("B")]);
  });

  it("keeps an empty name, so that the message can say what is missing", () => {
    expect(changeRule(MOMENT, 0, { name: "" }).rules![0]!.name).toBe("");
  });

  it("stores the days of the week in their order, and none for all or no days", () => {
    const daysOf = (weekdays: string[]): unknown =>
      changeWhen(MOMENT, 0, { weekdays }).rules![0]!.when;
    expect(daysOf(["sun", "mon"])).toMatchObject({ weekdays: ["mon", "sun"] });
    expect(daysOf([])).toEqual(rule("A").when);
    expect(daysOf(["tue", "mon", "wed", "sun", "thu", "fri", "sat"])).toEqual(rule("A").when);
  });

  it("drops an empty search but keeps no minutes at all", () => {
    const { moment } = addRule({}, "calendar", "Match", "calendar.sports");
    const next = changeWhen(moment, 0, { search: "", before: 0, after: undefined });
    expect(next.rules![0]!.when).toEqual({
      type: "calendar",
      calendar: "calendar.sports",
      before: 0,
    });
  });

  it("changes the kind of a rule in its place, and nothing else about it", () => {
    const rules = [rule("A"), rule("B", { icon: "mdi:star", tiles: ["weather"] })];
    const next = changeKind({ rules }, 1, "calendar", "calendar.sports");
    expect(next.rules![1]).toEqual({
      ...rules[1],
      when: { type: "calendar", calendar: "calendar.sports", before: 30, after: 30 },
    });
    expect(changeKind({ rules }, 1, "time")).toEqual({ rules });
  });

  it("moves and removes rules", () => {
    expect(names(moveRule(MOMENT, 0, 1))).toEqual(["B", "A"]);
    expect(names(removeRule(MOMENT, 0))).toEqual(["B"]);
    expect(removeRule(removeRule(MOMENT, 0), 0)).toEqual({ enabled: true });
  });

  it("keeps what is shown otherwise only while there is something", () => {
    const next = changeOtherwise(MOMENT, { tiles: ["weather"] });
    expect(next.otherwise).toEqual({ tiles: ["weather"] });
    expect(changeOtherwise(next, { tiles: [], cards: undefined })).toEqual(MOMENT);
  });
});

const AREAS = { bath: "Bath", living: "Living" };
const scene = (name: string, extra: Partial<FixtureEntity> = {}): FixtureEntity => ({
  id: `scene.${name}`,
  ...extra,
});
const weather: FixtureEntity = { id: "weather.home", state: "sunny" };
const television = single("media_player", "screen", "living", {
  attributes: { device_class: "tv" },
});
const HOME: FixtureEntity[] = [
  calendar("family"),
  list("chores", EDITABLE),
  weather,
  single("cover", "blind", "living"),
  light("sofa", "living"),
  single("media_player", "radio", "living"),
  television,
  single("climate", "heating_bath", "bath"),
  single("climate", "heating", "living"),
  ...machine("washer", "home_connect", "bath"),
  ...vacuum("robot", "living"),
  ...contact("patio", "living"),
  single("lock", "front", "bath"),
  scene("away"),
  scene("cosy", { area: "living" }),
  scene("secret", { hidden: true }),
  scene("setting", { category: "config" }),
];

function suggested(
  entities: FixtureEntity[],
  extra: Partial<FullHouseConfig> = {},
  language = "en",
): MomentRule[] {
  const hass = fixtureHass(AREAS, entities, language);
  const config: FullHouseConfig = { type: "x", ...extra };
  const home = buildHome(hass, config);
  const rules = suggestRules(hass, config, home, discoveryOf(hass, config, home));
  expect(() => validateConfig({ ...config, moment: { rules } })).not.toThrow();
  return rules;
}
const tilesOf = (...home: Parameters<typeof suggested>): MomentItem[][] =>
  suggested(...home).map(({ tiles }) => tiles!);

describe("suggestions", () => {
  it("are three rules that cover the day", () => {
    expect(suggested(HOME).map(({ name, when }) => ({ name, when }))).toEqual([
      { name: "Morning", when: { type: "time", start: "05:00", end: "10:00" } },
      { name: "Day", when: { type: "time", start: "10:00", end: "18:00" } },
      { name: "Evening", when: { type: "time", start: "18:00", end: "05:00" } },
    ]);
    expect(suggested(HOME, {}, "de").map(({ name }) => name)).toEqual(["Morgen", "Tag", "Abend"]);
  });

  it("have what the home has, in a fixed order, the main room first", () => {
    expect(tilesOf(HOME)).toEqual([
      ["events", "weather", "cover.blind", "light.sofa"],
      [
        "tasks",
        "sensor.washer",
        "vacuum.robot",
        "openings",
        "climate.heating",
        "climate.heating_bath",
      ],
      ["light.sofa", "media_player.screen", "openings", "lock.front", "scene.cosy", "scene.away"],
    ]);
  });

  it("take the main room from the order of the user", () => {
    const entities = [...HOME, light("mirror", "bath")];
    const [morning] = tilesOf(entities, { room_order: ["bath", "living"] });
    expect(morning).toEqual(["events", "weather", "light.mirror"]);
  });

  it("take a player for the television where none says that it is one", () => {
    const [, , evening] = tilesOf(HOME.filter((entity) => entity !== television));
    expect(evening).toContain("media_player.radio");
  });

  it("have two devices of a kind at most, so that there is room for the others", () => {
    const lights = many(8, (index) => light(`lamp_${index}`, "living"));
    const covers = many(3, (index) => single("cover", `awning_${index}`, "living"));
    const [morning, , evening] = tilesOf([...HOME, ...lights, ...covers]);
    expect(morning).toEqual([
      "events",
      "weather",
      "cover.awning_1",
      "cover.awning_2",
      "light.lamp_1",
      "light.lamp_2",
    ]);
    expect(evening).toEqual([
      "light.lamp_1",
      "light.lamp_2",
      "media_player.screen",
      "openings",
      "lock.front",
      "scene.cosy",
    ]);
  });

  it("have one television, and count only what may be suggested", () => {
    const second = { ...television, id: "media_player.projector", device: "projector" };
    const lights = many(3, (index) => light(`lamp_${index}`, "living"));
    const [, , evening] = tilesOf([...HOME, second, ...lights], { hide: ["light.lamp_1"] });
    expect(evening!.slice(0, 4)).toEqual([
      "light.lamp_2",
      "light.lamp_3",
      "media_player.projector",
      "openings",
    ]);
  });

  it("have six tiles at most", () => {
    const more = [
      ...machine("dryer", "home_connect", "bath"),
      ...machine("dishwasher", "home_connect", "living"),
      ...vacuum("mop", "bath"),
    ];
    const [, day] = tilesOf([...HOME, ...more]);
    expect(day).toHaveLength(6);
    expect(day!.at(-1)).toBe("openings");
  });

  it("never have what is hidden or left out", () => {
    const hide = ["light.sofa", "scene.cosy", "climate.heating", "lock.front"];
    const topics = { leave_out: ["vacuum.robot", "sensor.washer", "cover.blind"] };
    const tiles = tilesOf(HOME, { hide, topics }).flat();
    for (const id of [...hide, ...topics.leave_out, "scene.secret", "scene.setting"])
      expect(tiles).not.toContain(id);
    expect(tiles).toContain("scene.away");
  });

  it("have nothing of a hidden room", () => {
    const tiles = tilesOf(HOME, { rooms: { bath: { hide: true } } }).flat();
    for (const id of ["sensor.washer", "lock.front", "climate.heating_bath"])
      expect(tiles).not.toContain(id);
    expect(tiles).toContain("vacuum.robot");
    const others = tilesOf(HOME, { rooms: { living: { hide: true } } }).flat();
    for (const id of ["vacuum.robot", "scene.cosy"]) expect(others).not.toContain(id);
    expect(others).toContain("sensor.washer");
  });

  it("leave out the words of a hidden topic, and its devices", () => {
    const tiles = tilesOf(HOME, { topics: { hide: ["today", "security", "household"] } }).flat();
    for (const id of ["events", "tasks", "openings", "sensor.washer"])
      expect(tiles).not.toContain(id);
    expect(tiles).toContain("weather");
  });

  it("have a lock that is in no room", () => {
    const doors = [single("lock", "gate"), detector("door", "back")];
    expect(tilesOf(doors)[2]).toEqual(["openings", "lock.gate"]);
  });

  it("are the lights where the home has nothing else", () => {
    expect(tilesOf([])).toEqual([["lights"], ["lights"], ["lights"]]);
  });

  describe("with a lamp and its switch", () => {
    const { switchId, lampId } = PAIR;
    const entities = [...lampWithSwitch("living"), light("window", "living")];
    const lightsOf = (extra: Partial<FullHouseConfig>): MomentItem[][] => {
      const [morning, , evening] = tilesOf(entities, extra);
      return [morning!, evening!];
    };

    it("have both as one, which leaves room for another light", () => {
      const both = [switchId, "light.window"];
      expect(lightsOf({ light_pairs: LIGHT_PAIRS })).toEqual([both, both]);
    });

    it("have them as two while they are not connected", () => {
      const both = [lampId, switchId];
      expect(lightsOf({})).toEqual([both, both]);
    });

    it.each([switchId, lampId])("have neither when %s is left out", (id) => {
      const extra = { light_pairs: LIGHT_PAIRS, topics: { leave_out: [id] } };
      expect(lightsOf(extra)).toEqual([["light.window"], ["light.window"]]);
    });
  });

  it("come last, and not twice", () => {
    const rules = suggested(HOME);
    const first = withSuggestions(MOMENT, rules);
    expect(first.added).toEqual(["Morning", "Day", "Evening"]);
    expect(names(first.moment)).toEqual(["A", "B", "Morning", "Day", "Evening"]);
    expect(withSuggestions(first.moment, rules)).toEqual({ moment: first.moment, added: [] });
  });

  it("leave a rule of the same name and kind alone, but not one of another kind", () => {
    const own = rule("Morning", { tiles: ["weather"] });
    const { moment, added } = withSuggestions({ rules: [own] }, suggested(HOME));
    expect(added).toEqual(["Day", "Evening"]);
    expect(moment.rules![0]).toEqual(own);
    const date = rule("Morning", { when: { type: "date", from: "12-24", to: "12-24" } });
    expect(withSuggestions({ rules: [date] }, suggested(HOME)).added).toHaveLength(3);
  });
});
