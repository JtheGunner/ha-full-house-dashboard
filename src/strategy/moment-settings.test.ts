import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ADA, BEN, homeWith as activityHome, scale } from "../../test/activity";
import { FakeConnection } from "../../test/connection";
import type { FixtureEntity } from "../../test/fixture";
import { calendar, light, single } from "../../test/homes/parts";
import { find, findAll, mount, textOf } from "../../test/mount";
import { topicHass } from "../../test/topics";
import type { FullHouseConfig, MomentConfig, MomentRule } from "../core/config";
import { validateConfig } from "../core/config";
import type { HomeAssistant } from "../core/types";
import type { MomentSettings } from "./moment-settings";

type Select = { select: { options: { value: string; label: string }[] } };
type Form = HTMLElement & {
  data: Record<string, unknown>;
  schema: { name: string; selector: Select; required?: boolean }[];
  disabled: boolean;
};
type Change = { moment: MomentConfig; isValid: boolean };

const type = "custom:full-house";
const LAMP = "light.lamp";
const COFFEE = "switch.coffee";
const SPORTS = "calendar.sports";
const CARDS = [{ type: "markdown", content: "x" }];

const ENTITIES: FixtureEntity[] = [
  light("lamp", "hall"),
  single("switch", "coffee", "hall"),
  { ...calendar("sports"), attributes: { friendly_name: "Sports" } },
];
const homeWith = (entities = ENTITIES, connection?: FakeConnection): HomeAssistant => ({
  ...topicHass(entities, { hall: "Hall" }),
  connection,
});

const time = (name: string, start: string, end: string, extra: object = {}): MomentRule => ({
  name,
  when: { type: "time", start, end },
  tiles: [LAMP],
  ...extra,
});
const RULES = [
  time("Morning", "05:00", "10:00"),
  time("Noon", "10:00", "18:00"),
  time("Evening", "18:00", "05:00"),
];
const match = (when: object = {}): MomentRule => ({
  name: "Match",
  when: { type: "calendar", calendar: SPORTS, ...when },
  tiles: [COFFEE],
});

let changes: Change[] = [];

beforeEach(() => {
  changes = [];
  vi.useFakeTimers({ now: new Date("2026-12-30T12:00:20+01:00") });
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const settled = async (element: MomentSettings, ms = 0): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
  await element.updateComplete;
};

async function settings(moment?: MomentConfig, props: object = {}): Promise<MomentSettings> {
  const config: FullHouseConfig = { type, ...(moment && { moment }) };
  const element = await mount<MomentSettings>("fh-moment-settings", {
    hass: homeWith(),
    config,
    ...props,
  });
  element.addEventListener("fh-moment-changed", (event) => {
    const { detail } = event as CustomEvent<Change>;
    changes.push(detail);
    // As the settings around it do.
    element.config = { type, moment: detail.moment };
  });
  await settled(element);
  return element;
}

const labelled = (label: string): string => `button[aria-label="${label}"]`;
const press = async (element: MomentSettings, selector: string): Promise<void> => {
  find(element, selector).click();
  await settled(element);
};
const edit = (element: MomentSettings, name: string): Promise<void> =>
  press(element, labelled(`Edit: ${name}`));
const rows = (element: MomentSettings): string[] => findAll(element, "li").map(textOf);
const names = (element: MomentSettings): string[] =>
  findAll(element, "li .grow").map((label) => {
    const note = label.querySelector(".kind")?.textContent ?? "";
    return textOf(label).slice(0, -note.length || undefined);
  });
const stored = (): MomentRule[] => changes.at(-1)!.moment.rules!;

/** The form with this field, of the row that is open or of the area. */
const formWith = (element: MomentSettings, field: string): Form => {
  const found = findAll<Form>(element, "ha-form").find(({ schema }) =>
    schema.some(({ name }) => name === field),
  );
  if (!found) throw new Error(`no field ${field}`);
  return found;
};
/** Whether the field cannot be emptied. */
const isRequired = (element: MomentSettings, field: string): boolean | undefined =>
  formWith(element, field).schema.find(({ name }) => name === field)!.required;
const hasField = (element: MomentSettings, field: string): boolean =>
  findAll<Form>(element, "ha-form").some(({ schema }) => schema.some(({ name }) => name === field));
const optionsOf = (element: MomentSettings, field: string): string[] =>
  formWith(element, field)
    .schema.find(({ name }) => name === field)!
    .selector.select.options.map(({ value }) => value);
const fill = async (element: MomentSettings, field: string, value: unknown): Promise<void> => {
  const form = formWith(element, field);
  const detail = { value: { ...form.data, [field]: value } };
  form.dispatchEvent(new CustomEvent("value-changed", { detail }));
  await settled(element);
};
const tellCards = async (
  element: MomentSettings,
  cards: object[],
  isValid = true,
): Promise<void> => {
  find(element, "fh-cards-editor").dispatchEvent(
    new CustomEvent("fh-cards-changed", { detail: { cards, isValid } }),
  );
  await settled(element);
};

describe("the settings of the moment area", () => {
  it("switch it on and choose its height, and keep the rules when it is off", async () => {
    const element = await settings({ rules: RULES });
    expect(formWith(element, "enabled").data).toEqual({ enabled: false, height: "medium" });
    await fill(element, "enabled", true);
    await fill(element, "height", "large");
    await fill(element, "height", "medium");
    await fill(element, "enabled", false);
    expect(changes.map(({ moment }) => moment)).toEqual([
      { enabled: true, rules: RULES },
      { enabled: true, height: "large", rules: RULES },
      { enabled: true, rules: RULES },
      { rules: RULES },
    ]);
  });

  it("sort rules with the arrow keys, while the open one stays open", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Morning");
    const down = async (name: string): Promise<void> => {
      find(element, labelled(`Move: ${name}`)).dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
      );
      await settled(element);
    };
    await down("Morning");
    expect(names(element)).toEqual(["Noon", "Morning", "Evening", "Otherwise"]);
    expect(stored().map(({ name }) => name)).toEqual(["Noon", "Morning", "Evening"]);
    expect(textOf(find(element, ".announcement"))).toBe("Morning: 2 / 3");
    expect(formWith(element, "name").data.name).toBe("Morning");
    await down("Noon");
    expect(formWith(element, "name").data.name).toBe("Morning");
    await down("Evening");
    expect(names(element).at(-1)).toBe("Otherwise");
    expect(changes).toHaveLength(2);
  });

  it("sort rules by dragging, never below Otherwise", async () => {
    const element = await settings({ rules: RULES });
    const layout = (): void =>
      findAll(element, "li").forEach((row, index) => {
        row.getBoundingClientRect = () => ({ top: index * 50, height: 50 }) as DOMRect;
      });
    layout();
    find(element, labelled("Move: Morning")).dispatchEvent(
      new PointerEvent("pointerdown", { button: 0 }),
    );
    window.dispatchEvent(new PointerEvent("pointermove", { clientY: 400 }));
    window.dispatchEvent(new PointerEvent("pointerup"));
    await settled(element);
    expect(names(element)).toEqual(["Noon", "Evening", "Morning", "Otherwise"]);
  });

  it("remove a rule, also the open one", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    await press(element, labelled("Remove: Noon"));
    expect(stored()).toEqual([RULES[0], RULES[2]]);
    expect(hasField(element, "name")).toBe(false);
  });

  it("have a last row for otherwise, without handle and bin", async () => {
    const element = await settings({ rules: RULES });
    const last = findAll(element, "li").at(-1)!;
    expect(textOf(last)).toContain("Otherwise");
    expect(last.querySelectorAll("button")).toHaveLength(1);
    await edit(element, "Otherwise");
    expect(hasField(element, "name")).toBe(false);
    await fill(element, "devices", [LAMP]);
    expect(changes.at(-1)!.moment).toEqual({ rules: RULES, otherwise: { tiles: [LAMP] } });
    await fill(element, "devices", []);
    expect(changes.at(-1)!.moment).toEqual({ rules: RULES });
  });
});

describe("a new rule", () => {
  it.each([
    ["time", 3, { type: "time", start: "08:00", end: "12:00" }],
    ["date", 0, { type: "date", from: "12-30", to: "12-30" }],
    ["calendar", 0, { type: "calendar", calendar: SPORTS, before: 30, after: 30 }],
  ])("by %s is open at once", async (kind, place, when) => {
    const element = await settings({ rules: RULES });
    await press(element, `.add-${kind}`);
    expect(stored()[place]).toEqual({ name: "New rule", when });
    expect(names(element)[place]).toBe("New rule");
    expect(formWith(element, "name").data).toMatchObject({ name: "New rule", kind });
  });

  it("comes into view and gets the focus", async () => {
    const seen = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => undefined);
    const element = await settings({ rules: RULES });
    await press(element, ".add-time");
    expect(element.shadowRoot!.activeElement?.getAttribute("aria-label")).toBe("Move: New rule");
    expect(seen).toHaveBeenCalledOnce();
    await press(element, ".add-date");
    const [first] = findAll(element, "li");
    expect(first!.contains(element.shadowRoot!.activeElement)).toBe(true);
    seen.mockRestore();
  });

  it("starts with the day at home, not that of the browser", async () => {
    vi.setSystemTime(new Date("2026-12-31T23:30:00+01:00"));
    const hass = { ...homeWith(), config: { time_zone: "Pacific/Auckland" } };
    const element = await settings(undefined, { hass });
    await press(element, ".add-date");
    expect(stored()[0]!.when).toMatchObject({ from: "01-01" });
  });

  it("never start with a calendar that is for somebody else only", async () => {
    const workouts: FixtureEntity = { id: "calendar.a_workouts", device: "scale", platform: "x" };
    const at = (user: string, ...more: FixtureEntity[]): HomeAssistant =>
      activityHome([...scale(), workouts, ...more, ADA, BEN], { user, isAdmin: true });
    const topics = { owners: { scale: "person.ada" } };
    const firstOf = async (user: string): Promise<unknown> => {
      const element = await settings(undefined, {
        hass: at(user, calendar("family")),
        config: { type, topics },
      });
      await press(element, ".add-calendar");
      const { when } = stored()[0]!;
      element.remove();
      return when.type === "calendar" && when.calendar;
    };
    expect(await firstOf("ada")).toBe(workouts.id);
    expect(await firstOf("ben")).toBe("calendar.family");
    const alone = await settings(undefined, { hass: at("ben"), config: { type, topics } });
    expect(findAll(alone, ".add-calendar")).toHaveLength(0);
  });

  it("can have no calendar in a home without one", async () => {
    const element = await settings({ rules: RULES }, { hass: homeWith([light("lamp", "hall")]) });
    expect(findAll(element, ".add-calendar")).toHaveLength(0);
    await edit(element, "Noon");
    expect(optionsOf(element, "kind")).toEqual(["time", "date"]);
  });
});

describe("a rule", () => {
  it("has a name, which must not be empty, and an icon", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    await fill(element, "icon", "mdi:food");
    await fill(element, "name", "Lunch ");
    expect(stored()[1]).toEqual({ ...RULES[1], name: "Lunch ", icon: "mdi:food" });
    await fill(element, "name", "  ");
    expect(stored()[1]!.name).toBe("");
    expect(() => validateConfig(element.config!)).toThrow(/rules\[1\]\.name/);
    expect(names(element)[1]).toBe("New rule");
  });

  it("drops the seconds of a time", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    await fill(element, "start", "09:30:00");
    expect(stored()[1]!.when).toEqual({ type: "time", start: "09:30", end: "18:00" });
  });

  it("names the days of the week in the language of the user", async () => {
    const hass = { ...homeWith(), locale: { language: "fr" } };
    const element = await settings({ rules: [RULES[0]!] }, { hass });
    await press(element, "li button[aria-expanded]");
    const { selector } = formWith(element, "weekdays").schema.find(
      ({ name }) => name === "weekdays",
    )!;
    expect(selector.select.options[0]).toEqual({ value: "mon", label: "Lundi" });
    expect(selector.select.options).toHaveLength(7);
    await fill(element, "weekdays", ["tue", "mon"]);
    expect(stored()[0]!.when).toMatchObject({ weekdays: ["mon", "tue"] });
  });

  it("shows all seven days while it is open, which is stored as every day", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    const all = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    await fill(element, "weekdays", all);
    expect(stored()[1]!.when).toEqual(RULES[1]!.when);
    expect(formWith(element, "weekdays").data.weekdays).toEqual(all);
    await fill(element, "weekdays", all.slice(1));
    expect(stored()[1]!.when).toMatchObject({ weekdays: all.slice(1) });
    await fill(element, "weekdays", []);
    expect(formWith(element, "weekdays").data.weekdays).toEqual([]);
  });

  it("takes two changes before it is drawn again", async () => {
    const element = await settings({ rules: [match()] });
    await edit(element, "Match");
    const send = (field: string, value: unknown): void => {
      const form = formWith(element, field);
      const detail = { value: { ...form.data, [field]: value } };
      form.dispatchEvent(new CustomEvent("value-changed", { detail }));
    };
    send("search", "Cup");
    send("before", 60);
    send("words", ["weather"]);
    send("devices", [LAMP]);
    expect(stored()[0]!.when).toMatchObject({ search: "Cup", before: 60 });
    expect(stored()[0]!.tiles).toEqual(["weather", LAMP]);
    const once = time("Once", "", "", {
      when: { type: "date", from: "2026-12-01", to: "2026-12-26" },
    });
    element.config = { type, moment: { rules: [once] } };
    await settled(element);
    send("yearly", true);
    send("from", "2026-12-06");
    expect(stored()[0]!.when).toEqual({ type: "date", from: "12-06", to: "12-26" });
  });

  it("keeps a last day that was chosen before the first one", async () => {
    const element = await settings();
    await press(element, ".add-date");
    await fill(element, "to", "2026-12-26");
    await fill(element, "from", "2026-12-01");
    expect(stored()[0]!.when).toEqual({ type: "date", from: "12-01", to: "12-26" });
  });

  it("stays a rule for once while both days are empty", async () => {
    const when = { type: "date", from: "2026-12-01", to: "2026-12-26" };
    const element = await settings({ rules: [time("Once", "", "", { when })] });
    await edit(element, "Once");
    await fill(element, "from", undefined);
    await fill(element, "to", undefined);
    expect(formWith(element, "yearly").data.yearly).toBe(false);
    await fill(element, "from", "2027-02-01");
    expect(stored()[0]!.when).toEqual({ type: "date", from: "2027-02-01", to: "2027-02-01" });
  });

  it("comes every year or once", async () => {
    const element = await settings();
    await press(element, ".add-date");
    await fill(element, "to", "2026-12-31");
    expect(stored()[0]!.when).toEqual({ type: "date", from: "12-30", to: "12-31" });
    await fill(element, "yearly", false);
    expect(stored()[0]!.when).toEqual({ type: "date", from: "2026-12-30", to: "2026-12-31" });
    await fill(element, "yearly", true);
    expect(stored()[0]!.when).toEqual({ type: "date", from: "12-30", to: "12-31" });
    for (const { moment } of changes) expect(() => validateConfig({ type, moment })).not.toThrow();
  });

  it("changes its kind and keeps name, icon and content", async () => {
    const element = await settings({ rules: [{ ...RULES[0]!, icon: "mdi:star" }] });
    await edit(element, "Morning");
    await fill(element, "kind", "calendar");
    expect(stored()[0]).toEqual({
      name: "Morning",
      icon: "mdi:star",
      when: { type: "calendar", calendar: SPORTS, before: 30, after: 30 },
      tiles: [LAMP],
    });
    await fill(element, "search", "Cup");
    await fill(element, "before", 60);
    expect(stored()[0]!.when).toMatchObject({ search: "Cup", before: 60 });
  });

  it("has no empty choice where one of the options always applies", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    for (const field of ["height", "kind", "content"])
      expect(isRequired(element, field), field).toBe(true);
    expect(isRequired(element, "icon")).toBeUndefined();
  });

  it("survives fields that are emptied", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    await fill(element, "start", undefined);
    expect(() => validateConfig(element.config!)).toThrow(/start/);
    await fill(element, "kind", "calendar");
    await fill(element, "calendar", undefined);
    await fill(element, "kind", "date");
    await fill(element, "from", undefined);
    await fill(element, "from", "2026-12-24");
    expect(stored()[1]!.when).toEqual({ type: "date", from: "12-24", to: "12-30" });
  });
});

describe("the content of a rule", () => {
  it("has the words first and keeps the order of what was chosen", async () => {
    const own = { entity: LAMP };
    const element = await settings({ rules: [time("A", "08:00", "12:00", { tiles: [own] })] });
    await edit(element, "A");
    expect(formWith(element, "words").data).toMatchObject({ words: [], devices: [LAMP] });
    expect(optionsOf(element, "words")).toEqual([
      "events",
      "tasks",
      "weather",
      "lights",
      "openings",
    ]);
    await fill(element, "words", ["weather", "events"]);
    await fill(element, "devices", [COFFEE, LAMP]);
    expect(stored()[0]!.tiles).toEqual(["weather", "events", COFFEE, own]);
  });

  it("goes from tiles to cards and back, with only one of both stored", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    await fill(element, "content", "cards");
    expect(stored()[1]).toEqual({ name: "Noon", when: RULES[1]!.when });
    expect(hasField(element, "devices")).toBe(false);
    await tellCards(element, CARDS);
    expect(stored()[1]).toEqual({ name: "Noon", when: RULES[1]!.when, cards: CARDS });
    await fill(element, "content", "tiles");
    expect(stored()[1]).toEqual(RULES[1]);
    await fill(element, "content", "cards");
    expect(stored()[1]!.cards).toEqual(CARDS);
    expect(stored()[1]).not.toHaveProperty("tiles");
  });

  it("remembers the other one for each rule, also when they are sorted", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    await fill(element, "content", "cards");
    await press(element, labelled("Remove: Morning"));
    await edit(element, "Evening");
    expect(formWith(element, "content").data.content).toBe("tiles");
    await edit(element, "Noon");
    expect(formWith(element, "content").data.content).toBe("cards");
    await fill(element, "content", "tiles");
    expect(stored()[0]!.tiles).toEqual([LAMP]);
  });

  it("does not bring back tiles that were removed", async () => {
    const element = await settings({ rules: RULES });
    await edit(element, "Noon");
    for (const kind of ["cards", "tiles"]) await fill(element, "content", kind);
    await fill(element, "devices", []);
    for (const kind of ["cards", "tiles"]) await fill(element, "content", kind);
    expect(stored()[1]).not.toHaveProperty("tiles");
  });

  it("does not listen to an editor of cards that is gone", async () => {
    const element = await settings({ rules: [{ ...RULES[0]!, tiles: undefined, cards: CARDS }] });
    await edit(element, "Morning");
    const editor = find(element, "fh-cards-editor");
    await fill(element, "content", "tiles");
    const detail = { cards: CARDS, isValid: false };
    editor.dispatchEvent(new CustomEvent("fh-cards-changed", { detail }));
    expect(changes).toHaveLength(1);
  });

  it("is not locked by the late word of an editor whose row is closed", async () => {
    const withCards = (name: string): MomentRule => ({
      ...time(name, "08:00", "12:00", { tiles: undefined }),
      cards: CARDS,
    });
    const element = await settings({ rules: [withCards("A"), withCards("B")] });
    await edit(element, "A");
    const late = find(element, "fh-cards-editor");
    const tell = (cards: object[], isValid: boolean): void =>
      void late.dispatchEvent(new CustomEvent("fh-cards-changed", { detail: { cards, isValid } }));
    await edit(element, "B");
    tell(CARDS, false);
    await settled(element);
    expect(formWith(element, "content").disabled).toBe(false);
    await tellCards(element, CARDS, false);
    const more = [...CARDS, { type: "map" }];
    tell(more, true);
    expect(stored()[0]!.cards).toEqual(more);
    expect(changes.at(-1)!.isValid).toBe(false);
  });

  it("cannot be left while its code is not valid, but goes with its rule", async () => {
    const element = await settings({ rules: [{ ...RULES[0]!, tiles: undefined, cards: CARDS }] });
    await edit(element, "Morning");
    await tellCards(element, CARDS, false);
    expect(changes.at(-1)!.isValid).toBe(false);
    await edit(element, "Morning");
    await edit(element, "Otherwise");
    await press(element, ".add-time");
    expect(formWith(element, "name").data.name).toBe("Morning");
    expect(names(element)).toEqual(["Morning", "Otherwise"]);
    // Another content would take the code with it.
    expect(formWith(element, "content").disabled).toBe(true);
    await fill(element, "name", "Early");
    expect(changes.at(-1)!.isValid).toBe(false);
    await press(element, labelled("Remove: Early"));
    expect(changes.at(-1)).toEqual({ moment: {}, isValid: true });
  });
});

describe("the notes of the rules", () => {
  it("say when each applies, and which one does now", async () => {
    const element = await settings({
      rules: [
        time("Work", "05:00", "06:00", { when: { ...RULES[0]!.when, weekdays: ["mon", "tue"] } }),
        { ...match({ search: "Cup" }) },
        time("Once", "", "", { when: { type: "date", from: "2027-01-01", to: "2027-01-02" } }),
        time("Advent", "", "", {
          when: { type: "date", from: "12-24", to: "12-24", start: "17:00", end: "22:00" },
        }),
        time("Whole", "00:00", "00:00"),
        RULES[1]!,
      ],
    });
    expect(rows(element)).toEqual([
      "Work05:00 – 10:00 · Mon, Tue",
      "MatchSports · Cup",
      "OnceJan 1, 2027 – Jan 2, 2027",
      "AdventDec 24 · 17:00 – 22:00",
      "WholeAll day · Applies now",
      "Noon10:00 – 18:00",
      "Otherwise",
    ]);
  });

  it("mark otherwise while no rule applies, and follow the clock to the full minute", async () => {
    const soon = time("Soon", "12:01", "13:00");
    const element = await settings({ rules: [soon] });
    expect(rows(element)).toEqual(["Soon12:01 – 13:00", "OtherwiseApplies now"]);
    await settled(element, 39_000);
    expect(rows(element)[1]).toBe("OtherwiseApplies now");
    await settled(element, 1000);
    expect(rows(element)).toEqual(["Soon12:01 – 13:00 · Applies now", "Otherwise"]);
  });

  it("follow the events of a calendar and say when it cannot be read", async () => {
    const connection = new FakeConnection();
    const element = await settings({ rules: [match()] }, { hass: homeWith(ENTITIES, connection) });
    // Until it has answered, nobody knows which one applies.
    expect(rows(element)).toEqual(["MatchSports", "Otherwise"]);
    connection
      .last(SPORTS)
      .push([
        { summary: "Final", start: "2026-12-30T12:10:00+01:00", end: "2026-12-30T14:00:00+01:00" },
      ]);
    await settled(element);
    expect(rows(element)[0]).toBe("MatchSports · Applies now");
    connection.last(SPORTS).refuse();
    connection.last(SPORTS).push(null);
    await settled(element);
    expect(rows(element)[0]).toBe("MatchSports · This calendar cannot be read.");
  });

  it("say what is missing", async () => {
    const element = await settings({
      rules: [
        match({ calendar: "calendar.gone" }),
        time("Gone", "00:00", "00:00", { tiles: ["light.gone"] }),
        time("Empty", "00:00", "00:00", { tiles: undefined }),
      ],
    });
    const nothing = "Nothing of this is there, so the rule is skipped.";
    expect(rows(element)).toEqual([
      "Matchcalendar.gone · This calendar cannot be read.",
      `GoneAll day · ${nothing}`,
      `EmptyAll day · ${nothing}`,
      "OtherwiseApplies now",
    ]);
  });

  it("say at otherwise when all of its tiles are gone, but not while one is left", async () => {
    const nothing = "Nothing of this is there, so the area chooses for itself.";
    const otherwise = { tiles: ["light.gone"] };
    const gone = await settings({ otherwise });
    expect(rows(gone)).toEqual([`OtherwiseApplies now · ${nothing}`]);
    const later = await settings({ rules: [time("Always", "00:00", "00:00")], otherwise });
    expect(rows(later)).toEqual(["AlwaysAll day · Applies now", `Otherwise${nothing}`]);
    const partly = await settings({ otherwise: { tiles: ["light.gone", LAMP] } });
    expect(rows(partly)).toEqual(["OtherwiseApplies now"]);
  });

  it("leave neither timer nor subscription nor listener behind", async () => {
    const connection = new FakeConnection();
    const element = await settings({ rules: [match()] }, { hass: homeWith(ENTITIES, connection) });
    connection.last(SPORTS).confirm();
    expect(connection.of(SPORTS)).toHaveLength(1);
    element.requestUpdate();
    element.remove();
    await vi.advanceTimersByTimeAsync(0);
    expect(connection.last(SPORTS).end).toHaveBeenCalledOnce();
    expect(connection.of(SPORTS)).toHaveLength(1);
    expect(connection.listeners.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
    document.body.append(element);
    await settled(element);
    expect(connection.of(SPORTS)).toHaveLength(2);
  });
});

describe("suggestions", () => {
  it("are added once, and the settings say so", async () => {
    const element = await settings({ rules: [RULES[0]!] });
    await press(element, ".suggest");
    expect(stored().map(({ name }) => name)).toEqual(["Morning", "Day", "Evening"]);
    expect(stored()[0]).toEqual(RULES[0]);
    const said = find(element, ".suggested");
    expect(said.getAttribute("aria-live")).toBe("polite");
    expect(textOf(said)).toBe("Added: Day, Evening");
    await press(element, ".suggest");
    expect(changes).toHaveLength(1);
    expect(textOf(said)).toBe("The suggestions are already there.");
  });
});

describe("after Home Assistant has taken control", () => {
  it.each([
    [true, false, true],
    [true, true, false],
    [false, false, false],
  ])("taken over: %s, card: %s, hint: %s", async (isTakenOver, hasCard, isTold) => {
    const element = await settings(undefined, { isTakenOver, hasCard });
    const text = 'Add the card "Full House Moment" to the page to see the area.';
    expect(findAll(element, ".note").map(textOf).includes(text)).toBe(isTold);
  });
});
