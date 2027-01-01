import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import { find, findAll, mount, textOf } from "../../../test/mount";
import { RUNNING, washer } from "../../../test/washer";
import { parseColor } from "../../core/color";
import { de } from "../../core/locales/de";
import { en } from "../../core/locales/en";
import { forgetDashboards } from "../../core/shown-dashboard";
import { KINDS } from "../../core/tokens";
import type { HomeAssistant } from "../../core/types";
import { tileEntities } from "../room-card";
import { homeOf, EMPTY_CONFIG } from "../base-card";
import type { CardEditor } from "./card-editor";
import { DESCRIPTIONS } from "./descriptions";

type Values = Record<string, unknown>;
interface Field {
  name: string;
  required?: boolean;
  selector: Record<string, Values>;
  context?: Values;
}
type NestedField = Field & { label: string; description?: string };
type Form = HTMLElement & {
  data: Values;
  schema: Field[];
  computeLabel: (field: Field) => string;
  computeHelper: (field: Field) => string | undefined;
};

const LIGHTS = ["light.a", "light.b", "light.c", "light.d", "light.e", "light.f"];

const home = (language = "en"): HomeAssistant =>
  fixtureHass(
    { bath: "Bath", kitchen: "Kitchen", attic: "Attic" },
    [
      { id: "light.bath", area: "bath" },
      ...LIGHTS.map((id) => ({ id, area: "kitchen" })),
      { id: "sensor.power", area: "kitchen" },
    ],
    language,
  );

let saved: Values[] = [];

// Home Assistant's form is only asked whether it exists.
beforeAll(() => {
  if (!customElements.get("ha-form"))
    customElements.define("ha-form", class extends HTMLElement {});
});
beforeEach(() => (saved = []));
afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
});

async function settled(element: CardEditor): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await element.updateComplete;
}

async function editor(
  card: keyof typeof DESCRIPTIONS,
  config: Values = {},
  hass = home(),
): Promise<CardEditor> {
  const element = await mount<CardEditor>("fh-card-editor", {
    hass,
    description: DESCRIPTIONS[card],
  });
  element.setConfig({ type: `custom:fh-${card}-card`, ...config });
  element.addEventListener("config-changed", (event) => {
    const { config: next } = (event as CustomEvent<{ config: Values }>).detail;
    saved.push(next);
    // Home Assistant hands every change back.
    element.setConfig(structuredClone(next));
  });
  await settled(element);
  return element;
}

const form = (element: CardEditor): Form => find<Form>(element, "ha-form");
const field = (element: CardEditor, name: string): Field =>
  form(element).schema.find((item) => item.name === name)!;
const names = (element: CardEditor): string[] => form(element).schema.map(({ name }) => name);
const fill = async (element: CardEditor, values: Values): Promise<void> => {
  const target = form(element);
  target.dispatchEvent(
    new CustomEvent("value-changed", { detail: { value: { ...target.data, ...values } } }),
  );
  await settled(element);
};
const buttons = (element: CardEditor): string[] => findAll(element, "button").map(textOf);
const press = async (element: CardEditor, label: string): Promise<void> => {
  findAll(element, "button")
    .find((button) => textOf(button) === label)!
    .click();
  await settled(element);
};
const optionsOf = ({ selector }: Field): { value: string; label: string }[] =>
  selector.select!.options as { value: string; label: string }[];
const nested = ({ selector }: Field): Record<string, NestedField> =>
  selector.object!.fields as Record<string, NestedField>;

const TAKE_OVER = "Use automatic selection as a start";
const AUTOMATIC = "Back to automatic";
const room = "custom:fh-room-card";

describe("fh-card-editor", () => {
  it("hands over the whole cleaned configuration, once and beyond its own borders", async () => {
    const element = await editor("room", { room: "bath", name: "", grid_options: { rows: null } });
    const heard: Event[] = [];
    const listen = (event: Event): unknown => heard.push(event);
    document.body.addEventListener("config-changed", listen);
    await fill(element, { icon: "mdi:bed" });
    document.body.removeEventListener("config-changed", listen);
    expect(heard).toHaveLength(1);
    expect(heard[0]!.composed).toBe(true);
    expect(saved).toStrictEqual([
      { type: room, room: "bath", grid_options: { rows: null }, icon: "mdi:bed" },
    ]);
  });

  it("neither stores nor reports what the form only echoes", async () => {
    const element = await editor("room", { room: "bath", color: "1,2,3" });
    await fill(element, {});
    expect(saved).toEqual([]);
    await fill(element, { name: "Spa" });
    expect(saved).toEqual([{ type: room, room: "bath", color: "1,2,3", name: "Spa" }]);
  });

  it("keeps what is being typed when the change comes back", async () => {
    const element = await editor("room", { room: "bath" });
    await fill(element, { name: " " });
    expect(form(element).data.name).toBe(" ");
    await fill(element, { name: "Den " });
    expect(form(element).data.name).toBe("Den ");
    await fill(element, { name: "  " });
    expect(form(element).data.name).toBe("  ");
    expect(saved).toEqual([
      { type: room, room: "bath", name: "Den " },
      { type: room, room: "bath" },
    ]);
  });

  it("takes a configuration that was changed elsewhere", async () => {
    const element = await editor("room", { room: "bath" });
    await fill(element, { name: "Den" });
    element.setConfig({ type: room, room: "kitchen" });
    await settled(element);
    expect(form(element).data).toMatchObject({ room: "kitchen" });
    expect(form(element).data.name).toBeUndefined();
  });

  it("does not throw for a card that is not finished or not right", async () => {
    for (const card of Object.keys(DESCRIPTIONS) as (keyof typeof DESCRIPTIONS)[]) {
      if (DESCRIPTIONS[card].note) continue;
      const element = await editor(card);
      expect(names(element).length).toBeGreaterThan(0);
    }
    const wrong = { buttons: "x", entities: 5, exclude: [null], color: "red", dashboard: "x" };
    for (const card of ["room", "devices", "active"] as const)
      expect(names(await editor(card, wrong)).length).toBeGreaterThan(0);
  });

  it("says where the settings are of a card that has none of its own", async () => {
    const element = await editor("hints");
    expect(textOf(find(element, ".note"))).toContain("the settings of the dashboard");
    expect(findAll(element, "ha-form, button")).toHaveLength(0);
  });

  it("points to the code when Home Assistant's form is missing", async () => {
    const element = await editor("room", { room: "bath" });
    element.hasForm = false;
    await element.updateComplete;
    expect(textOf(find(element, ".note"))).toContain("The form is not available here.");
    expect(findAll(element, "ha-form, button")).toHaveLength(0);
  });

  it("explains the fields in the language of the user", async () => {
    const element = await editor("room", {}, home("de"));
    const target = form(element);
    expect(target.computeLabel(field(element, "name"))).toBe("Name");
    expect(target.computeHelper(field(element, "name"))).toMatch(/^Leer:/);
    expect(target.computeHelper(field(element, "wide"))).toBeUndefined();
  });

  it("knows the dashboard the card is on, as soon as it answers", async () => {
    const strategy = { type: "custom:full-house", rooms: { bath: { hide: true } } };
    const hass = home();
    hass.callWS = (async () => ({ strategy })) as HomeAssistant["callWS"];
    const element = await editor("room", {}, hass);
    await vi.waitFor(() =>
      expect(optionsOf(field(element, "room")).map(({ value }) => value)).toEqual(["kitchen"]),
    );
  });

  it("follows the configuration the card carries", async () => {
    const dashboard = { type: "custom:full-house", rooms: { bath: { name: "Spa" } } };
    const element = await editor("room", { dashboard });
    expect(optionsOf(field(element, "room")).map(({ label }) => label)).toContain("Spa");
  });
});

describe("the editor of the room card", () => {
  it("offers exactly the recognised rooms", async () => {
    const element = await editor("room");
    expect(optionsOf(field(element, "room"))).toEqual([
      { value: "bath", label: "Bath" },
      { value: "kitchen", label: "Kitchen" },
    ]);
    expect(field(element, "room").required).toBe(true);
  });

  it("translates the colour and gives it back", async () => {
    const element = await editor("room", { room: "bath", color: "47, 122, 76" });
    expect(form(element).data.color).toEqual([47, 122, 76]);
    await fill(element, { color: [1, 20, 255] });
    expect(saved.at(-1)!.color).toBe("1, 20, 255");
    await press(element, "Automatic colour");
    expect(saved.at(-1)).toEqual({ type: room, room: "bath" });
    expect(buttons(element)).not.toContain("Automatic colour");
  });

  it("shows the colour a card has without its own, which is not stored", async () => {
    const hass = home();
    const element = await editor("room", { room: "kitchen" }, hass);
    const kitchen = homeOf(hass, EMPTY_CONFIG).rooms.find(({ id }) => id === "kitchen")!;
    expect(form(element).data.color).toEqual(parseColor(kitchen.color));
    await fill(element, { name: "Galley" });
    expect(saved).toEqual([{ type: room, room: "kitchen", name: "Galley" }]);
    const device = await editor("entity", { entity: "light.bath" });
    expect(form(device).data.color).toEqual(parseColor(KINDS.light.light));
  });

  it("shows a colour written as a list and leaves it as it is", async () => {
    const element = await editor("room", { room: "bath", color: [47, 122, 76] });
    expect(form(element).data.color).toEqual([47, 122, 76]);
    await fill(element, { name: "Spa" });
    expect(saved[0]!.color).toEqual([47, 122, 76]);
  });

  it.each(["value", "subtitle"])("forgets the attribute with the entity: %s", async (part) => {
    const [entity, attribute] = [`${part}_entity`, `${part}_attribute`];
    const element = await editor("room", {
      room: "bath",
      [entity]: "sensor.power",
      [attribute]: "unit",
    });
    expect(field(element, attribute)).toMatchObject({
      selector: { attribute: {} },
      context: { filter_entity: entity },
    });
    await fill(element, { [entity]: undefined });
    expect(saved).toEqual([{ type: room, room: "bath" }]);
    expect(names(element)).not.toContain(attribute);
  });

  it.each(["value", "subtitle"])("forgets an attribute that is not there: %s", async (part) => {
    const [entity, attribute] = [`${part}_entity`, `${part}_attribute`];
    const hass = home();
    const element = await editor(
      "room",
      { room: "bath", [entity]: "sensor.power", [attribute]: "friendly_name" },
      hass,
    );
    const [named, bare] = ["light.named", "light.bare"];
    hass.states[named] = { entity_id: named, state: "on", attributes: { friendly_name: "A" } };
    hass.states[bare] = { entity_id: bare, state: "on", attributes: {} };
    await fill(element, { [entity]: named });
    await fill(element, { [entity]: bare });
    expect(saved).toEqual([
      { type: room, room: "bath", [entity]: named, [attribute]: "friendly_name" },
      { type: room, room: "bath", [entity]: bare },
    ]);
  });

  it.each([
    [false, 3],
    [true, 5],
  ])("starts from the automatic buttons, wide: %s", async (wide, count) => {
    const hass = home();
    const element = await editor("room", { room: "kitchen", ...(wide && { wide }) }, hass);
    expect(buttons(element)).toEqual([TAKE_OVER]);
    await press(element, TAKE_OVER);
    const kitchen = homeOf(hass, EMPTY_CONFIG).rooms.find(({ id }) => id === "kitchen")!;
    const own = tileEntities(hass, kitchen, count).map((entity) => ({ entity }));
    expect(own).toHaveLength(count);
    expect(saved.at(-1)!.buttons).toEqual(own);
    expect(buttons(element)).toEqual([AUTOMATIC]);
    await press(element, AUTOMATIC);
    expect(saved.at(-1)).toEqual({ type: room, room: "kitchen", ...(wide && { wide }) });
  });

  it.each([
    ["kitchen", [...LIGHTS.slice(0, 3), "binary_sensor.a"]],
    ["attic", ["binary_sensor.attic"]],
  ])("takes the first presence sensor over as the last button: %s", async (id, expected) => {
    const attributes = { device_class: "occupancy" };
    const hass = fixtureHass({ kitchen: "Kitchen", attic: "Attic" }, [
      ...LIGHTS.map((light) => ({ id: light, area: "kitchen" })),
      { id: "binary_sensor.a", area: "kitchen", attributes },
      { id: "binary_sensor.b", area: "kitchen", attributes },
      { id: "binary_sensor.attic", area: "attic", attributes },
    ]);
    await press(await editor("room", { room: id }, hass), TAKE_OVER);
    expect(saved.at(-1)!.buttons).toEqual(expected.map((entity) => ({ entity })));
  });

  it("offers no start where there is no room yet", async () => {
    expect(buttons(await editor("room"))).toEqual([]);
  });

  it("keeps the own buttons when the room changes", async () => {
    const own = [{ entity: "light.bath", icon: "mdi:lamp", note: false }];
    const element = await editor("room", { room: "bath", buttons: own });
    await fill(element, { room: "kitchen" });
    expect(saved).toEqual([{ type: room, room: "kitchen", buttons: own }]);
  });

  it("offers the actions that fit, a toggle only for a single device", async () => {
    const forRoom = ["more-info", "navigate", "url", "perform-action", "assist", "none"];
    const element = await editor("room", { room: "bath" });
    expect(field(element, "tap_action").selector.ui_action!.actions).toEqual(forRoom);
    const button = nested(field(element, "buttons")).tap_action!;
    expect(button.selector.ui_action!.actions).toEqual(["toggle", ...forRoom]);
    const entity = await editor("entity", { entity: "light.a" });
    expect(field(entity, "tap_action").selector.ui_action!.actions).toEqual(["toggle", ...forRoom]);
  });

  it("names the fields of a button, because Home Assistant takes the names from there", async () => {
    const element = await editor("room", { room: "bath" }, home("de"));
    const { selector } = field(element, "buttons");
    expect(selector.object).toMatchObject({ multiple: true, label_field: "entity" });
    const fields = nested(field(element, "buttons"));
    expect(Object.keys(fields)).toEqual(["entity", "icon", "tap_action"]);
    expect(fields.icon!.label).toBe("Symbol");
    expect(fields.entity!.required).toBe(true);
  });
});

describe("the help beside a field", () => {
  const helperOf = async (
    card: "room" | "entity",
    name: string,
    language: string,
  ): Promise<string> => {
    const element = await editor(card, { room: "bath", entity: "light.a" }, home(language));
    return form(element).computeHelper(field(element, name))!;
  };

  /** The name of a style in the settings, without its explanation. */
  const nameOf = (style: string): string => style.split(" – ")[0]!;

  it.each([
    ["en", en, /^Without a choice: /],
    ["de", de, /^Ohne Auswahl: /],
  ])("tells what a colour field shows without a choice: %s", async (language, texts, start) => {
    const [ofRoom, ofDevice] = [
      await helperOf("room", "color", language),
      await helperOf("entity", "color", language),
    ];
    expect(ofRoom).toMatch(start);
    expect(ofRoom).not.toContain(nameOf(texts.style_sky));
    expect(ofRoom).toContain(nameOf(texts.style_focus));
    expect(ofDevice).toMatch(start);
    expect(ofDevice).toContain(nameOf(texts.style_focus));
  });

  it.each([
    ["en", /holding/i, /always/i],
    ["de", /gedrückt halten/i, /immer/i],
  ])("does not promise that holding works everywhere: %s", async (language, holding, promise) => {
    const element = await editor("room", { room: "bath" }, home(language));
    const { description } = nested(field(element, "buttons")).tap_action!;
    expect(description).toMatch(holding);
    expect(description).not.toMatch(promise);
  });

  it("tells what counts as a room", async () => {
    expect(await helperOf("room", "room", "en")).toBe(
      "Rooms are the areas with devices in Home Assistant",
    );
    expect(await helperOf("room", "room", "de")).toBe(
      "Räume sind die Bereiche mit Geräten in Home Assistant",
    );
  });
});

describe("plain ids among the buttons", () => {
  it("are shown as entries and kept", async () => {
    const element = await editor("room", { room: "bath", buttons: ["light.a", "light.b"] });
    const entries = [{ entity: "light.a" }, { entity: "light.b" }];
    expect(form(element).data.buttons).toEqual(entries);
    expect(buttons(element)).toEqual([AUTOMATIC]);
    await fill(element, { name: "Spa" });
    expect(saved.at(-1)!.buttons).toEqual(["light.a", "light.b"]);
    await fill(element, { buttons: [...entries, { entity: "light.c", icon: "mdi:lamp" }] });
    expect(saved.at(-1)!.buttons).toEqual([...entries, { entity: "light.c", icon: "mdi:lamp" }]);
  });
});

describe("a change in one field", () => {
  const tap_action = {
    action: "perform-action",
    perform_action: "light.turn_on",
    data: { flash: false, note: "", list: [] },
  };
  const grid_options = { columns: 6, rows: null };
  const dashboard = { type: "custom:full-house", style: "sky", hide: [] };
  const kept = { dashboard, grid_options, note: { deep: [false, null, ""] } };
  const entry = { entity: "light.a", name: "Lamp", icon: "mdi:lamp" };

  const EVERY_OPTION: Record<
    Exclude<keyof typeof DESCRIPTIONS, "hints">,
    { config: Values; change: Values }
  > = {
    room: {
      config: {
        room: "bath",
        wide: true,
        name: "Spa",
        icon: "mdi:bathtub",
        color: "1,2,3",
        subtitle: "Upstairs",
        subtitle_entity: "sensor.power",
        subtitle_attribute: "unit",
        hide_subtitle: true,
        value_entity: "sensor.power",
        value_attribute: "unit",
        hide_value: true,
        buttons: ["light.b", { entity: "light.a", icon: "mdi:lamp", tap_action }],
        hide_buttons: true,
        tap_action,
      },
      change: { name: "Den" },
    },
    entity: {
      config: {
        ...entry,
        full_name: true,
        color: [1, 2, 3],
        hide_control: true,
        tap_action,
      },
      change: { name: "Den" },
    },
    devices: {
      config: {
        entities: ["light.b", entry, { entity: "light.c" }],
        robots: true,
        full_name: true,
      },
      change: { full_name: undefined },
    },
    active: {
      config: {
        areas: ["bath"],
        exclude: ["light.b", { entity: "light.a", note: false }],
        row: true,
      },
      change: { areas: ["kitchen"] },
    },
    header: {
      config: { room: "bath", title: "Spa", hide_date: true, hide_chips: ["weather", "humidity"] },
      change: { title: "Den" },
    },
    heading: { config: { heading: "Lights", icon: "mdi:lamp" }, change: { heading: "Lamps" } },
  };
  const cards = Object.keys(EVERY_OPTION) as (keyof typeof EVERY_OPTION)[];

  it.each(cards)("leaves everything else as it is: %s", async (card) => {
    const { config, change } = EVERY_OPTION[card];
    const element = await editor(card, { ...config, ...kept });
    // Nobody may add an option without adding it above.
    expect(Object.keys(config)).toEqual(expect.arrayContaining(names(element)));
    await fill(element, change);
    const { type, ...rest } = { type: `custom:fh-${card}-card`, ...config, ...kept, ...change };
    const expected = Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value !== undefined),
    );
    expect(saved).toStrictEqual([{ type, ...expected }]);
    const shown = document.createElement(`fh-${card}-card`) as HTMLElement & {
      setConfig(config: Values): void;
    };
    expect(() => shown.setConfig(saved[0]!)).not.toThrow();
  });

  it.each(["lamplight", "rooms", "sky", "focus"])(
    "does not store the colour a device has by itself: %s",
    async (style) => {
      const dashboard = { type: "custom:full-house", style };
      const hass = home();
      const element = await editor("entity", { entity: "light.a", dashboard }, hass);
      const kitchen = homeOf(hass, EMPTY_CONFIG).rooms.find(({ id }) => id === "kitchen")!;
      const color = style === "rooms" ? kitchen.color : KINDS.light.light;
      expect(form(element).data.color).toEqual(parseColor(color));
      await fill(element, {});
      expect(saved).toEqual([]);
      await fill(element, { name: "Lamp" });
      expect(saved).toEqual([
        { type: "custom:fh-entity-card", entity: "light.a", dashboard, name: "Lamp" },
      ]);
    },
  );
});

describe("the editor of the devices card", () => {
  const devices = "custom:fh-devices-card";

  it("stores an entry with nothing but an entity as its id", async () => {
    const element = await editor("devices", { entities: ["light.a"] });
    expect(form(element).data.entities).toEqual([{ entity: "light.a" }]);
    await fill(element, {
      entities: [
        { entity: "light.a", name: "" },
        { entity: "light.b", name: "Lamp" },
        { entity: "light.c", note: 1 },
      ],
    });
    expect(saved).toEqual([
      {
        type: devices,
        entities: ["light.a", { entity: "light.b", name: "Lamp" }, { entity: "light.c", note: 1 }],
      },
    ]);
  });

  it("keeps an emptied list, which the card cannot do without", async () => {
    const element = await editor("devices", { entities: ["light.a"] });
    await fill(element, { entities: [] });
    await fill(element, { full_name: true });
    expect(saved).toEqual([
      { type: devices, entities: [] },
      { type: devices, entities: [], full_name: true },
    ]);
  });
});

describe("the editor of the list of robots", () => {
  const type = "custom:fh-devices-card";
  const isRequired = (element: CardEditor): unknown => field(element, "entities").required;

  it("shows that the robots are chosen, and asks for no devices", async () => {
    const element = await editor("devices", { robots: true });
    expect(form(element).data.robots).toBe(true);
    expect(isRequired(element)).toBe(false);
    await fill(element, { full_name: true });
    expect(saved).toEqual([{ type, robots: true, full_name: true }]);
  });

  it("turns the switch off with the first device, and drops the devices with the switch", async () => {
    const element = await editor("devices", { robots: true });
    await fill(element, { entities: [{ entity: "light.a" }] });
    expect(form(element).data.robots).toBeFalsy();
    expect(isRequired(element)).toBe(true);
    await fill(element, { robots: true });
    await fill(element, { robots: false });
    expect(saved).toEqual([
      { type, entities: ["light.a"] },
      { type, robots: true },
      { type, entities: [] },
    ]);
  });

  it("shows the switch off where devices win", async () => {
    const element = await editor("devices", { robots: true, entities: ["light.a"] });
    expect(form(element).data.robots).toBe(false);
    expect(isRequired(element)).toBe(true);
  });
});

describe("the editor of the active card", () => {
  const active = "custom:fh-active-card";
  const exclude = [{ entity: "light.a", note: 1 }, "light.b"];

  it("leaves entries with more than an id as they are", async () => {
    const element = await editor("active", { exclude });
    expect(form(element).data.exclude).toEqual(["light.a", "light.b"]);
    await fill(element, { areas: ["bath"] });
    await fill(element, { exclude: ["light.a", "light.c"] });
    expect(saved).toEqual([
      { type: active, areas: ["bath"], exclude },
      { type: active, areas: ["bath"], exclude: [exclude[0], "light.c"] },
    ]);
  });
});

describe("the rooms in the editor of the active card", () => {
  const AREAS = { cellar: "Cellar", empty: "Empty", living: "Living" };
  const withDryer = (): HomeAssistant =>
    fixtureHass(AREAS, [
      { id: "light.living", area: "living" },
      ...washer(RUNNING, "dryer", "cellar"),
    ]);
  const areas = (element: CardEditor) => optionsOf(field(element, "areas"));

  it("include an area that has only a machine, by its name in the settings", async () => {
    expect(areas(await editor("active", {}, withDryer()))).toEqual([
      { value: "cellar", label: "Cellar" },
      { value: "living", label: "Living" },
    ]);
    const dashboard = { type: "custom:full-house", rooms: { cellar: { name: "Laundry" } } };
    expect(areas(await editor("active", { dashboard }, withDryer()))[0]).toEqual({
      value: "cellar",
      label: "Laundry",
    });
  });

  it("do not include it when the machine is left out, nor on other cards", async () => {
    const topics = { leave_out: ["sensor.dryer_state"] };
    const dashboard = { type: "custom:full-house", topics };
    expect(areas(await editor("active", { dashboard }, withDryer()))).toHaveLength(1);
    expect(optionsOf(field(await editor("header", {}, withDryer()), "room"))).toHaveLength(1);
  });
});

describe("the editor of the header card", () => {
  const chips = (element: CardEditor): string[] =>
    optionsOf(field(element, "hide_chips")).map(({ value }) => value);

  it("offers the chips of the home or those of a room", async () => {
    const element = await editor("header", { hide_chips: ["weather"] });
    expect(chips(element)).toEqual([
      "weather",
      "hints",
      "problems",
      "lights",
      "openings",
      "device",
      "batteries",
      "all_good",
      "people",
      "dark_mode",
    ]);
    await fill(element, { room: "bath" });
    expect(chips(element)).toEqual(["temperature", "humidity", "presence", "dark_mode"]);
    expect(names(element)).not.toContain("hide_date");
    expect(saved.at(-1)!.hide_chips).toEqual(["weather"]);
  });

  it("offers the next event only where there is a date, and does not store that it is off", async () => {
    const element = await editor("header", {});
    expect(names(element)).toContain("next_event");
    await fill(element, { next_event: true });
    expect(saved.at(-1)!.next_event).toBe(true);
    await fill(element, { next_event: false });
    expect(saved.at(-1)!).not.toHaveProperty("next_event");
    await fill(element, { hide_date: true });
    expect(names(element)).not.toContain("next_event");
  });
});
