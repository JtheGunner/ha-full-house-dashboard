import { describe, expect, it } from "vitest";
import { car, dog } from "../../../test/companions";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import {
  configOf,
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
  machine,
  many,
  single,
  socket,
} from "../../../test/homes/parts";
import { checksWith, JUMPY, person, STEADY, template, tracker } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import { foundIn, isAlone } from "./lines";

describe("the lines", () => {
  it("say where a default list goes by the name of Today", () => {
    const shoppingList = list("shopping_list", EDITABLE, { platform: "shopping_list" });
    expect(linesOf([shoppingList], { names: { today: "Agenda" } }).join()).toContain(
      "It appears in Agenda as soon as",
    );
  });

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

  it("name vehicles and animals beside the people, and let the user leave them out", () => {
    const lines = (topics?: TopicsConfig): string[] =>
      linesOf([person("ada", "home"), ...car(), ...dog()], topics).filter((line) =>
        /Roadster|Rex/.test(line),
      );
    expect(lines()).toMatchInlineSnapshot(`
      [
        "shown: Roadster | Vehicle [leave_out]",
        "shown: Rex | Animal [leave_out]",
      ]
    `);
    expect(lines({ leave_out: ["device_tracker.rex"] })).toMatchInlineSnapshot(`
      [
        "shown: Roadster | Vehicle [leave_out]",
        "left_out: Rex | Animal · Left out by you [show]",
      ]
    `);
  });

  describe("of people", () => {
    const ada = [
      person("ada", "home", ["phone", "wifi"], "wifi"),
      tracker("phone", "not_home", { type: "gps" }),
      tracker("wifi", "home"),
    ];
    const sources = "Automatic*, Person in Home Assistant, Phone, Wifi";
    const adaIn = (entities: FixtureEntity[], checks = {}, topics?: TopicsConfig): string =>
      written(pageOf(fixtureHass({}, entities), configOf(topics), checksWith(checks)))
        .find((line) => line.includes(": Ada |"))!
        .replace("found_presence_automatic", "Automatic");

    it("name the source and why it is believed, whatever topics there are", () => {
      const used = { "device_tracker.wifi": { changes: 16, days: 7, automations: 1 } };
      const checks = { ...used, "device_tracker.phone": JUMPY, "person.ada": JUMPY };
      const text =
        "Person · Source: Wifi · Used by an automation or a helper · " +
        "Person in Home Assistant: changes too often, 46 times in 7 days · " +
        "Phone: changes too often, 46 times in 7 days";
      const line = `shown: Ada | ${text} [${sources}, leave_out]`;
      expect(adaIn(ada, checks)).toBe(line);
      expect(adaIn([...ada, ...DOORS], checks)).toBe(line);
      expect(adaIn([...ada, ...DOORS], checks, { hide: ["security"] })).toBe(line);
      expect(page(ada).lines.map(({ place }) => place)).toEqual(["people"]);
    });

    it.each([
      ["one tracker that nothing uses", STEADY, "Steady, changes in 7 days: 12"],
      ["a refused question for its use", { changes: 1, days: 7 }, "Steady, changes in 7 days: 1"],
    ])("give a reason for %s", (_, check, reason) => {
      const one = [person("ada", "home", ["wifi"], "wifi"), tracker("wifi", "home")];
      const checks = { "person.ada": check, "device_tracker.wifi": check };
      const source = "Person · Source: Person in Home Assistant";
      expect(adaIn(one, checks)).toContain(`| ${source} · ${reason} [`);
      expect(adaIn([person("ada", "home")], checks)).toContain(`| ${source} · ${reason} [`);
    });

    it("give the agreement of several trackers as the reason, not of one that is left aside", () => {
      const agreeing = [ada[0]!, tracker("phone", "home", { type: "gps" }), ada[2]!];
      const source = "Person · Source: Person in Home Assistant";
      expect(adaIn(agreeing)).toContain(`| ${source} · The reliable sources agree [`);
      expect(adaIn(agreeing, { "device_tracker.phone": JUMPY })).toContain(
        `| ${source} · Steady, changes in 7 days: 12 · Phone: changes too often`,
      );
      const german = pageOf(fixtureHass({}, agreeing, "de")).lines[0]!;
      expect(german.text).toMatch(/ · Die verlässlichen Quellen stimmen überein$/);
      const alone = pageOf(fixtureHass({}, [person("ada", "home")], "de")).lines[0]!;
      expect(alone.text).toMatch(/ · Beständig, Wechsel in 7 Tagen: 12$/);
    });

    it("keep the space for every reason", () => {
      for (const [language, reasons] of [
        ["en", ["The reliable sources agree", "Steady, changes in 7 days: 12"]],
        ["de", ["Die verlässlichen Quellen stimmen überein", "Beständig, Wechsel in 7 Tagen: 12"]],
      ] as const) {
        const { longest } = pageOf(fixtureHass({}, ada, language)).lines[0]!;
        const head = longest!.split(" · ").slice(1, 3).join(" · ");
        for (const reason of reasons)
          expect(head.length).toBeGreaterThanOrEqual(
            `${language === "de" ? "Quelle" : "Source"}: Person in Home Assistant · ${reason}`
              .length,
          );
      }
    });

    it("say why nothing is sure", () => {
      expect(adaIn(ada)).toContain(
        "Not sure, the sources contradict each other · Person in Home Assistant: at home · " +
          "Phone: away · Wifi: at home [",
      );
      expect(adaIn([person("ada", "home")], { "person.ada": {} })).toContain(
        "Not sure · Person in Home Assistant: less than two days of history [",
      );
      expect(adaIn(ada, { "person.ada": undefined })).toContain("The sources are being checked [");
    });

    it("let the user choose a source, take that back and leave the person out", () => {
      const at = page(ada);
      const chosen = press(at, "Ada", "Phone");
      expect(chosen.config.topics).toEqual({ presence: { "person.ada": "device_tracker.phone" } });
      expect(written(chosen)).toEqual([
        "shown: Ada | Person · Source: Phone · Chosen by you " +
          "[found_presence_automatic, Person in Home Assistant, Phone*, Wifi, leave_out]",
      ]);
      expect(press(chosen, "Ada", "found_presence_automatic").config.topics).toBeUndefined();
      const without = press(chosen, "Ada", "leave_out");
      expect(written(without)).toEqual([
        "left_out: Ada | Person · Left out by you " +
          "[found_presence_automatic-, Person in Home Assistant-, Phone-, Wifi-, show]",
      ]);
      // The source is still the chosen one then.
      expect(press(without, "Ada", "show").config).toEqual(chosen.config);
    });

    it("list a source that only the code names, and tell apart what has the same name", () => {
      const twin = named(tracker("other", "home"), "Wifi");
      const at = page([person("ada", "home", ["wifi", "other"]), ada[2]!, twin], {
        presence: { "person.ada": "input_boolean.ada" },
      });
      expect(at.lines[0]!.subject!.options!.map(({ name }) => name)).toEqual([
        "Person in Home Assistant",
        "Wifi (device_tracker.wifi)",
        "Wifi (device_tracker.other)",
        "input_boolean.ada",
      ]);
      expect(at.lines[0]!.text).toBe(
        "Person · Not sure · Chosen by you · input_boolean.ada: says nothing right now",
      );
    });

    it("ask for whom a helper speaks, and take the answer back", () => {
      const at = page([person("ada", "home"), person("ben", "home"), template("somebody", "on")]);
      expect(written(at)[2]).toMatch(
        /^unsure: Somebody \| This helper .* \[Ada, Ben, leave_out\]$/,
      );
      const ben = press(at, "Somebody", "Ben");
      expect(ben.config.topics).toEqual({ presence: { "person.ben": "binary_sensor.somebody" } });
      expect(ben.lines.map(({ name }) => name)).toEqual(["Ada", "Ben"]);
      const none = press(at, "Somebody", "leave_out");
      expect(written(none)[2]).toBe("left_out: Somebody | Left out by you [Ada, Ben, leave_out*]");
      expect(press(none, "Somebody", "Ada").config.topics).toEqual({
        presence: { "person.ada": "binary_sensor.somebody" },
      });
    });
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

it("names the assumed room of a protected socket", () => {
  const hass = fixtureHass({ kitchen: "Kitchen" }, [
    ...machine("washer", "miele", "kitchen"),
    ...socket("plug"),
    single("binary_sensor", "motion", "kitchen"),
  ]);
  const config = configOf();
  const beside = {
    a: "switch.plug",
    b: "binary_sensor.motion",
    confidence: 1,
    shown: true,
    isSure: true,
  };
  const home = buildHome(hass, config, [{ relation: "same_room", ...beside }]);
  const lines = foundIn(hass, config, discoveryOf(hass, config, home), checksWith());
  expect(lines.find(({ key }) => key === "socket switch.plug")?.text).toContain("Kitchen");
});
