import { describe, expect, it } from "vitest";
import {
  adminOf,
  configOf,
  deviceNamed,
  type Page,
  DOORS,
  FILTER,
  page,
  pageOf,
  press,
  ROBOT,
  written,
} from "../../../test/found";
import { HOMES } from "../../../test/homes";
import { contact, detector, level, machine, single, socket } from "../../../test/homes/parts";
import { checksWith } from "../../../test/presence";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import type { FullHouseConfig } from "../config";
import type { LocaleKey } from "../i18n";
import { choicesOf, stateOf, type Choice, type LineState, type Subject } from "./choices";
import type { TopicCards } from "../shown-dashboard";
import { placedByHand } from "./by-hand";
import { foundIn, type FoundLine } from "./lines";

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
      "sockets: switch.coffee | No switch on its card · Kitchen [add_switch]",
    );
    const given = press(at, "switch.coffee", "add_switch");
    expect(given.config.topics).toEqual({ switchable: ["switch.coffee"] });
    expect(written(given)).toContain(
      "sockets: switch.coffee | Switch on its card · Kitchen [remove_switch]",
    );
    expect(press(given, "switch.coffee", "remove_switch").config.topics).toBeUndefined();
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

/** Both contacts could be part of the fridge; the user said that they are doors of the home. */
const FRIDGE = deviceNamed("Fridge", [
  single("switch", "fridge", "kitchen"),
  ...["fridge", "freezer"].map((name) => ({
    ...contact(name, "kitchen")[0]!,
    device: "fridge",
  })),
]);
const FRIDGE_DOORS = ["binary_sensor.fridge", "binary_sensor.freezer"];
/** Without a time, only the user could tell that it is a machine. */
const PRINTER = deviceNamed("Printer", [
  {
    id: "sensor.printer",
    device: "printer",
    area: "kitchen",
    attributes: { device_class: "enum", options: ["idle", "running", "finished"] },
  },
  level("ink_left", "printer", "kitchen"),
]);
const LEAKY_WASHER = deviceNamed("Washer", [
  ...machine("washer", "miele", "kitchen"),
  { ...detector("moisture", "leak", "kitchen"), device: "washer" },
]);

/** The line that stands for an entity. */
const lineOf = (at: Page, id: string): FoundLine =>
  at.lines.find(({ subject }) => subject?.leads.includes(id))!;
const stateIn = (at: Page, { subject }: FoundLine): LineState =>
  stateOf(at.hass, at.config, at.discovery, subject!);
/** The page after a press on a line, which may be one of an earlier page. */
function pressOn(at: Page, line: FoundLine, label: string): Page {
  const choice = choicesOf(line.subject!, stateIn(at, line)).find((item) => item.label === label)!;
  expect(choice.isDisabled, `${line.name}: ${label}`).not.toBe(true);
  return pageOf(at.hass, choice.change(at.config));
}

describe("a device with several contacts that the user confirmed", () => {
  const confirmed = page([...FRIDGE, ...DOORS], { show: FRIDGE_DOORS });
  const line = lineOf(confirmed, FRIDGE_DOORS[0]!);

  it("comes back with all of them, from the same line", () => {
    const back = pressOn(pressOn(confirmed, line, "leave_out"), line, "show");
    expect(back.config.topics).toEqual({ show: FRIDGE_DOORS });
    expect(decided(back)).toEqual(decided(confirmed));
  });

  it("comes back with all of them after the page was opened again", () => {
    const without = pressOn(confirmed, line, "leave_out");
    expect(written(without)).toContain(
      "left_out: Fridge | Can stand open · Left out by you [show]",
    );
    const back = pressOn(without, lineOf(without, FRIDGE_DOORS[1]!), "show");
    expect(decided(back)).toEqual(decided(confirmed));
  });
});

describe("a machine that is one only because the user said so", () => {
  const confirmed = page([...PRINTER, ...DOORS], { show: ["sensor.printer"] });
  const line = lineOf(confirmed, "sensor.printer");
  const without = pressOn(confirmed, line, "leave_out");

  it("takes its parts along", () => {
    expect(
      without.lines.filter(({ group, name }) => group === "shown" && name === "Printer"),
    ).toEqual([]);
    expect(written(without)).toContain(
      "left_out: Printer | Runs a program · Has parts to replace: sensor.printer_ink_left · Left out by you [show]",
    );
  });

  it("brings them back, also after the page was opened again", () => {
    expect(decided(pressOn(without, line, "show"))).toEqual(decided(confirmed));
    const again = pressOn(without, lineOf(without, "sensor.printer"), "show");
    expect(decided(again)).toEqual(decided(confirmed));
    expect(again.config.topics).toEqual({ show: ["sensor.printer"] });
  });

  it("takes along a part whose level the user has explained", () => {
    const unclear = { ...level("filter", "printer", "kitchen"), deviceName: "Printer" };
    const at = page([...PRINTER, unclear, ...DOORS], {
      show: ["sensor.printer"],
      used: [unclear.id],
    });
    const left = pressOn(at, lineOf(at, "sensor.printer"), "leave_out");
    expect(stateIn(left, lineOf(at, unclear.id))).toEqual({ is: "left_out" });
    expect(decided(pressOn(left, lineOf(at, "sensor.printer"), "show"))).toEqual(decided(at));
  });

  it("leaves the parts alone if it never was one", () => {
    const at = page([...PRINTER, ...DOORS]);
    const dismissed = pressOn(at, lineOf(at, "sensor.printer"), "leave_out");
    expect(dismissed.config.topics).toEqual({ leave_out: ["sensor.printer"] });
    expect(lineOf(dismissed, "sensor.printer_ink_left").group).toBe("shown");
  });
});

describe("what is on a device that is left out", () => {
  it("keeps warning of danger, and says so", () => {
    const at = page([...LEAKY_WASHER, ...DOORS]);
    const leak = lineOf(at, "binary_sensor.leak");
    const without = pressOn(at, lineOf(at, "sensor.washer"), "leave_out");
    expect(stateIn(without, leak)).toEqual({ is: "shown" });
    // Left out on its own as well, it comes back on its own.
    const both = pressOn(without, leak, "leave_out");
    expect(stateIn(both, leak)).toEqual({ is: "left_out" });
    expect(stateIn(pressOn(both, leak, "show"), leak)).toEqual({ is: "shown" });
  });

  it("keeps its schedule for itself", () => {
    const at = pageOf(HOMES.familyHouse!());
    const schedule = lineOf(at, "calendar.mower");
    const without = pressOn(at, lineOf(at, "lawn_mower.mower"), "leave_out");
    expect(stateIn(without, schedule)).toEqual({ is: "left_out" });
    expect(stateIn(pressOn(without, schedule, "show"), schedule)).toEqual({ is: "shown" });
  });

  it("does not bring a part back that was left out before", () => {
    const at = page([...ROBOT, ...DOORS], { leave_out: ["sensor.robot_filter_left"] });
    const without = pressOn(at, lineOf(at, "vacuum.robot"), "leave_out");
    const back = pressOn(without, lineOf(without, "vacuum.robot"), "show");
    expect(decided(back)).toEqual(decided(at));
  });
});

it("an answered part that was left out before its device stays left out", () => {
  const topics = { used: [unclearPart.id], leave_out: [unclearPart.id] };
  const at = page([...ROBOT, unclearPart, ...DOORS], topics);
  const without = pressOn(at, lineOf(at, "vacuum.robot"), "leave_out");
  const back = pressOn(without, lineOf(without, "vacuum.robot"), "show");
  expect(decided(back)).toEqual(decided(at));
});

it("a socket stays one when its machine is left out", () => {
  const at = page([...machine("washer", "miele", "kitchen"), ...socket("coffee", "kitchen")]);
  const plug = lineOf(at, "switch.coffee");
  const without = pressOn(at, lineOf(at, "sensor.washer"), "leave_out");
  expect(stateIn(without, plug)).toEqual({ is: "no_switch" });
  const given = pressOn(without, plug, "add_switch");
  expect(given.config.topics?.switchable).toEqual(["switch.coffee"]);
  expect(stateIn(given, plug)).toEqual({ is: "switch" });
});

it("a socket is settled once the only machine beside it turns out to be none", () => {
  const status = single("sensor", "oven", "kitchen", {
    attributes: { device_class: "enum", options: ["off", "running", "finished"] },
  });
  const at = page([status, ...socket("coffee", "kitchen")], { show: ["sensor.oven"] });
  const plug = lineOf(at, "switch.coffee");
  const without = pressOn(at, lineOf(at, "sensor.oven"), "leave_out");
  expect(stateIn(without, plug)).toEqual({ is: "settled" });
  expect(choicesOf(plug.subject!, { is: "settled" })).toMatchObject([{ isDisabled: true }]);
});

/** What the topics show, entity by entity, and which sockets have a switch. */
function decided({
  config,
  discovery: { rated, layout, people, sockets, switchable, fields, browsers },
}: Page): string[] {
  const isToday = (ability: string): boolean => ["events", "tasks"].includes(ability);
  return [
    ...rated
      .filter(({ isShown, ability }) => isShown && (!isToday(ability) || layout.today))
      .flatMap(({ entities, parts }) =>
        entities.map(
          (id) => `${id} ${parts?.find(({ sensor }) => sensor === id)?.isUsed ? "used" : ""}`,
        ),
      ),
    ...people.filter((id) => layout.people.includes(id)).map((id) => `${id} `),
    ...Object.entries(config.topics?.presence ?? {}).map((choice) => choice.join(" by ")),
    ...sockets,
    ...switchable.map((id) => `${id} switch`),
    ...fields.fields
      .filter(({ status }) => status === "clear" || status === "accepted")
      .flatMap(({ name, sources }) => sources.map(({ id }) => `${name} of ${id}`)),
    ...browsers.map((id) => `without ${id}`),
  ].sort();
}

const openQuestions = ({ discovery: { doubts, presence, fields } }: Page): number =>
  doubts.length +
  presence.asked.length +
  fields.fields.filter(({ status }) => status === "open").length +
  fields.candidates.length;

/** What a line about a field or a source may say. */
function expectedOfField({ config, discovery }: Page, { field, source }: Subject): LineState["is"] {
  const { fields, candidates } = discovery.fields;
  const choices = source === undefined ? config.topics?.fields : config.topics?.sources;
  const choice = new Map(Object.entries(choices ?? {})).get(source ?? field!);
  if (choice === "leave_out") return "left_out";
  if (candidates.some(({ id }) => id === source)) return "suggested";
  const found = fields.find(({ name, sources }) =>
    source === undefined ? name === field : sources.some(({ id }) => id === source),
  );
  // Its only source was left out.
  if (!found) return "settled";
  return { clear: "recognised", open: "suggested", accepted: "accepted", left_out: "left_out" }[
    found.status
  ] as LineState["is"];
}

/** What a line may say, by what was decided. */
function expectedStates(at: Page, { subject }: FoundLine): LineState["is"][] {
  if (isOfField(subject!)) return [expectedOfField(at, subject!)];
  const id = subject!.leads[0]!;
  const { sockets, switchable, doubts, rated, browsers } = at.discovery;
  if (at.hass.entities[id]?.platform === "browser_mod")
    return [browsers.includes(id) ? "left_out" : "shown"];
  if (subject!.type === "socket")
    return [sockets.has(id) ? "no_switch" : switchable.includes(id) ? "switch" : "settled"];
  if (subject!.type === "presence") {
    const { asked, persons, dismissed } = at.discovery.presence;
    if (persons.some(({ chosen }) => chosen === id)) return ["shown"];
    return [asked.includes(id) ? "unsure" : dismissed.includes(id) ? "left_out" : "settled"];
  }
  if (decided(at).some((entry) => entry.startsWith(`${id} `))) return ["shown"];
  const isPart = rated.some(
    ({ ability, entities }) => ability === "wears" && entities.includes(id),
  );
  if (isPart) return ["left_out", "taken"];
  if (rated.some(({ entities }) => entities.includes(id))) return ["left_out"];
  if (at.discovery.people.includes(id)) return ["left_out", "settled"];
  if (doubts.some(({ entity, question }) => entity === id && question !== "left_or_used"))
    return ["unsure"];
  return ["unsure", "taken", "settled"];
}

const isOfField = ({ type }: Subject): boolean => type === "field" || type === "source";

/** What a line stands for, also after the page was opened again. */
const meantBy = ({ subject }: FoundLine): string =>
  isOfField(subject!)
    ? `${subject!.source ?? `field ${subject!.field}`}`
    : `lead ${subject!.leads[0]}`;

const OPPOSITE: Partial<Record<LocaleKey, LocaleKey>> = {
  leave_out: "show",
  show: "leave_out",
  add_switch: "remove_switch",
  remove_switch: "add_switch",
};

const unclearPart = {
  ...level("filter", "robot", "hall"),
  id: "sensor.robot_x",
  deviceName: "Robot",
};

const DECIDED = configOf({
  fields: { development: "show" },
  sources: { mystery_tracker: "leave_out" },
});

/** Every home, and small ones for what none of them has. */
const PAGES: [string, () => Page][] = [
  ...Object.entries(HOMES).map(([name, home]): [string, () => Page] => [
    name,
    () => pageOf(adminOf(home())),
  ]),
  ["confirmed contacts", () => page([...FRIDGE, ...DOORS], { show: FRIDGE_DOORS })],
  ["dismissed contacts", () => page([...FRIDGE, ...DOORS], { leave_out: FRIDGE_DOORS })],
  ["a confirmed machine", () => page([...PRINTER, ...DOORS], { show: ["sensor.printer"] })],
  ["a washer with a leak sensor", () => page([...LEAKY_WASHER, ...DOORS])],
  ["a robot with an unclear part", () => page([...ROBOT, unclearPart, ...DOORS])],
  ["decided fields", () => pageOf(adminOf(HOMES.developer!()), DECIDED)],
];

/** What can be left of the cards of the topics after "Take control". */
const NO_CARDS: TopicCards = {
  topicTiles: new Set(),
  topicPages: new Set(),
  fieldTopics: new Set(),
  hasRobots: false,
  hasMachines: false,
  machines: new Set(),
  hasHintsCard: false,
  hasHints: false,
  hasToday: false,
  hasMomentCard: false,
  headerTopics: new Set(),
};
const LEFT_CARDS: [string, Partial<TopicCards>][] = [
  [
    "all cards",
    {
      topicTiles: new Set(["household", "security"]),
      topicPages: new Set(["household", "security"]),
      hasRobots: true,
      hasMachines: true,
      hasToday: true,
      headerTopics: new Set(["household", "security"]),
    },
  ],
  ["one tile for all", { topicTiles: new Set(["home"]) }],
  ["only Household", { topicTiles: new Set(["household"]) }],
  [
    "Household and the page of Security",
    { topicTiles: new Set(["household"]), topicPages: new Set(["security"]) },
  ],
  ["only pages", { topicPages: new Set(["security", "household"]) }],
  ["only the robots", { hasRobots: true }],
  ["only the list of machines and robots", { hasRobots: true, hasMachines: true }],
  ["no card", {}],
];

describe("the tiles of Projects and Technology on a dashboard edited by hand", () => {
  const placed = (...fieldTopics: string[]): string[] => {
    const hass = HOMES.hobbyCoder!();
    const config = configOf();
    const discovery = discoveryOf(hass, config, buildHome(hass, config));
    const cards = { ...NO_CARDS, fieldTopics: new Set(fieldTopics) };
    return placedByHand(discovery, cards).layout.fieldTiles.map(({ topic }) => topic);
  };

  it("are those that it has, whatever the selection would decide", () => {
    expect(placed()).toEqual([]);
    expect(placed("projects")).toEqual(["projects"]);
    expect(placed("projects_technology")).toEqual(["projects_technology"]);
  });

  it("are none for a topic that does not exist", () => {
    expect(placed("garden", "projects")).toEqual(["projects"]);
  });
});

/** What the buttons change, also those that one of them asks for. */
const effectsOf = (choices: Choice[]): Choice[] =>
  choices.flatMap((choice) => choice.asks ?? [choice]);

describe.each(LEFT_CARDS)("on a dashboard edited by hand with %s", (_name, cards) => {
  it.each(PAGES)("no button is without effect in %s", (_home, open) => {
    const { hass, config } = open();
    const home = buildHome(hass, config);
    const placed = (next: FullHouseConfig): Page => {
      const discovery = placedByHand(discoveryOf(hass, next, { ...home }), {
        ...NO_CARDS,
        ...cards,
      });
      return { hass, config: next, discovery, lines: [] };
    };
    const at = placed(config);
    const lines = foundIn(hass, config, at.discovery, checksWith()).filter(
      ({ subject }) => subject,
    );
    const kinds = [...new Map(lines.map((line) => [line.kind + line.text, line])).values()];
    for (const line of kinds)
      for (const choice of effectsOf(choicesOf(line.subject!, stateIn(at, line)))) {
        if (choice.isDisabled || choice.isPressed) continue;
        const now = placed(choice.change(config));
        const isChanged =
          JSON.stringify(decided(now)) !== JSON.stringify(decided(at)) ||
          openQuestions(now) !== openQuestions(at);
        expect(isChanged, `${line.key} ${choice.label}`).toBe(true);
      }
  });
});

describe.each(PAGES)("in %s", (_name, open) => {
  const at = open();
  const home = buildHome(at.hass, at.config);
  // The rooms do not depend on the topics. Without new lines, many presses stay quick.
  const after = (config: FullHouseConfig): Page => ({
    ...at,
    config,
    discovery: discoveryOf(at.hass, config, { ...home }),
  });
  const lines = at.lines.filter(({ subject }) => subject);
  // Lines of the same kind behave alike; the text also tells the room.
  const kinds = [...new Map(lines.map((line) => [line.kind + line.text, line])).values()];
  const choices = (now: Page, line: FoundLine) =>
    effectsOf(choicesOf(line.subject!, stateIn(now, line))).filter(
      ({ isDisabled, isPressed }) => !isDisabled && !isPressed,
    );

  it("has each line once", () => {
    const keys = at.lines.map(({ key }) => key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("says what was decided on every line, whatever is pressed", () => {
    for (const line of kinds)
      for (const { label, change } of choices(at, line)) {
        const now = after(change(at.config));
        for (const other of lines)
          expect(expectedStates(now, other), `${other.key} after ${line.key} ${label}`).toContain(
            stateIn(now, other).is,
          );
        if (label === "leave_out")
          for (const id of line.subject!.ids)
            expect(decided(now).join(), `${id} after ${line.key}`).not.toContain(`${id} `);
        const wanted: Partial<Record<LocaleKey, string>> = {
          leave_out: "left_out",
          add_switch: "switch",
          remove_switch: "no_switch",
        };
        const isOf = isOfField(line.subject!);
        expect(["recognised", "accepted", "suggested"].includes(stateIn(now, line).is)).toBe(
          isOf && label !== "leave_out",
        );
        if (!isOf || label === "leave_out")
          expect(stateIn(now, line).is, `${line.key} ${label}`).toBe(wanted[label] ?? "shown");
      }
  });

  // Presses every pair of buttons, which takes longer on a busy machine.
  it("has no button without effect, whatever was pressed before", () => {
    for (const line of kinds)
      for (const { label, change } of choices(at, line)) {
        const now = after(change(at.config));
        const states = JSON.stringify(decided(now));
        const doubts = openQuestions(now);
        for (const other of kinds)
          for (const choice of choices(now, other)) {
            const next = after(choice.change(now.config));
            const isChanged =
              JSON.stringify(decided(next)) !== states || openQuestions(next) !== doubts;
            expect(isChanged, `${other.key} ${choice.label} after ${line.key} ${label}`).toBe(true);
          }
      }
  }, 20_000);

  it("restores with the opposite what was shown, also when opened again", () => {
    for (const line of kinds.filter(({ group }) => group !== "unsure" && group !== "suggested"))
      for (const { label, change } of choices(at, line)) {
        const opposite = OPPOSITE[label];
        if (!opposite) continue;
        const now = pageOf(at.hass, change(at.config));
        const again = now.lines.find((other) => other.subject && meantBy(other) === meantBy(line));
        // A browser that is shown has no line any more.
        for (const pressed of [line, ...(again ? [again] : [])])
          expect(decided(pressOn(now, pressed, opposite)), `${line.key} ${label}`).toEqual(
            decided(at),
          );
      }
  });
});
