import { ADA, BEN, scale, seenBy, watch } from "../../test/activity";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../test/fixture";
import { contact, detector, machine } from "../../test/homes/parts";
import { repository, speedTest } from "../../test/homes/topic-pages";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { StyleBackground } from "../core/background";
import type { FullHouseConfig, MomentRule } from "../core/config";
import { t } from "../core/i18n";
import { forgetDashboards, noteDashboard } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { BackgroundSettings } from "./background-settings";
import { FullHouseStrategy } from "./dashboard";
import type { MomentSettings } from "./moment-settings";
import type { SettingsEditor } from "./settings-editor";

const type = "custom:full-house";
type Form = HTMLElement & { data: Record<string, unknown>; schema: { name: string }[] };

let saved: FullHouseConfig[] = [];

// Home Assistant's form is only asked whether it exists.
beforeAll(() => {
  if (!customElements.get("ha-form"))
    customElements.define("ha-form", class extends HTMLElement {});
});
beforeEach(() => (saved = []));
afterEach(() => document.body.replaceChildren());

async function editor(
  config: Partial<FullHouseConfig> = {},
  others: FixtureEntity[] = [],
): Promise<SettingsEditor> {
  const hass = fixtureHass({ bath: "Bath", kitchen: "Kitchen" }, [
    { id: "light.bath", area: "bath", attributes: { friendly_name: "Mirror" } },
    { id: "light.kitchen", area: "kitchen" },
    ...others,
  ]);
  const element = await mount<SettingsEditor>("fh-settings-editor", { hass });
  element.setConfig({ type, ...config });
  element.addEventListener("config-changed", (event) => {
    const { config: next } = (event as CustomEvent<{ config: FullHouseConfig }>).detail;
    saved.push(next);
    // Home Assistant hands every change back.
    element.setConfig(structuredClone(next));
  });
  await settled(element);
  return element;
}

async function settled(element: SettingsEditor): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await element.updateComplete;
}

const press = async (element: SettingsEditor, selector: string): Promise<void> => {
  find(element, selector).click();
  await settled(element);
};
const labelled = (label: string): string => `button[aria-label="${label}"]`;
const rows = (element: SettingsEditor, list: string): string[] =>
  findAll(element, `ul[data-list=${list}] > li`).map(textOf);
const fill = async (element: SettingsEditor, selector: string, values: object): Promise<void> => {
  const form = find<Form>(element, `${selector} ha-form`);
  form.dispatchEvent(
    new CustomEvent("value-changed", { detail: { value: { ...form.data, ...values } } }),
  );
  await settled(element);
};
const down = async (element: SettingsEditor, label: string, list = ""): Promise<void> => {
  find(element, `${list && `ul[data-list=${list}] `}${labelled(label)}`).dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
  );
  await settled(element);
};
const problem = (element: SettingsEditor): string =>
  findAll(element, ".problem").map(textOf).join();

describe("fh-settings-editor", () => {
  it("is what Home Assistant gets for the dashboard", () => {
    expect(FullHouseStrategy.getConfigElement().localName).toBe("fh-settings-editor");
    expect("noEditor" in FullHouseStrategy).toBe(false);
  });

  it("refuses a configuration that is not valid, so that its code is shown", async () => {
    const element = await editor();
    expect(() => element.setConfig({ type, style: "loud" as never })).toThrow(/style/);
  });

  it.each([
    ["says there are no rooms when nothing is there", [], /^No rooms yet/],
    ["does not say so while devices wait for an area", [{ id: "light.lost" }], /^New rooms appear/],
  ])("%s", async (_title, entities, note) => {
    const element = await mount<SettingsEditor>("fh-settings-editor", {
      hass: fixtureHass({}, entities),
    });
    element.setConfig({ type });
    await settled(element);
    expect(textOf(find(element, "[data-group=rooms] .note"))).toMatch(note);
  });

  it("stores the title, but not the default style", async () => {
    const element = await editor();
    expect(find<Form>(element, "[data-group=style_and_background] ha-form").data.style).toBe(
      "lamplight",
    );
    await fill(element, "[data-group=general]", { title: "Our home" });
    await fill(element, "[data-group=style_and_background]", { style: "sky" });
    await fill(element, "[data-group=style_and_background]", { style: "lamplight" });
    await fill(element, "[data-group=general]", { title: "" });
    expect(saved).toEqual([
      { type, title: "Our home" },
      { type, title: "Our home", style: "sky" },
      { type, title: "Our home" },
      { type },
    ]);
  });

  it("offers five styles and drops the former name with the next change", async () => {
    const element = await editor({ style: "air" });
    const form = find<Form>(element, "[data-group=style_and_background] ha-form");
    expect(form.data.style).toBe("lamplight");
    const { schema } = form as unknown as { schema: { name: string; selector: object }[] };
    expect(schema.find(({ name }) => name === "style")!.selector).toMatchObject({
      select: {
        options: ["lamplight", "rooms", "sky", "focus", "theme"].map((value) => ({ value })),
      },
    });
    await fill(element, "[data-group=general]", { title: "Our home" });
    expect(saved).toEqual([{ type, title: "Our home" }]);
  });

  describe("style and background", () => {
    const group = (element: SettingsEditor, name: string): HTMLDetailsElement =>
      find<HTMLDetailsElement>(element, `[data-group=${name}]`);

    it("have a group of their own below the general settings, closed at first", async () => {
      const element = await editor();
      const look = group(element, "style_and_background");
      expect(textOf(find(element, "[data-group=style_and_background] > summary"))).toBe(
        "Style and background",
      );
      expect(group(element, "general").nextElementSibling).toBe(look);
      expect(look.open).toBe(false);
      expect(group(element, "general").open).toBe(true);
    });

    it("leave the title and the weather to the general settings", async () => {
      const element = await editor();
      const { schema } = find<Form>(element, "[data-group=general] ha-form");
      expect(schema.map(({ name }) => name)).toEqual(["title", "weather"]);
      expect(findAll(element, "[data-group=general] fh-background-settings")).toHaveLength(0);
    });

    it("stay open when something is changed, and keep what was entered when closed", async () => {
      const element = await editor();
      const look = group(element, "style_and_background");
      const background = find<BackgroundSettings>(element, "fh-background-settings");
      look.open = true;
      await fill(element, "[data-group=style_and_background]", { style: "sky" });
      expect(look.open).toBe(true);
      // Colours that nobody has changed yet are entered, but not handed over.
      await background.updateComplete;
      const colors = findAll(background, ".choices button").find(
        (button) => textOf(button) === "Colours",
      )!;
      colors.click();
      await background.updateComplete;
      look.open = false;
      await fill(element, "[data-group=general]", { title: "Our home" });
      look.open = true;
      await settled(element);
      expect(find(element, "fh-background-settings")).toBe(background);
      expect(colors.getAttribute("aria-pressed")).toBe("true");
      expect(saved.at(-1)).toEqual({ type, style: "sky", title: "Our home" });
    });
  });

  describe("own colour", () => {
    const fields = (element: SettingsEditor): string[] =>
      find<Form>(element, "[data-group=style_and_background] ha-form").schema.map(
        ({ name }) => name,
      );

    it("is offered in the style focus only", async () => {
      // Last, so that the button for the standard colour stands right below it.
      expect(fields(await editor({ style: "focus" }))).toEqual(["style", "accent_color"]);
      for (const style of ["lamplight", "rooms", "sky", "theme"] as const)
        expect(fields(await editor({ style, accent_color: "1, 2, 3" }))).not.toContain(
          "accent_color",
        );
    });

    it("starts with the standard, is stored and goes back to it", async () => {
      const element = await editor({ style: "focus" });
      const form = find<Form>(element, "[data-group=style_and_background] ha-form");
      expect(form.data.accent_color).toEqual([18, 112, 122]);
      expect(findAll(element, ".reset-accent")).toHaveLength(0);
      await fill(element, "[data-group=style_and_background]", { accent_color: [200, 30, 90] });
      await press(element, ".reset-accent");
      expect(saved).toEqual([
        { type, style: "focus", accent_color: "200, 30, 90" },
        { type, style: "focus" },
      ]);
    });

    it("is not stored when it is the standard", async () => {
      const element = await editor({ style: "focus", accent_color: "1, 2, 3" });
      await fill(element, "[data-group=style_and_background]", { accent_color: [18, 112, 122] });
      expect(saved).toEqual([{ type, style: "focus" }]);
    });

    it("outlasts a change of the style", async () => {
      const element = await editor({ style: "focus", accent_color: "1, 2, 3" });
      await fill(element, "[data-group=style_and_background]", { style: "sky" });
      await fill(element, "[data-group=style_and_background]", { style: "focus" });
      expect(saved.at(-1)).toEqual({ type, style: "focus", accent_color: "1, 2, 3" });
    });
  });

  it("offers the colour of the theme only in lamplight and stores it only when it is on", async () => {
    const element = await editor();
    const look = () => find<Form>(element, "[data-group=style_and_background] ha-form");
    const names = () => look().schema.map(({ name }) => name);
    expect(names()).toEqual(["style", "theme_color"]);
    expect(look().data.theme_color).toBe(false);
    await fill(element, "[data-group=style_and_background]", { theme_color: true });
    expect(look().data.theme_color).toBe(true);
    await fill(element, "[data-group=style_and_background]", { theme_color: false });
    expect(saved).toEqual([{ type, theme_color: true }, { type }]);
    await fill(element, "[data-group=style_and_background]", { style: "rooms" });
    expect(names()).toEqual(["style"]);
  });

  describe("own background", () => {
    const night = { night: { colors: ["#000000"] } };
    const part = (element: SettingsEditor) =>
      find<BackgroundSettings>(element, "fh-background-settings");
    const choose = async (
      element: SettingsEditor,
      value: StyleBackground | undefined,
    ): Promise<void> => {
      part(element).dispatchEvent(new CustomEvent("background-changed", { detail: { value } }));
      await settled(element);
    };

    it("stands below the style and is stored for the one that is chosen", async () => {
      const element = await editor({ backgrounds: { rooms: night } });
      const look = find(element, "[data-group=style_and_background] .content");
      expect([...look.children].map(({ localName }) => localName)).toEqual([
        "ha-form",
        "fh-background-settings",
      ]);
      await fill(element, "[data-group=style_and_background]", { style: "sky" });
      await choose(element, night);
      expect(saved.at(-1)).toEqual({
        type,
        style: "sky",
        backgrounds: { rooms: night, sky: night },
      });
      await choose(element, undefined);
      expect(saved.at(-1)).toEqual({ type, style: "sky", backgrounds: { rooms: night } });
      expect(part(element).config).toEqual(saved.at(-1));
    });

    it("is there after Take control", async () => {
      const element = await editor();
      element.isTakenOver = true;
      await settled(element);
      await choose(element, night);
      expect(saved).toEqual([{ type, backgrounds: { lamplight: night } }]);
    });

    it("stays usable without Home Assistant's form", async () => {
      const element = await editor();
      element.hasForm = false;
      await settled(element);
      await choose(element, night);
      expect(saved).toEqual([{ type, backgrounds: { lamplight: night } }]);
    });
  });

  it("chooses the weather and goes back to the automatic one", async () => {
    const element = await editor();
    await fill(element, "[data-group=general]", { weather: "weather.home" });
    await fill(element, "[data-group=general]", { weather: undefined });
    expect(saved).toEqual([{ type, weather: "weather.home" }, { type }]);
  });

  it("writes only the field that was changed", async () => {
    const element = await editor({
      title: 2026 as never,
      rooms: { bath: { name: 5 as never } },
      views: [{ title: "A", cards: [] }],
    });
    await fill(element, "[data-group=style_and_background]", { style: "sky" });
    await press(element, labelled("Edit: 5"));
    await fill(element, "[data-list=rooms]", { icon: "mdi:shower" });
    await press(element, labelled("Edit: A"));
    await fill(element, "[data-list=pages]", { title: "B" });
    expect(saved.at(-1)).toEqual({
      type,
      title: 2026,
      style: "sky",
      rooms: { bath: { name: 5, icon: "mdi:shower" } },
      views: [{ title: "B", cards: [] }],
    });
  });

  it("keeps the space between two words while they are typed", async () => {
    const element = await editor();
    await fill(element, "[data-group=general]", { title: "Our " });
    expect(find<Form>(element, "[data-group=general] ha-form").data.title).toBe("Our ");
    await fill(element, "[data-group=general]", { title: "  " });
    expect(saved.at(-1)).toEqual({ type });
  });

  it("sorts rooms with the keyboard and goes back to the names", async () => {
    const element = await editor();
    expect(rows(element, "rooms")).toEqual(["Bath", "Kitchen"]);
    await down(element, "Move: Bath");
    expect(rows(element, "rooms")).toEqual(["Kitchen", "Bath"]);
    expect(textOf(find(element, ".announcement"))).toBe("Bath: 2 / 2");
    await press(element, ".reset-order");
    expect(saved).toEqual([{ type, room_order: ["kitchen", "bath"] }, { type }]);
  });

  it("hides a room, which stays in the list", async () => {
    const element = await editor();
    await press(element, labelled("Hide: Bath"));
    expect(saved).toEqual([{ type, rooms: { bath: { hide: true } } }]);
    expect(rows(element, "rooms")).toEqual(["Bath", "Kitchen"]);
    await press(element, labelled("Show: Bath"));
    expect(saved[1]).toEqual({ type });
  });

  it("changes a room and gives its colour back", async () => {
    const element = await editor();
    await press(element, labelled("Edit: Bath"));
    expect(find<Form>(element, "[data-list=rooms] ha-form").data.color).toEqual([47, 122, 76]);
    await fill(element, "[data-list=rooms]", { name: "Wellness" });
    expect(saved.pop()!.rooms).toEqual({ bath: { name: "Wellness" } });
    await fill(element, "[data-list=rooms]", { name: "Spa", color: [1, 20, 255] });
    expect(saved[0]!.rooms).toEqual({ bath: { name: "Spa", color: "1, 20, 255" } });
    expect(find<Form>(element, "[data-list=rooms] ha-form").data.color).toEqual([1, 20, 255]);
    await press(element, ".reset-color");
    expect(saved[1]!.rooms).toEqual({ bath: { name: "Spa" } });
  });

  it("hides devices", async () => {
    const element = await editor();
    await fill(element, "[data-group=hidden_devices]", { hide: ["light.bath"] });
    expect(saved).toEqual([{ type, hide: ["light.bath"] }]);
  });

  it("leaves hints out, and shows which ones", async () => {
    const element = await editor({ hints: { leave_out: [{ entity: "sensor.a" }] } });
    const group = "[data-group=left_out_hints]";
    expect(textOf(find(element, group))).toContain("Dangers always appear");
    await fill(element, group, { leave_out: ["sensor.a", "plant.b"] });
    expect(saved).toEqual([{ type, hints: { leave_out: [{ entity: "sensor.a" }, "plant.b"] } }]);
    await fill(element, group, { leave_out: [] });
    expect(saved.at(-1)).toEqual({ type });
  });

  it("adds a page and keeps it open while its address is typed", async () => {
    const element = await editor();
    await press(element, ".add-page");
    expect(saved[0]!.views).toEqual([{ title: "New page", path: "page-1", cards: [] }]);
    const form = find(element, "[data-list=pages] ha-form");
    await fill(element, "[data-list=pages]", { path: "e" });
    await fill(element, "[data-list=pages]", { path: "en", title: "Energy" });
    expect(find(element, "[data-list=pages] ha-form")).toBe(form);
    expect(saved.at(-1)!.views).toEqual([{ title: "Energy", path: "en", cards: [] }]);
  });

  it("stores the cards of a page", async () => {
    const element = await editor({ views: [{ title: "A", cards: [] }] });
    await press(element, labelled("Edit: A"));
    const cards = [{ type: "markdown", content: "x" }];
    find(element, "fh-cards-editor").dispatchEvent(
      new CustomEvent("fh-cards-changed", { detail: { cards, isValid: true } }),
    );
    expect(saved[0]!.views![0]!.cards).toEqual(cards);
  });

  it("neither saves nor leaves code that is not valid, but lets the page go", async () => {
    const element = await editor({ views: [{ title: "A", cards: [] }] });
    await press(element, labelled("Edit: A"));
    find(element, "fh-cards-editor").dispatchEvent(
      new CustomEvent("fh-cards-changed", { detail: { cards: [], isValid: false } }),
    );
    await settled(element);
    expect(saved).toEqual([]);
    expect(problem(element)).toContain("not valid");
    await press(element, labelled("Edit: A"));
    expect(findAll(element, "fh-cards-editor")).toHaveLength(1);
    await press(element, labelled("Remove: A"));
    expect(saved).toEqual([{ type }]);
    expect(problem(element)).toBe("");
  });

  it("keeps the open page open when it is moved, and its place in `views`", async () => {
    const views = [
      { title: "A", cards: [] },
      { title: "B", cards: [] },
    ];
    const element = await editor({ views });
    await press(element, labelled("Edit: A"));
    await down(element, "Move: A");
    expect(rows(element, "pages")).toEqual(["B", "A"]);
    expect(saved).toEqual([{ type, views, bar: { order: ["page-2"] } }]);
    expect(find<Form>(element, "[data-list=pages] ha-form").data.title).toBe("A");
  });

  it("says why a change does not count and keeps what was typed", async () => {
    const element = await editor({ views: [{ title: "A", cards: [] }] });
    await press(element, labelled("Edit: A"));
    await fill(element, "[data-list=pages]", { path: "room-a" });
    expect(saved).toEqual([]);
    expect(problem(element)).toContain("room-");
    expect(find<Form>(element, "[data-list=pages] ha-form").data.path).toBe("room-a");
    await fill(element, "[data-list=pages]", { path: "a" });
    expect(problem(element)).toBe("");
    expect(saved).toHaveLength(1);
  });

  it("adds a popup for a device and stores it once it says something", async () => {
    const element = await editor();
    const adding = "[data-group=popups] .content >";
    await fill(element, adding, { entity: "light.bath" });
    expect(rows(element, "popups")).toEqual(["MirrorThis device only"]);
    expect(saved).toEqual([]);
    await fill(element, "[data-list=popups]", { title: "Glow" });
    expect(saved).toEqual([{ type, popups: { entities: { "light.bath": { title: "Glow" } } } }]);
  });

  it("leaves the address empty while it is replaced", async () => {
    const element = await editor({ views: [{ title: "A", path: "old", cards: [] }] });
    await press(element, labelled("Edit: A"));
    await fill(element, "[data-list=pages]", { path: "" });
    expect(find<Form>(element, "[data-list=pages] ha-form").data.path).toBe("");
    expect(saved).toEqual([]);
    await fill(element, "[data-list=pages]", { path: "new" });
    expect(saved[0]!.views![0]!.path).toBe("new");
  });

  it("offers every kind of device that has a popup", async () => {
    const element = await editor();
    const form = find<Form>(element, "[data-group=popups] .content > ha-form");
    const { selector } = form.schema[1] as unknown as {
      selector: { select: { options: { value: string }[] } };
    };
    const kinds = selector.select.options.map(({ value }) => value);
    expect(kinds).toEqual(expect.arrayContaining(["light", "camera", "plant", "humidifier"]));
  });

  it("forgets a popup whose content was all it had", async () => {
    const element = await editor({ popups: { domains: { light: { add: [] } } } });
    await press(element, labelled("Edit: light"));
    await press(element, ".reset-content");
    expect(saved).toEqual([{ type }]);
  });

  it("resets the content of a popup and keeps its title", async () => {
    const element = await editor({
      popups: { domains: { light: { title: "Light", sections: ["history"] } } },
    });
    await press(element, labelled("Edit: light"));
    await press(element, ".reset-content");
    expect(saved[0]!.popups).toEqual({ domains: { light: { title: "Light" } } });
    await press(element, labelled("Reset to default: light"));
    expect(saved[1]).toEqual({ type });
  });

  it("shows a colour that is written as a list", async () => {
    const color = [47, 122, 76] as unknown as string;
    const element = await editor({ rooms: { kitchen: { color } } });
    await press(element, labelled("Edit: Kitchen"));
    expect(find<Form>(element, "[data-list=rooms] ha-form").data.color).toEqual([47, 122, 76]);
  });

  it("points to the code when Home Assistant's form is missing", async () => {
    const element = await editor();
    element.hasForm = false;
    await element.updateComplete;
    expect(textOf(find(element, ".note"))).toContain("in the code of the dashboard");
    expect(findAll(element, "ha-form")).toHaveLength(0);
  });
});

describe("colours of the settings", () => {
  it("are those of the dashboard, not of a kind of device", () => {
    const css = String(
      (customElements.get("fh-settings-editor") as unknown as { styles: unknown[] }).styles
        .flat()
        .join("\n"),
    );
    expect(css).toMatch(/--fh-accent-foreign:\s*var\(--fh-accent-text\)/);
  });
});

describe("the link to what was found", () => {
  const show = async (saved: unknown, path = "/my-home/home"): Promise<SettingsEditor> => {
    window.history.replaceState(null, "", path);
    const callWS = (async () => saved) as HomeAssistant["callWS"];
    const element = await mount<SettingsEditor>("fh-settings-editor", {
      hass: { ...fixtureHass({}, []), callWS },
    });
    element.setConfig({ type });
    await settled(element);
    await settled(element);
    return element;
  };
  const links = (element: SettingsEditor): (string | null)[] =>
    findAll(element, "a.found").map((link) => link.getAttribute("href"));

  afterEach(() => {
    window.history.replaceState(null, "", "/");
    forgetDashboards();
  });

  it("leads to the page of this dashboard, whatever its address is", async () => {
    expect(links(await show({ strategy: { type } }))).toEqual(["/my-home/topic-found"]);
    expect(links(await show({ strategy: { type } }, "/lovelace/0"))).toEqual([
      "/lovelace/topic-found",
    ]);
  });

  it("is missing where this dashboard is not the one behind the dialog", async () => {
    expect(links(await show({ views: [] }))).toEqual([]);
    expect(links(await editor())).toEqual([]);
  });

  it("is there after Take control while the page is, and warns of nothing: the dialog asks", async () => {
    const settings = { full_house: { type } };
    expect(links(await show({ ...settings, views: [{ path: "home" }] }))).toEqual([]);
    forgetDashboards();
    const element = await show({ ...settings, views: [{ path: "topic-found" }] });
    Object.assign(element, { isTakenOver: true, isInOwnDialog: true });
    element.setConfig({ type, title: "Our home" });
    await settled(element);
    expect(links(element)).toEqual(["/my-home/topic-found"]);
    expect(textOf(find(element, ".found-link"))).not.toContain("Save your changes first");
  });

  it("warns that changes which are not saved are lost, except in our own dialog", async () => {
    const element = await show({ strategy: { type } });
    expect(textOf(find(element, ".found-link"))).not.toContain("Save your changes first");
    element.setConfig({ type, title: "Our home" });
    await settled(element);
    expect(textOf(find(element, ".found-link"))).toContain("Save your changes first");
    element.isInOwnDialog = true;
    await settled(element);
    expect(textOf(find(element, ".found-link"))).not.toContain("Save your changes first");
  });

  it("goes with the switch that hides the page and comes back, and choices stay", async () => {
    const element = await show({ strategy: { type } });
    const topics = { leave_out: ["light.a"] };
    element.setConfig({ type, topics });
    element.addEventListener("config-changed", (event) =>
      saved.push((event as CustomEvent<{ config: FullHouseConfig }>).detail.config),
    );
    await settled(element);
    await fill(element, ".found-link", { hide_found: true });
    expect(links(element)).toEqual([]);
    await fill(element, ".found-link", { hide_found: false });
    expect(links(element)).toEqual(["/my-home/topic-found"]);
    expect(saved).toEqual([
      { type, topics, hide_found: true },
      { type, topics },
    ]);
  });

  it("has its switch wherever the page can be", async () => {
    const switches = async (dashboard: unknown, isTakenOver: boolean): Promise<number> => {
      forgetDashboards();
      const element = await show(dashboard);
      element.isTakenOver = isTakenOver;
      await settled(element);
      return findAll(element, ".found-link ha-form").length;
    };
    const full_house = { type, hide_found: true };
    expect(await switches({ strategy: { type } }, false)).toBe(1);
    expect(await switches({ views: [] }, false)).toBe(1);
    expect(await switches({ full_house, views: [{ path: "topic-found" }] }, true)).toBe(1);
    expect(await switches({ full_house, views: [{ path: "home" }] }, true)).toBe(0);
  });
});

describe("the list of all pages", () => {
  const doors = ["front", "back"].map((name) => detector("door", name));
  const views = [
    { title: "Energy", path: "energy", cards: [] },
    { title: "Garden", path: "garden", cards: [] },
    { title: "Inside", path: "inside", cards: [], subview: true },
  ];
  const FORM = "[data-group=pages] ha-form";
  const names = (element: SettingsEditor): string[] =>
    find<Form>(element, FORM).schema.map(({ name }) => name);
  const labels = (element: SettingsEditor): string[] => {
    const { schema, computeLabel } = find<
      Form & { computeLabel: (field: { name: string }) => string }
    >(element, FORM);
    return schema.map(computeLabel);
  };
  const buttons = (element: SettingsEditor, list: string): (string | null)[] =>
    findAll(element, `ul[data-list=${list}] button`).map((button) =>
      button.getAttribute("aria-label"),
    );

  it("has each page once: Start, those of the bar in its order, and subviews", async () => {
    const element = await editor({ views }, doors);
    expect(rows(element, "start")).toEqual(["Home"]);
    expect(rows(element, "pages")).toEqual(["Security", "Energy", "Garden"]);
    expect(rows(element, "subviews")).toEqual(["Inside"]);
    const groups = findAll(element, "details").map(({ dataset }) => dataset.group);
    expect(groups).toContain("pages");
    expect(groups).not.toContain("bar");
    expect(groups).not.toContain("topic_projects_technology");
    expect(textOf(find(element, "[data-group=pages] .note"))).toMatch(/^All pages of this/);
  });

  it("offers for each page only what can be done with it", async () => {
    const element = await editor({ views }, doors);
    expect(buttons(element, "start")).toEqual(["Edit: Home"]);
    expect(buttons(element, "pages").slice(0, 7)).toEqual([
      "Move: Security",
      "Hide: Security",
      "Edit: Security",
      "Move: Energy",
      "Hide: Energy",
      "Remove: Energy",
      "Edit: Energy",
    ]);
    expect(buttons(element, "subviews")).toEqual(["Remove: Inside", "Edit: Inside"]);
  });

  it("sorts automatic pages and own ones by keyboard, without touching `views`", async () => {
    const element = await editor({ views }, doors);
    expect(findAll(element, ".reset-bar")).toHaveLength(0);
    await down(element, "Move: Security", "pages");
    expect(textOf(find(element, ".announcement"))).toBe("Security: 2 / 3");
    expect(rows(element, "pages")).toEqual(["Energy", "Security", "Garden"]);
    await down(element, "Move: Energy", "pages");
    await down(element, "Move: Energy", "pages");
    expect(rows(element, "pages")).toEqual(["Security", "Garden", "Energy"]);
    await press(element, ".reset-bar");
    expect(saved).toEqual([
      { type, views, bar: { order: ["energy"] } },
      { type, views },
      { type, views, bar: { order: ["topic-security", "garden"] } },
      { type, views },
    ]);
  });

  it("hides a page, which stays in the list", async () => {
    const element = await editor({ views }, doors);
    for (const page of ["Security", "Garden"]) {
      await press(element, labelled(`Hide: ${page}`));
      expect(rows(element, "pages")).toEqual(["Security", "Energy", "Garden"]);
      expect(findAll(element, "li.hidden").map(textOf)).toEqual([page]);
      await press(element, labelled(`Show: ${page}`));
    }
    expect(saved).toEqual([
      { type, views, bar: { hide: ["topic-security"] } },
      { type, views },
      { type, views, bar: { hide: ["garden"] } },
      { type, views },
    ]);
  });

  it("has only Start where there is nothing to change to", async () => {
    const element = await editor();
    expect(rows(element, "start")).toEqual(["Home"]);
    expect(rows(element, "pages")).toEqual([]);
    expect(findAll(element, ".add-page")).toHaveLength(1);
  });

  it("names an automatic page while its row and its form stay", async () => {
    const element = await editor({ views }, doors);
    await press(element, labelled("Edit: Security"));
    const form = find<Form>(element, FORM);
    expect(labels(element)).toEqual(["Name"]);
    expect(form.data).toEqual({ security: "" });
    await fill(element, "[data-list=pages]", { security: "Safety " });
    expect(saved.at(-1)).toEqual({ type, views, topics: { names: { security: "Safety " } } });
    expect(form.data.security).toBe("Safety ");
    expect(rows(element, "pages")[0]).toMatch(/^Safety/);
    await fill(element, "[data-list=pages]", { security: "  " });
    expect(saved.at(-1)).toEqual({ type, views });
    expect(rows(element, "pages")[0]).toMatch(/^Security/);
    expect(find(element, FORM)).toBe(form);
  });

  it("names Start in the bar", async () => {
    const element = await editor();
    await press(element, labelled("Edit: Home"));
    await fill(element, "[data-list=start]", { home: "Base " });
    expect(find<Form>(element, FORM).data).toEqual({ home: "Base " });
    expect(rows(element, "start")[0]).toMatch(/^Base/);
    await fill(element, "[data-list=start]", { home: "" });
    expect(saved).toEqual([{ type, bar: { home: "Base " } }, { type }]);
  });

  it("has a field for each topic of a shared page", async () => {
    const shared = [...machine("washer", "miele", "bath"), ...contact("front")];
    const element = await editor({}, shared);
    await press(element, labelled("Edit: At home"));
    expect(labels(element)).toEqual(["Household", "Security"]);
    await fill(element, "[data-list=pages]", { household: "Chores" });
    expect(saved).toEqual([{ type, topics: { names: { household: "Chores" } } }]);
    expect(rows(element, "pages")[0]).toMatch(/^Chores and Security/);
  });

  it("names Projects and Technology and shows them to everybody", async () => {
    const element = await editor({}, [
      ...repository("notes"),
      ...repository("tools"),
      ...speedTest(),
    ]);
    await press(element, labelled("Edit: Projects and technology"));
    expect(find<Form>(element, FORM).data).toEqual({
      development: "",
      technology: "",
      show_to_everyone: false,
    });
    expect(labels(element)).toEqual(["Projects", "Technology", "Show to everybody"]);
    await fill(element, "[data-list=pages]", { development: "Work" });
    await fill(element, "[data-list=pages]", { show_to_everyone: true });
    await fill(element, "[data-list=pages]", { development: "  " });
    await fill(element, "[data-list=pages]", { show_to_everyone: false });
    expect(saved).toEqual([
      { type, topics: { names: { development: "Work" } } },
      { type, topics: { names: { development: "Work" }, show_to_everyone: true } },
      { type, topics: { show_to_everyone: true } },
      { type },
    ]);
  });

  it("has the switch for everybody on each of both pages, as one setting", async () => {
    forgetDashboards();
    noteDashboard(null, {
      full_house: { type },
      views: ["topic-projects", "topic-technology"].map((path) => ({ path, cards: [] })),
    });
    const element = await editor();
    element.isTakenOver = true;
    await settled(element);
    await press(element, labelled("Edit: Projects"));
    expect(names(element)).toEqual(["development", "show_to_everyone"]);
    await fill(element, "[data-list=pages]", { show_to_everyone: true });
    await press(element, labelled("Edit: Technology"));
    expect(names(element)).toEqual(["technology", "show_to_everyone"]);
    expect(find<Form>(element, FORM).data.show_to_everyone).toBe(true);
    forgetDashboards();
  });

  it("names the page of energy, which everybody sees anyway", async () => {
    forgetDashboards();
    noteDashboard(null, {
      full_house: { type },
      views: [{ path: "topic-energy", cards: [] }],
    });
    const element = await editor();
    element.isTakenOver = true;
    await settled(element);
    await press(element, labelled("Edit: Energy"));
    expect(names(element)).toEqual(["energy"]);
    await fill(element, "[data-list=pages]", { energy: "Power" });
    expect(saved).toEqual([{ type, topics: { names: { energy: "Power" } } }]);
    expect(rows(element, "pages")[0]).toMatch(/^Power/);
    forgetDashboards();
  });

  it("names the parts of what is good to know, which everybody sees anyway", async () => {
    forgetDashboards();
    noteDashboard(null, {
      full_house: { type },
      views: [{ path: "topic-good-to-know", cards: [] }],
    });
    const element = await editor();
    element.isTakenOver = true;
    await settled(element);
    await press(element, labelled("Edit: Good to know"));
    expect(names(element)).toEqual(["energy", "environment", "media"]);
    await fill(element, "[data-list=pages]", { energy: "Power" });
    expect(saved).toEqual([{ type, topics: { names: { energy: "Power" } } }]);
    expect(rows(element, "pages")[0]).toMatch(/^Good to know/);
    forgetDashboards();
  });

  it("has no row for a name whose page is not there, and keeps the name", async () => {
    const topics = { names: { technology: "Machines", today: "Agenda" } };
    const element = await editor({ topics }, doors);
    expect(rows(element, "pages")).toEqual(["Security"]);
    await press(element, labelled("Edit: Security"));
    await fill(element, "[data-list=pages]", { security: "Safety" });
    await fill(element, "[data-list=pages]", { security: "" });
    await press(element, labelled("Hide: Security"));
    expect(saved[0]!.topics!.names).toEqual({ ...topics.names, security: "Safety" });
    expect(saved.at(-1)).toEqual({ type, topics, bar: { hide: ["topic-security"] } });
  });

  it("lets a subview be changed and removed", async () => {
    const element = await editor({ views });
    await press(element, labelled("Edit: Inside"));
    const form = find(element, FORM);
    await fill(element, "[data-list=subviews]", { title: "Indoors" });
    expect(find(element, FORM)).toBe(form);
    expect(saved[0]!.views![2]).toEqual({ ...views[2], title: "Indoors" });
    await press(element, labelled("Remove: Indoors"));
    expect(saved[1]).toEqual({ type, views: views.slice(0, 2) });
  });

  describe("while an address on the way is that of another page", () => {
    const bar = { hide: ["energy"], order: ["garden", "energy"] };
    const typePath = async (element: SettingsEditor, ...paths: string[]): Promise<void> => {
      for (const path of paths) await fill(element, "[data-list=pages]", { path });
    };

    it("keeps both pages with their places, and the form", async () => {
      const element = await editor({ views, bar });
      await press(element, labelled("Edit: Garden"));
      const form = find(element, FORM);
      await typePath(element, "energy");
      expect(rows(element, "pages").map((row) => row.slice(0, 6))).toEqual(["Garden", "Energy"]);
      expect(find<Form>(element, FORM).data.path).toBe("energy");
      await typePath(element, "energy-2");
      expect(find(element, FORM)).toBe(form);
      expect(saved).toHaveLength(1);
      expect(saved[0]!.bar).toEqual({ hide: ["energy"], order: ["energy-2", "energy"] });
      await press(element, labelled("Remove: Energy"));
      expect(saved[1]!.bar).toEqual({ order: ["energy-2"] });
    });

    it("keeps the row in its place with no address at all, and takes the next one", async () => {
      const element = await editor({ views, bar });
      await press(element, labelled("Edit: Garden"));
      await typePath(element, "");
      expect(saved).toEqual([]);
      expect(rows(element, "pages")[0]).toMatch(/^Garden/);
      await typePath(element, "green");
      expect(saved[0]!.bar).toEqual({ hide: ["energy"], order: ["green", "energy"] });
    });

    it("gives a new page an address that the bar knows for no other", async () => {
      const element = await editor({
        views: [
          { title: "A", path: "page-3", cards: [] },
          { title: "B", path: "x", cards: [] },
        ],
        bar: { order: ["x", "page-3"] },
      });
      await press(element, labelled("Edit: A"));
      await typePath(element, "x");
      await press(element, ".add-page");
      expect(element.config!.views![2]!.path).toBe("page-4");
      expect(rows(element, "pages").map((row) => row.slice(0, 3))).toEqual(["B", "A", "New"]);
      await press(element, labelled("Remove: New page"));
      await press(element, labelled("Edit: A"));
      await typePath(element, "y");
      expect(saved.at(-1)!.bar).toEqual({ order: ["x", "y"] });
    });

    it("keeps the row in its place on the way through the address of a missing page", async () => {
      const own = [views[0]!, views[1]!];
      const element = await editor({
        views: own,
        bar: { order: ["green", "energy", "garden"], hide: ["green"] },
      });
      await press(element, labelled("Edit: Garden"));
      for (const path of ["green", "greenhouse"]) {
        await typePath(element, path);
        expect(rows(element, "pages")[1]).toMatch(/^Garden/);
        expect(findAll(element, "li.hidden")).toHaveLength(0);
      }
      expect(saved.at(-1)!.bar).toEqual({ order: ["energy", "greenhouse"] });
    });

    it("lets the bar follow once the other page has made way", async () => {
      const element = await editor({ views, bar });
      await press(element, labelled("Edit: Garden"));
      await typePath(element, "energy");
      await press(element, labelled("Edit: Energy"));
      await typePath(element, "power");
      expect(saved.map((config) => config.bar)).toEqual([
        { hide: ["power"], order: ["energy", "power"] },
      ]);
      await down(element, "Move: Garden", "pages");
      expect(rows(element, "pages")[1]).toBe("Garden");
      expect(saved.at(-1)!.bar).toEqual({ hide: ["power"] });
    });
  });
});

describe("after Home Assistant has taken control", () => {
  const takenOver = async (config: Partial<FullHouseConfig> = {}): Promise<SettingsEditor> => {
    const element = await editor(config);
    element.isTakenOver = true;
    await settled(element);
    return element;
  };
  const groups = (element: SettingsEditor): (string | undefined)[] =>
    findAll(element, "details").map((group) => group.dataset.group);

  const onDashboard = async (paths: string[], cards: object[]): Promise<SettingsEditor> => {
    forgetDashboards();
    noteDashboard(null, { full_house: { type }, views: paths.map((path) => ({ path, cards })) });
    return takenOver({ views: [{ title: "Energy", path: "energy", cards: [] }] });
  };
  const BAR = {
    type: "custom:fh-navigation-card",
    pages: ["home", "topic-today", "topic-household", "energy"].map((path) => ({
      title: path,
      path,
    })),
  };
  afterEach(forgetDashboards);

  it("has no list of pages until the dashboard is known", async () => {
    expect(groups(await takenOver())).toEqual([
      "general",
      "style_and_background",
      "rooms",
      "moment",
      "light_pairs",
      "hidden_devices",
      "left_out_hints",
      "popups",
    ]);
  });

  it("lists the pages that are left, and own ones only to sort and hide", async () => {
    const element = await onDashboard(
      ["home", "topic-household", "energy"],
      [{ type: "vertical-stack", cards: [BAR] }],
    );
    expect(groups(element)).toContain("pages");
    expect(textOf(find(element, "[data-group=pages] .note"))).toMatch(/^The pages of this/);
    expect(rows(element, "start")).toEqual(["home"]);
    expect(rows(element, "pages")).toEqual(["topic-household", "energy"]);
    expect(
      findAll(element, "[data-list=pages] button").map((button) =>
        button.getAttribute("aria-label"),
      ),
    ).toEqual([
      "Move: topic-household",
      "Hide: topic-household",
      "Edit: topic-household",
      "Move: energy",
      "Hide: energy",
    ]);
    expect(findAll(element, ".add-page")).toHaveLength(0);
    await press(element, labelled("Hide: energy"));
    expect(saved[0]!.bar).toEqual({ hide: ["energy"] });
    await press(element, labelled("Edit: topic-household"));
    await fill(element, "[data-list=pages]", { household: "Chores" });
    expect(rows(element, "pages")[0]).toMatch(/^Chores/);
  });

  const buttons = (element: SettingsEditor): (string | null)[] =>
    findAll(element, "[data-group=pages] button").map((button) =>
      button.getAttribute("aria-label"),
    );

  it("names an automatic page that the bar lacks, but neither sorts nor hides it", async () => {
    const pages = BAR.pages.filter(({ path }) => path !== "topic-projects");
    const element = await onDashboard(
      ["home", "topic-household", "topic-projects", "energy"],
      [{ ...BAR, pages }],
    );
    expect(rows(element, "pages")).toEqual(["topic-household", "energy"]);
    expect(rows(element, "outside")).toEqual(["Projects"]);
    expect(buttons(element).at(-1)).toBe("Edit: Projects");
    expect(buttons(element).filter((label) => label?.endsWith("Projects"))).toHaveLength(1);
    await down(element, "Move: topic-household");
    expect(textOf(find(element, ".announcement"))).toBe("topic-household: 2 / 2");
    await press(element, labelled("Edit: Projects"));
    const form = find<Form>(element, "[data-list=outside] ha-form");
    expect(form.schema.map(({ name }) => name)).toEqual(["development", "show_to_everyone"]);
    await fill(element, "[data-list=outside]", { development: "Work" });
    expect(saved.at(-1)!.topics).toEqual({ names: { development: "Work" } });
    expect(rows(element, "outside")[0]).toMatch(/^Work/);
  });

  it("keeps the names within reach where the card of the bar has no pages", async () => {
    const element = await onDashboard(["home", "topic-household", "energy"], [{ type: BAR.type }]);
    expect(buttons(element)).toEqual(["Edit: Household"]);
    const note = textOf(find(element, "[data-group=pages] .note"));
    expect(note).toMatch(/counts for their tiles/);
    expect(note).not.toMatch(/eye|bar/);
  });

  it("keeps only the names of automatic pages where there is no bar", async () => {
    const element = await onDashboard(["home", "topic-household", "energy"], []);
    expect(rows(element, "start")).toEqual([]);
    expect(rows(element, "pages")).toEqual(["Household"]);
    expect(
      findAll(element, "[data-group=pages] button").map((button) =>
        button.getAttribute("aria-label"),
      ),
    ).toEqual(["Edit: Household"]);
    expect(groups(await onDashboard(["home", "energy"], []))).not.toContain("pages");
  });

  it("offers neither order nor hiding of rooms, but their name", async () => {
    const element = await takenOver({
      room_order: ["kitchen", "bath"],
      rooms: { bath: { hide: true } },
    });
    expect(rows(element, "rooms")).toEqual(["Kitchen"]);
    expect(findAll(element, ".handle, .reset-order")).toHaveLength(0);
    expect(findAll(element, labelled("Hide: Kitchen"))).toHaveLength(0);
    expect(textOf(find(element, "[data-group=rooms] .note"))).toMatch(/arrange the rooms yourself/);
    expect(textOf(find(element, "[data-group=hidden_devices] .note"))).toMatch(/from lists/);
    await press(element, labelled("Edit: Kitchen"));
    await fill(element, "ul[data-list=rooms]", { name: "Galley" });
    expect(saved[0]!.rooms).toEqual({ bath: { hide: true }, kitchen: { name: "Galley" } });
  });

  it("keeps the settings it does not offer", async () => {
    const config = { room_order: ["bath"], views: [{ title: "Mine", cards: [] }] };
    const element = await takenOver(config);
    await fill(element, "[data-group=style_and_background]", { style: "sky" });
    expect(saved).toEqual([{ type, ...config, style: "sky" }]);
  });
});

describe("the moment area", () => {
  const rule = (name: string): MomentRule => ({
    name,
    when: { type: "time", start: "08:00", end: "12:00" },
    tiles: ["light.bath"],
  });
  const area = (element: SettingsEditor): MomentSettings =>
    find<MomentSettings>(element, "[data-group=moment] fh-moment-settings");
  const tell = async (element: SettingsEditor, moment: object, isValid = true): Promise<void> => {
    area(element).dispatchEvent(
      new CustomEvent("fh-moment-changed", { detail: { moment, isValid } }),
    );
    await settled(element);
  };

  it("has its group after the rooms", async () => {
    const groups = findAll(await editor(), "details").map(({ dataset }) => dataset.group);
    expect(groups.indexOf("moment")).toBe(groups.indexOf("rooms") + 1);
  });

  it("is stored with the other settings, and goes when nothing is left", async () => {
    const element = await editor({ title: "Our home" });
    await tell(element, { enabled: true, rules: [rule("A")] });
    await tell(element, {});
    expect(saved).toEqual([
      { type, title: "Our home", moment: { enabled: true, rules: [rule("A")] } },
      { type, title: "Our home" },
    ]);
  });

  it("hands an edited rule to Home Assistant, and its row stays open when it comes back", async () => {
    const element = await editor({ moment: { rules: [rule("A"), rule("B")] } });
    const inside = area(element);
    find(inside, labelled("Edit: B")).click();
    await inside.updateComplete;
    const nameForm = (): Form =>
      findAll<Form>(inside, "ha-form").find(({ schema }) => schema[0]?.name === "name")!;
    const form = nameForm();
    form.dispatchEvent(
      new CustomEvent("value-changed", { detail: { value: { ...form.data, name: "Lunch" } } }),
    );
    await settled(element);
    await inside.updateComplete;
    expect(saved).toEqual([{ type, moment: { rules: [rule("A"), rule("Lunch")] } }]);
    expect(area(element)).toBe(inside);
    expect(nameForm()).toBe(form);
    expect(form.data.name).toBe("Lunch");
  });

  it("says why a rule does not count yet and keeps it on screen", async () => {
    const element = await editor({ moment: { rules: [rule("A")] } });
    await tell(element, { rules: [rule("")] });
    expect(saved).toEqual([]);
    expect(problem(element)).toContain("moment.rules[0].name");
    expect(area(element).config!.moment!.rules![0]!.name).toBe("");
  });

  it("holds everything back while its code is not valid, whatever a page says", async () => {
    const moment = { rules: [rule("A")] };
    const element = await editor({ views: [{ title: "A", cards: [] }], moment });
    await press(element, labelled("Edit: A"));
    await tell(element, moment, false);
    expect(problem(element)).toContain("not valid");
    find(element, "fh-cards-editor").dispatchEvent(
      new CustomEvent("fh-cards-changed", { detail: { cards: [{ type: "x" }], isValid: true } }),
    );
    await settled(element);
    expect(saved).toEqual([]);
    await tell(element, moment);
    expect(saved[0]!.views![0]!.cards).toEqual([{ type: "x" }]);
  });

  it("keeps an open rule while Home Assistant hands changes back, not with other settings", async () => {
    const element = await editor({ moment: { rules: [rule("A")] } });
    const before = area(element);
    await tell(element, { rules: [rule("B")] });
    expect(area(element)).toBe(before);
    element.setConfig({ type, moment: { rules: [rule("C")] } });
    await settled(element);
    expect(area(element)).not.toBe(before);
  });

  it("knows after Take control whether the card is there", async () => {
    const hasCard = async (cards: object[]): Promise<boolean> => {
      forgetDashboards();
      noteDashboard(null, { full_house: { type }, views: [{ path: "home", cards }] });
      const element = await editor();
      element.isTakenOver = true;
      await settled(element);
      expect(area(element).isTakenOver).toBe(true);
      return area(element).hasCard;
    };
    expect(await hasCard([])).toBe(false);
    expect(await hasCard([{ type: "custom:fh-moment-card" }])).toBe(true);
    forgetDashboards();
    // Nobody knows, so nothing is claimed.
    const element = await editor();
    expect(area(element).hasCard).toBe(true);
  });
});

describe("a lamp and its switch", () => {
  const { switchId, lampId } = PAIR;
  const GROUP = "[data-group=light_pairs]";
  const both = lampWithSwitch("bath");
  const chosen = (element: SettingsEditor): object => find<Form>(element, `${GROUP} ha-form`).data;
  const refused = (element: SettingsEditor): string[] => findAll(element, ".refused").map(textOf);

  it("are connected once both are chosen", async () => {
    const element = await editor({}, both);
    await fill(element, GROUP, { switch: switchId });
    expect(saved).toEqual([]);
    expect(chosen(element)).toEqual({ switch: switchId });
    await fill(element, GROUP, { lamp: lampId });
    expect(saved).toEqual([{ type, light_pairs: LIGHT_PAIRS }]);
    expect(chosen(element)).toEqual({});
    expect(rows(element, "light_pairs")).toEqual(["Arc lampSwitched by Wall switch"]);
  });

  it("are released, which is remembered until they are connected again", async () => {
    const element = await editor({ light_pairs: LIGHT_PAIRS }, both);
    await press(element, labelled("Release: Arc lamp"));
    expect(rows(element, "light_pairs")).toEqual([]);
    await fill(element, GROUP, { switch: switchId, lamp: lampId });
    expect(saved).toEqual([
      { type, light_pairs: { [switchId]: false } },
      { type, light_pairs: LIGHT_PAIRS },
    ]);
  });

  it.each([
    ["the same light twice", { switch: lampId, lamp: lampId }, {}, /two different lights/],
    ["two areas", { switch: switchId, lamp: "light.kitchen" }, {}, /in different areas/],
    [
      "a light of another pair",
      { switch: "light.bath", lamp: lampId },
      { light_pairs: LIGHT_PAIRS },
      /connected already/,
    ],
  ])("are not connected with %s", async (_title, lights, config, reason) => {
    const element = await editor(config, both);
    await fill(element, GROUP, lights);
    expect(saved).toEqual([]);
    expect(refused(element).join()).toMatch(reason);
    expect(chosen(element)).toEqual(lights);
    await fill(element, GROUP, { lamp: undefined });
    expect(refused(element)).toEqual([]);
  });

  it("can be released while they have no effect", async () => {
    const light_pairs = { [switchId]: "light.former_name" };
    const element = await editor({ light_pairs }, both);
    expect(rows(element, "light_pairs").join()).toMatch(/former_name.*no effect at the moment/);
    await press(element, labelled("Release: light.former_name"));
    expect(saved).toEqual([{ type, light_pairs: { [switchId]: false } }]);
  });
});

describe("category navigation", () => {
  const tabsOf = (element: SettingsEditor): HTMLButtonElement[] =>
    findAll<HTMLButtonElement>(element, '.nav [role="tab"]');
  const tabIds = (element: SettingsEditor): (string | undefined)[] =>
    tabsOf(element).map((tab) => tab.dataset.tab);
  const selectedTab = (element: SettingsEditor): HTMLButtonElement =>
    find<HTMLButtonElement>(element, '.nav [role="tab"][aria-selected="true"]');

  it("renders a vertical tablist for all visible sections including found", async () => {
    const element = await editor();
    const nav = find(element, ".nav");
    expect(nav.getAttribute("role")).toBe("tablist");
    expect(nav.getAttribute("aria-orientation")).toBe("vertical");
    expect(tabIds(element)).toEqual([
      "general",
      "style_and_background",
      "rooms",
      "moment",
      "light_pairs",
      "hidden_devices",
      "left_out_hints",
      "pages",
      "popups",
      "found",
    ]);
    expect(selectedTab(element).dataset.tab).toBe("general");
    expect(selectedTab(element).tabIndex).toBe(0);
    for (const tab of tabsOf(element).slice(1)) expect(tab.tabIndex).toBe(-1);
    expect(find(element, '[data-tab="found"]').classList.contains("secondary")).toBe(true);

    forgetDashboards();
    element.isTakenOver = true;
    await settled(element);
    expect(tabIds(element)).not.toContain("pages");
    expect(tabIds(element)).not.toContain("bar");
    expect(tabIds(element)).not.toContain("found");
  });

  it("switches the active category on tab click and opens its details panel", async () => {
    const element = await editor();
    await press(element, '[data-tab="rooms"]');
    expect(selectedTab(element).dataset.tab).toBe("rooms");
    expect(find(element, '[data-tab="rooms"]').tabIndex).toBe(0);
    expect(find(element, '[data-tab="general"]').tabIndex).toBe(-1);
    const rooms = find<HTMLDetailsElement>(element, '[data-group="rooms"]');
    expect(rooms.hasAttribute("data-active")).toBe(true);
    expect(rooms.open).toBe(true);
    expect(find(element, '[data-group="general"]').hasAttribute("data-active")).toBe(false);
    expect(textOf(rooms.querySelector(".pane-title")!)).toBe("Rooms");
  });

  it("supports vertical keyboard navigation with wrapping, Home, and End", async () => {
    const element = await editor();
    const key = async (name: string): Promise<void> => {
      find(element, ".nav").dispatchEvent(new KeyboardEvent("keydown", { key: name }));
      await settled(element);
    };

    await key("ArrowDown");
    expect(selectedTab(element).dataset.tab).toBe("style_and_background");
    expect(element.shadowRoot!.activeElement).toBe(
      find(element, '[data-tab="style_and_background"]'),
    );

    await key("Home");
    expect(selectedTab(element).dataset.tab).toBe("general");

    await key("ArrowUp");
    expect(selectedTab(element).dataset.tab).toBe("found");

    await key("ArrowDown");
    expect(selectedTab(element).dataset.tab).toBe("general");

    await key("End");
    expect(selectedTab(element).dataset.tab).toBe("found");
  });

  it("preserves draft state and keeps validation errors visible across tab switches", async () => {
    const element = await editor({
      moment: {
        rules: [
          {
            name: "A",
            when: { type: "time", start: "08:00", end: "12:00" },
            tiles: ["light.bath"],
          },
        ],
      },
    });
    await press(element, '[data-tab="style_and_background"]');
    const background = find<BackgroundSettings>(element, "fh-background-settings");
    await background.updateComplete;
    const colors = findAll(background, ".choices button").find(
      (button) => textOf(button) === "Colours",
    )!;
    colors.click();
    await background.updateComplete;

    await press(element, '[data-tab="general"]');
    await press(element, '[data-tab="style_and_background"]');
    expect(find(element, "fh-background-settings")).toBe(background);
    expect(colors.getAttribute("aria-pressed")).toBe("true");

    await press(element, '[data-tab="moment"]');
    find(element, "[data-group=moment] fh-moment-settings").dispatchEvent(
      new CustomEvent("fh-moment-changed", { detail: { moment: {}, isValid: false } }),
    );
    await settled(element);
    await press(element, '[data-tab="general"]');
    expect(textOf(find(element, ".panels > .problem"))).toContain("not valid");
  });

  it("keeps each category's element and open state when one before it disappears", async () => {
    const element = await editor();
    const popups = find<HTMLDetailsElement>(element, '[data-group="popups"]');
    popups.open = true;

    forgetDashboards();
    element.isTakenOver = true;
    await settled(element);
    expect(findAll(element, '[data-group="pages"]')).toHaveLength(0);
    expect(find(element, '[data-group="popups"]')).toBe(popups);
    expect(popups.open).toBe(true);
  });

  it("falls back to general when the active category disappears or config resets", async () => {
    const element = await editor();
    await press(element, '[data-tab="pages"]');
    expect(selectedTab(element).dataset.tab).toBe("pages");

    element.isTakenOver = true;
    await settled(element);
    expect(selectedTab(element).dataset.tab).toBe("general");
    expect(find(element, '[data-group="general"]').hasAttribute("data-active")).toBe(true);

    element.isTakenOver = false;
    await settled(element);
    await press(element, '[data-tab="rooms"]');
    expect(selectedTab(element).dataset.tab).toBe("rooms");
    element.setConfig({ type, title: "Another home" });
    await settled(element);
    expect(selectedTab(element).dataset.tab).toBe("general");
  });

  it("ensures the active details opens and toggles tabpanel roles across width changes", async () => {
    const realObserver = globalThis.ResizeObserver;
    let notify: ResizeObserverCallback | undefined;
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        notify = callback;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
    try {
      const element = await editor();
      const general = find<HTMLDetailsElement>(element, '[data-group="general"]');
      const content = general.querySelector<HTMLElement>(".content")!;
      general.open = false;
      expect(content.hasAttribute("role")).toBe(false);

      notify!([{ contentRect: { width: 800 } } as ResizeObserverEntry], {} as ResizeObserver);
      await settled(element);
      expect(general.open).toBe(true);
      expect(content.getAttribute("role")).toBe("tabpanel");
      expect(content.getAttribute("aria-labelledby")).toBe("tab-general");

      notify!([{ contentRect: { width: 500 } } as ResizeObserverEntry], {} as ResizeObserver);
      await settled(element);
      expect(content.hasAttribute("role")).toBe(false);
      expect(content.hasAttribute("aria-labelledby")).toBe(false);
    } finally {
      globalThis.ResizeObserver = realObserver;
    }
  });

  it("reflects isInOwnDialog as in-own-dialog attribute and omits nav without ha-form", async () => {
    const element = await editor();
    expect(element.hasAttribute("in-own-dialog")).toBe(false);
    element.isInOwnDialog = true;
    await settled(element);
    expect(element.hasAttribute("in-own-dialog")).toBe(true);
    element.isInOwnDialog = false;
    await settled(element);
    expect(element.hasAttribute("in-own-dialog")).toBe(false);

    (element as unknown as { hasForm: boolean }).hasForm = false;
    await settled(element);
    expect(findAll(element, ".nav")).toHaveLength(0);
    expect(findAll(element, ".no-form")).toHaveLength(1);
  });

  it("reopens general in wide mode when a closed general becomes the fallback", async () => {
    const realObserver = globalThis.ResizeObserver;
    let notify: ResizeObserverCallback | undefined;
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        notify = callback;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
    try {
      const element = await editor();
      const general = find<HTMLDetailsElement>(element, '[data-group="general"]');
      general.open = false;
      await press(element, '[data-tab="pages"]');
      notify!([{ contentRect: { width: 800 } } as ResizeObserverEntry], {} as ResizeObserver);
      await settled(element);
      expect(general.open).toBe(false);

      element.isTakenOver = true;
      await settled(element);
      expect(selectedTab(element).dataset.tab).toBe("general");
      expect(general.open).toBe(true);
    } finally {
      globalThis.ResizeObserver = realObserver;
    }
  });

  it("ignores queued details toggle events in wide mode so activeGroup cannot snap back", async () => {
    const realObserver = globalThis.ResizeObserver;
    let notify: ResizeObserverCallback | undefined;
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        notify = callback;
      }
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
    try {
      const element = await editor();
      notify!([{ contentRect: { width: 800 } } as ResizeObserverEntry], {} as ResizeObserver);
      await settled(element);
      await press(element, '[data-tab="moment"]');
      const rooms = find<HTMLDetailsElement>(element, '[data-group="rooms"]');
      rooms.open = true;
      rooms.dispatchEvent(new Event("toggle"));
      await settled(element);
      expect(selectedTab(element).dataset.tab).toBe("moment");
    } finally {
      globalThis.ResizeObserver = realObserver;
    }
  });

  it("caps the sticky sidebar height inside Home Assistant's own dialog", () => {
    const css = String(
      (customElements.get("fh-settings-editor") as unknown as { styles: unknown[] }).styles
        .flat()
        .join("\n"),
    );
    expect(css).toContain("max-height: calc(100dvh - 160px)");
  });
});

describe("the page Activity", () => {
  const FORM = "[data-group=pages] ha-form";
  const TOPICS = { owners: { watch: "person.ada" } };
  const doors = ["front", "back"].map((name) => detector("door", name));
  const home = [...watch(), ...doors, ADA, BEN];
  const buttons = (element: SettingsEditor, list: string): (string | null)[] =>
    findAll(element, `ul[data-list=${list}] button`).map((button) =>
      button.getAttribute("aria-label"),
    );
  /** The settings as an administrator sees them. */
  const seenAs = async (
    name: string,
    config: Partial<FullHouseConfig>,
    entities = home,
  ): Promise<SettingsEditor> => {
    const element = await editor(config, entities);
    element.hass = seenBy(element.hass!, name, true);
    await settled(element);
    return element;
  };
  afterEach(forgetDashboards);

  it("has a row like every other page, and no group of its own", async () => {
    const element = await seenAs("ada", { topics: TOPICS });
    expect(rows(element, "pages")).toEqual(["Security", "Activity"]);
    expect(buttons(element, "pages").slice(3)).toEqual([
      "Move: Activity",
      "Hide: Activity",
      "Edit: Activity",
    ]);
    const groups = findAll(element, "details").map(({ dataset }) => dataset.group);
    expect(groups).not.toContain("field_activity");
  });

  it("is renamed and loses the weight in its row, which stays open", async () => {
    const element = await seenAs("ada", { topics: TOPICS });
    await press(element, labelled("Edit: Activity"));
    const form = find<Form>(element, FORM);
    expect(form.data).toEqual({ activity: "", hide_weight: false });
    expect(textOf(find(element, "[data-list=pages] .note"))).toContain("Home Assistant");
    await fill(element, "[data-list=pages]", { activity: "Fitness" });
    expect(rows(element, "pages")[1]).toMatch(/^Fitness/);
    await fill(element, "[data-list=pages]", { hide_weight: true });
    await fill(element, "[data-list=pages]", { activity: " " });
    await fill(element, "[data-list=pages]", { hide_weight: false });
    expect(saved).toEqual([
      { type, topics: { ...TOPICS, names: { activity: "Fitness" } } },
      { type, topics: { ...TOPICS, names: { activity: "Fitness" }, hide_weight: true } },
      { type, topics: { ...TOPICS, hide_weight: true } },
      { type, topics: TOPICS },
    ]);
    expect(find(element, FORM)).toBe(form);
  });

  it("is sorted and hidden in the bar, and stays in the list", async () => {
    const element = await seenAs("ada", { topics: TOPICS });
    await down(element, "Move: Security", "pages");
    expect(rows(element, "pages")).toEqual(["Activity", "Security"]);
    await press(element, labelled("Hide: Activity"));
    expect(rows(element, "pages")).toEqual(["Activity", "Security"]);
    expect(findAll(element, "li.hidden").map(textOf)).toEqual(["Activity"]);
    expect(saved.at(-1)).toEqual({
      type,
      topics: TOPICS,
      bar: { order: ["topic-activity"], hide: ["topic-activity"] },
    });
  });

  it("says the same to an administrator about whom it is not: no value, device or person", async () => {
    const shownTo = async (name: string): Promise<string> => {
      const element = await seenAs(name, { topics: TOPICS });
      await press(element, labelled("Edit: Activity"));
      const { data, schema } = find<Form>(element, FORM);
      return JSON.stringify([textOf(find(element, "[data-group=pages]")), data, schema]);
    };
    const toOther = await shownTo("ben");
    expect(toOther).toBe(await shownTo("ada"));
    // The note speaks of any watch, phone or scale.
    const ownWords = toOther.replace(t({}, "activity_note"), "");
    expect(ownWords).not.toBe(toOther);
    expect(ownWords).not.toMatch(/watch|\bada\b|\d/i);
  });

  it("is below the list while nobody has the page: a device that is asked about, or a setting", async () => {
    for (const element of [
      await editor({}, [...scale(), ...doors]),
      await editor({ topics: { hide_weight: true } }, doors),
      await editor({ topics: { names: { activity: "Activity" } } }, doors),
      await editor({ topics: { ...TOPICS, hide: ["activity"] } }, home),
    ]) {
      expect(rows(element, "pages")).toEqual(["Security"]);
      expect(rows(element, "outside")).toEqual(["Activity"]);
      expect(buttons(element, "outside")).toEqual(["Edit: Activity"]);
    }
  });

  it("has no row in a home without such devices", async () => {
    const element = await editor({}, doors);
    expect(textOf(find(element, "[data-group=pages]"))).not.toContain("Activity");
  });

  describe("after Take control", () => {
    const page = (path: string): object => ({ title: `Old ${path}`, path });
    const takenOver = async (
      paths: string[],
      inBar: string[],
      config: Partial<FullHouseConfig> = { topics: TOPICS },
      entities = home,
    ): Promise<SettingsEditor> => {
      const cards = [{ type: "custom:fh-navigation-card", pages: inBar.map(page) }];
      noteDashboard(null, {
        full_house: { type, ...config },
        views: paths.map((path) => ({ path, cards })),
      });
      const element = await seenAs("ben", config, entities);
      element.isTakenOver = true;
      await settled(element);
      return element;
    };
    const PATHS = ["home", "topic-security", "topic-activity"];

    it("keeps its row, to rename, sort and hide", async () => {
      const element = await takenOver(PATHS, PATHS);
      expect(rows(element, "pages")).toEqual(["Old topic-security", "Activity"]);
      await press(element, labelled("Edit: Activity"));
      await fill(element, "[data-list=pages]", { activity: "Fitness" });
      await press(element, labelled("Hide: Fitness"));
      await down(element, "Move: Old topic-security", "pages");
      expect(rows(element, "pages")[0]).toMatch(/^Fitness/);
      expect(saved.at(-1)).toEqual({
        type,
        topics: { ...TOPICS, names: { activity: "Fitness" } },
        bar: { hide: ["topic-activity"], order: ["topic-activity"] },
      });
    });

    it("has it once below the list where the bar lacks the page, or the dashboard has none", async () => {
      for (const paths of [PATHS, PATHS.slice(0, 2)]) {
        const element = await takenOver(paths, PATHS.slice(0, 2));
        expect(rows(element, "pages")).toEqual(["Old topic-security"]);
        expect(rows(element, "outside")).toEqual(["Activity"]);
      }
    });

    it("has none where no device tells about anybody and no page was saved", async () => {
      const element = await takenOver(PATHS.slice(0, 2), PATHS.slice(0, 2), {}, doors);
      expect(rows(element, "outside")).toEqual([]);
      expect(rows(element, "pages")).toEqual(["Old topic-security"]);
    });
  });
});
