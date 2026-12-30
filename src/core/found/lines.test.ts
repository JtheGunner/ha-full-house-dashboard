import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import {
  deviceNamed,
  DOORS,
  FILTER,
  linesOf,
  named,
  page,
  pageOf,
  press,
  ROBOT,
  written,
} from "../../../test/found";
import { HOMES } from "../../../test/homes";
import {
  calendar,
  contact,
  EDITABLE,
  level,
  light,
  list,
  many,
  single,
  unregistered,
} from "../../../test/homes/parts";
import { isAlone } from "./lines";

describe("the lines", () => {
  it("say why something is shown, one per device", () => {
    expect(linesOf([...ROBOT, ...DOORS])).toEqual([
      "shown: binary_sensor.front | Can stand open · Hall [leave_out]",
      "shown: binary_sensor.back | Can stand open · Hall [leave_out]",
      "shown: Robot | Cleans by itself · Has parts to replace: filter left, main brush left · Hall [leave_out]",
    ]);
  });

  describe("name a part once that tells its level in percent and as a time", () => {
    const part = (key: string, name: string, unit: string): FixtureEntity => ({
      ...level(key, "robot", "hall", { attributes: { unit_of_measurement: unit } }),
      name,
    });
    const pair = (stem: string, name: string): FixtureEntity[] => [
      part(`${stem}_time_left`, `${name} (time left)`, "h"),
      part(`${stem}_left`, name, "%"),
    ];
    const robotWith = (...parts: FixtureEntity[]): FixtureEntity[] =>
      deviceNamed("Robot", [single("vacuum", "robot", "hall"), ...parts]);
    const three = [
      ...pair("main_brush", "main brush"),
      ...pair("side_brush", "side brush"),
      ...pair("filter", "filter"),
    ];

    it("under the name of the percentage", () => {
      expect(linesOf(robotWith(...three))).toEqual([
        "shown: Robot | Cleans by itself · Has parts to replace: main brush, side brush, filter · Hall [leave_out]",
      ]);
    });

    it("and count it once among those that are not named", () => {
      const six = [
        ...three,
        ...pair("mop_pad", "mop"),
        ...pair("tank_filter", "tank filter"),
        part("strainer_time_left", "strainer", "h"),
      ];
      expect(linesOf(robotWith(...six))[0]).toContain(
        "replace: main brush, side brush, filter, mop and 2 more · Hall",
      );
    });

    it("and leave out both sensors, and bring both back", () => {
      const both = ["sensor.robot_main_brush_time_left", "sensor.robot_main_brush_left"];
      const alone = deviceNamed("Robot", pair("main_brush", "main brush"));
      const without = press(page(alone), "Robot", "leave_out");
      expect(without.config.topics).toEqual({ leave_out: both });
      expect(written(without)).toEqual([
        "left_out: Robot | Has parts to replace: main brush · Left out by you [show]",
      ]);
      const back = press(without, "Robot", "show");
      expect(back.config.topics).not.toHaveProperty("leave_out");
      expect(back.discovery.rated).toMatchObject([{ entities: both, isShown: true }]);
    });

    it("but tell two apart of which only one is left out", () => {
      const lines = linesOf(robotWith(...pair("filter", "filter")), {
        leave_out: ["sensor.robot_filter_left"],
      });
      expect(lines).toEqual([
        "shown: Robot | Cleans by itself · Has parts to replace: filter (time left) · Hall [leave_out]",
        "left_out: Robot | Has parts to replace: filter · Left out by you [show]",
      ]);
    });
  });

  it("know the page on which something really is", () => {
    const places = (entities: FixtureEntity[]): unknown[] =>
      page(entities).lines.map(({ name, place }) => `${name}: ${place}`);
    // One robot is not enough for a tile beside another, so it is on that page as well.
    expect(places([...ROBOT, ...DOORS, calendar("family")])).toEqual([
      "calendar.family: today",
      "binary_sensor.front: security",
      "binary_sensor.back: security",
      "Robot: security",
    ]);
    expect(places([...ROBOT, ...contact("front", "hall")])).toEqual([
      "binary_sensor.front: home",
      "Robot: home",
    ]);
    // Alone, it is only in its room.
    expect(places(contact("front", "hall"))).toEqual(["binary_sensor.front: undefined"]);
  });

  it("say of every calendar that events that only count are left out, unless it was chosen", () => {
    const note = "Week numbers and the like are left out";
    expect(linesOf([calendar("family")])).toEqual([
      `shown: calendar.family | Calendar · ${note} [leave_out]`,
    ]);
    expect(linesOf([calendar("family")], { show: ["calendar.family"] })).toEqual([
      "shown: calendar.family | Calendar · Chosen by you [leave_out]",
    ]);
    expect(linesOf([calendar("family")], { leave_out: ["calendar.family"] })).toEqual([
      "left_out: calendar.family | Calendar · Left out by you [show]",
    ]);
  });

  it("ask what is unsure, with an answer for each case", () => {
    const door = [single("switch", "fridge"), { ...contact("fridge")[0]!, name: "Door" }];
    const lines = linesOf([FILTER, ...door]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^unsure: Hood filter \| Is this what is left of the part/);
    expect(lines[0]).toMatch(/\[level_left, level_used, leave_out\]$/);
    expect(lines[1]).toMatch(/Is this a window or door of your home\?.* \[show, leave_out\]$/);
  });

  it("say why something is left out", () => {
    const text = (entity: FixtureEntity): string =>
      page([entity])
        .lines.map((line) => `${line.group}: ${line.text}`)
        .join();
    expect(text(list("tickets", 0))).toMatch(
      /^left_out: To-do list · You cannot both add and delete tasks/,
    );
    expect(text(calendar("days", { platform: "workday" }))).toMatch(/Only counts days/);
    const mower = [single("lawn_mower", "mower"), calendar("mower", { device: "mower" })];
    expect(page(mower).lines.at(-1)!.text).toMatch(/schedule of a device/);
    expect(text(level("filter_left", "cloud", undefined, { service: true }))).toMatch(
      /Belongs to a service/,
    );
    const many21 = many(21, (index) => calendar(`c${index}`));
    expect(page(many21).lines.at(-1)!.text).toMatch(/more than 20 of them/);
  });

  it("never speak of points or other terms of the code", () => {
    for (const home of Object.values(HOMES))
      for (const { text, group } of pageOf(home()).lines) {
        expect(text, group).not.toBe("");
        expect(text).not.toMatch(/point|score|abilit|entit|categor|undefined|\bNaN\b/i);
      }
  });

  it("list the default list with the reason why it is not enough for Today", () => {
    const shopping = named(
      list("shopping_list", EDITABLE, { platform: "shopping_list" }),
      "Shopping",
    );
    const at = page([shopping]);
    expect(written(at)[0]).toMatch(/^left_out: Shopping \| To-do list · Home Assistant sets/);
    expect(written(press(at, "Shopping", "show"))[0]).toMatch(/^shown: Shopping/);
    expect(linesOf([shopping, calendar("family")])[0]).toMatch(/^shown: Shopping/);
  });

  it("offer nothing for a topic that is hidden, for that would have no effect", () => {
    const lines = linesOf([...ROBOT, ...DOORS, FILTER], { hide: ["household"] });
    expect(lines.filter((line) => line.startsWith("shown"))).toHaveLength(2);
    expect(lines.at(-1)).toMatch(/^left_out: Household \| .*topics.* \[\]$/);
    expect(lines).toHaveLength(3);
  });

  it("offer nothing for what no topic takes, and ignore what does not exist", () => {
    const lines = linesOf([light("lamp", "hall")], {
      show: ["light.lamp", "sensor.gone"],
      leave_out: ["sensor.gone_too"],
    });
    expect(lines).toEqual([expect.stringMatching(/^left_out: light\.lamp \| .*no topic.* \[\]$/)]);
  });

  it("know people where Security shows them", () => {
    const alex = named(unregistered("person.alex", "home"), "Alex");
    expect(linesOf([alex])).toEqual([
      expect.stringMatching(/^left_out: Alex \| .*together with Security \[\]$/),
    ]);
    const at = page([alex, ...DOORS]);
    expect(written(at)).toContain("shown: Alex | Person [leave_out]");
    const without = press(at, "Alex", "leave_out");
    expect(written(without)).toContain("left_out: Alex | Person · Left out by you [show]");
    expect(written(press(without, "Alex", "show"))).toContain(
      "shown: Alex | Person · Chosen by you [leave_out]",
    );
  });
});

describe("a single device", () => {
  it("gets no topic, which the page says", () => {
    const { lines, discovery } = pageOf(HOMES.smallFlat!());
    expect(isAlone(discovery, lines)).toBe(true);
    const { lines: more, discovery: others } = page(DOORS);
    expect(isAlone(others, more)).toBe(false);
    const nothing = pageOf(HOMES.empty!());
    expect(isAlone(nothing.discovery, nothing.lines)).toBe(false);
  });

  it("is not meant by things that are only unsure", () => {
    const { lines, discovery } = page([FILTER, { ...FILTER, id: "sensor.other", device: "other" }]);
    expect(lines.map(({ group }) => group)).toEqual(["unsure", "unsure"]);
    expect(isAlone(discovery, lines)).toBe(false);
  });
});
