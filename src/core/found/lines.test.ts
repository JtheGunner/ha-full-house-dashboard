import { describe, expect, it } from "vitest";
import { HOMES } from "../../../test/homes";
import { largeHome } from "../../../test/homes/large-home";
import {
  calendar,
  contact,
  EDITABLE,
  level,
  light,
  list,
  many,
  single,
  socket,
  unregistered,
  vacuum,
} from "../../../test/homes/parts";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { discoveryOf, type Discovery } from "../discovery/discovery";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { choicesOf, foundIn, isAlone, restOf, stateOf, type FoundLine } from "./lines";

const AREAS = { hall: "Hall", kitchen: "Kitchen" };
const configOf = (topics?: TopicsConfig): FullHouseConfig => ({
  type: "custom:full-house",
  ...(topics && { topics }),
});

interface Page {
  hass: HomeAssistant;
  config: FullHouseConfig;
  discovery: Discovery;
  lines: FoundLine[];
}
function pageOf(hass: HomeAssistant, config = configOf()): Page {
  const discovery = discoveryOf(hass, config, buildHome(hass, config));
  return { hass, config, discovery, lines: foundIn(hass, config, discovery) };
}
const page = (entities: FixtureEntity[], topics?: TopicsConfig): Page =>
  pageOf(fixtureHass(AREAS, entities), configOf(topics));

const buttons = ({ hass, config, discovery }: Page, line: FoundLine): string[] =>
  line.subject
    ? choicesOf(line.subject, stateOf(hass, config, discovery, line.subject)).map(
        ({ label, isPressed, isDisabled }) =>
          `${label}${isPressed ? "*" : ""}${isDisabled ? "-" : ""}`,
      )
    : [];
/** One text per line: its group, name, text and buttons; a star marks what is chosen. */
const written = (at: Page): string[] =>
  at.lines.map(
    (line) => `${line.group}: ${line.name} | ${line.text} [${buttons(at, line).join(", ")}]`,
  );
const linesOf = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  written(page(entities, topics));

const named = (entity: FixtureEntity, name: string): FixtureEntity => ({
  ...entity,
  attributes: { ...entity.attributes, friendly_name: name },
});
const deviceNamed = (name: string, entities: FixtureEntity[]): FixtureEntity[] =>
  entities.map((entity) => ({ ...entity, deviceName: name }));
const ROBOT = deviceNamed(
  "Robot",
  vacuum("robot", "hall").map((part) => ({ ...part, name: part.key?.replaceAll("_", " ") })),
);
const FILTER = named(level("filter", "hood", "kitchen"), "Hood filter");
const DOORS = ["front", "back"].flatMap((name) => contact(name, "hall"));

/** What pressing a button makes of the page. */
function press(at: Page, name: string, label: string): Page {
  const { subject } = at.lines.find((line) => line.name === name)!;
  const state = stateOf(at.hass, at.config, at.discovery, subject!);
  const choice = choicesOf(subject!, state).find((item) => item.label === label)!;
  return pageOf(at.hass, choice.change(at.config));
}

describe("the lines", () => {
  it("say why something is shown, one per device", () => {
    expect(linesOf([...ROBOT, ...DOORS])).toEqual([
      "shown: binary_sensor.front | Can stand open · Hall [leave_out]",
      "shown: binary_sensor.back | Can stand open · Hall [leave_out]",
      "shown: Robot | Cleans by itself · Has parts to replace: filter left, main brush left · Hall [leave_out]",
    ]);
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
      /^left_out: To-do list · You cannot add or delete tasks/,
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

describe("a choice", () => {
  it("leaves a whole device out and brings exactly that back", () => {
    const at = page([...ROBOT, ...DOORS]);
    const without = press(at, "Robot", "leave_out");
    expect(without.config.topics).toEqual({ leave_out: ["vacuum.robot"] });
    expect(written(without).filter((line) => line.includes("Robot"))).toEqual([
      "left_out: Robot | Cleans by itself · Left out by you [show]",
    ]);
    const back = press(without, "Robot", "show");
    expect(back.config.topics).toEqual({ show: ["vacuum.robot"] });
    expect(back.lines.find(({ name }) => name === "Robot")!.text).toMatch(/filter left, main/);
  });

  it("knows a device of which only a part was left out", () => {
    const at = page([...ROBOT, ...DOORS], { leave_out: ["sensor.robot_filter_left"] });
    expect(written(at).filter((line) => line.includes("Robot"))).toEqual([
      "shown: Robot | Cleans by itself · Has parts to replace: main brush left · Hall [leave_out]",
      "left_out: Robot | Has parts to replace: filter left · Left out by you [show]",
    ]);
    const back = written(
      pageOf(
        at.hass,
        choicesOf(at.lines.at(-1)!.subject!, { is: "left_out" })[0]!.change(at.config),
      ),
    ).filter((line) => line.includes("Robot"));
    expect(back).toEqual([
      expect.stringMatching(/^shown: Robot .* replace: filter left, main brush left · Hall/),
    ]);
  });

  it("leaves out every contact of a device that has several", () => {
    const pair = deviceNamed("Pair", [
      ...contact("pair", "hall"),
      { ...contact("pair", "hall")[0]!, id: "binary_sensor.pair_2" },
    ]);
    const without = press(page([...pair, ...DOORS]), "Pair", "leave_out");
    expect(without.config.topics!.leave_out).toEqual([
      "binary_sensor.pair",
      "binary_sensor.pair_2",
    ]);
  });

  it("answers a question, and can answer it otherwise afterwards", () => {
    const at = page([FILTER, single("plant", "fern"), single("plant", "palm")]);
    const used = press(at, "Hood filter", "level_used");
    expect(used.config.topics).toEqual({
      show: ["sensor.hood_filter"],
      used: ["sensor.hood_filter"],
    });
    expect(written(used)).toContain(
      "shown: Hood filter | Part to replace · Read as what is used up · Kitchen [level_left, level_used*, leave_out]",
    );
    const left = press(used, "Hood filter", "level_left");
    expect(left.config.topics).toEqual({ show: ["sensor.hood_filter"] });
    const dismissed = press(at, "Hood filter", "leave_out");
    expect(written(dismissed).at(-1)).toBe(
      "left_out: Hood filter | Left out by you [level_left, level_used, leave_out*]",
    );
    const again = written(press(dismissed, "Hood filter", "level_left"));
    expect(again.join("\n")).toMatch(
      /shown: Hood filter .* \[level_left\*, level_used, leave_out\]/,
    );
  });

  it("gives a socket its switch and offers the way back", () => {
    const machines = [
      ...deviceNamed("Oven", [
        {
          id: "sensor.oven",
          device: "oven",
          area: "kitchen",
          attributes: { device_class: "enum", options: ["off", "running", "finished"] },
        },
        level("progress", "oven", "kitchen", { category: undefined }),
      ]),
    ];
    const at = page([...machines, ...socket("coffee", "kitchen")]);
    expect(written(at)).toContain(
      "sockets: switch.coffee | No switch on its card · Kitchen [switch_on_card]",
    );
    const given = press(at, "switch.coffee", "switch_on_card");
    expect(given.config.topics).toEqual({ switchable: ["switch.coffee"] });
    expect(written(given)).toContain(
      "sockets: switch.coffee | Switch on its card · Kitchen [no_switch_on_card]",
    );
    expect(press(given, "switch.coffee", "no_switch_on_card").config.topics).toBeUndefined();
  });

  it("has no button without effect for what goes with a device that is left out", () => {
    const robot = [
      ...ROBOT,
      { ...level("filter", "robot", "hall"), id: "sensor.robot_x", deviceName: "Robot" },
    ];
    const at = page([...robot, ...DOORS]);
    const question = at.lines.find(({ group }) => group === "unsure")!.subject!;
    const without = press(at, "Robot", "leave_out");
    expect(without.lines.some(({ group }) => group === "unsure")).toBe(false);
    const state = stateOf(without.hass, without.config, without.discovery, question);
    expect(state).toEqual({ is: "taken" });
    expect(choicesOf(question, state).every(({ isDisabled }) => isDisabled)).toBe(true);
  });
});

/** Every button of every line does what it says, in every home. */
describe.each(Object.keys(HOMES))("in %s", (name) => {
  const at = pageOf(HOMES[name]!());

  it("has each line once", () => {
    const keys = at.lines.map(({ key }) => key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("has no button without effect", () => {
    // Lists of the same kind behave alike.
    const seen = new Set<string>();
    for (const { subject, kind } of at.lines) {
      if (!subject || seen.has(kind)) continue;
      seen.add(kind);
      const before = stateOf(at.hass, at.config, at.discovery, subject);
      for (const { change, label } of choicesOf(subject, before)) {
        const config = change(at.config);
        const discovery = discoveryOf(at.hass, config, buildHome(at.hass, config));
        const after = stateOf(at.hass, config, discovery, subject);
        expect(after.is, `${kind} ${label}`).toBe(
          { leave_out: "left_out", switch_on_card: "switch" }[label as string] ?? "shown",
        );
      }
    }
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
});

describe("the rest", () => {
  const restText = (hass: HomeAssistant): string => restOf(hass, pageOf(hass).discovery)!.title;

  it("is only counted, with the number of integrations", () => {
    expect(restText(largeHome())).toBe("1502 further values of 3 integrations and 56 without one");
    expect(restText(fixtureHass({}, [{ id: "sensor.a", platform: "hue" }]))).toBe(
      "1 further value of 1 integration",
    );
    expect(restText(fixtureHass({}, [{ id: "sensor.a" }]))).toBe("1 further value");
    expect(restOf(fixtureHass({}, []), page([]).discovery)).toBeUndefined();
  });

  it("names the integrations as Home Assistant does, if it does", () => {
    const hass = fixtureHass({}, [
      { id: "sensor.a", platform: "hue" },
      { id: "sensor.b", platform: "own" },
      { id: "sensor.c" },
    ]);
    hass.localize = (key) => (key === "component.hue.title" ? "Philips Hue" : "");
    expect(restOf(hass, pageOf(hass).discovery)!.sources).toEqual([
      { name: "Philips Hue", count: 1 },
      { name: "own", count: 1 },
      { name: "Without an integration", count: 1 },
    ]);
  });
});
