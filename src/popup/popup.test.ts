import { ADA, BEN, DOUBTS, homeWith, measured, phone, scale, watch } from "../../test/activity";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { largeHome } from "../../test/homes/large-home";
import {
  detector,
  level,
  reading,
  single,
  socket,
  unregistered,
  vacuum,
  calendar,
} from "../../test/homes/parts";
import { FakeConnection } from "../../test/connection";
import {
  everythingIn,
  find,
  findAll,
  mount,
  recordCalls,
  textOf,
  withState,
} from "../../test/mount";
import { bathroom, NOW, RUNNING, WASHER, washer, withSocket } from "../../test/washer";
import { topicHass } from "../../test/topics";
import type { MomentContentView } from "../components/moment-content";
import type { FullHouseConfig, MomentContent, PopupsConfig, PopupSection } from "../core/config";
import { forgetIcons } from "../core/entity-icons";
import { forgetDashboards } from "../core/shown-dashboard";
import { forgetLastReports } from "../core/topics/last-report";
import { accentStyle } from "../core/accent";
import type { StyleName } from "../core/tokens";
import type { HomeAssistant, LovelaceCard, LovelaceCardConfig } from "../core/types";
import { openPopup, updatePopup, type PopupTarget } from "./controller";
import type { FullHouseSwitch } from "../components/switch";
import { EMPTY_CONFIG } from "../cards/base-card";
import type { EntityCard } from "../cards/entity-card";
import { takeDetailsRequest, type EmbeddedCard } from "./embedded-card";
import type { LightControls } from "./controls/light-controls";
import type { DeviceControls } from "./controls/base-controls";
import type { KeyControls } from "./controls/key-controls";
import type { ButtonControls } from "./controls/press-controls";
import type { UpkeepControls } from "./controls/upkeep-controls";
import type { PopupEditor } from "./editor/popup-editor";
import type { FullHousePopup } from "./popup";

const COLOR_LIGHT = {
  brightness: 128,
  color_mode: "color_temp",
  color_temp_kelvin: 3000,
  min_color_temp_kelvin: 2200,
  max_color_temp_kelvin: 6500,
  supported_color_modes: ["color_temp", "hs"],
};

const home = (): HomeAssistant =>
  fixtureHass({ living: "Living room" }, [
    {
      id: "light.group",
      state: "on",
      area: "living",
      attributes: { ...COLOR_LIGHT, friendly_name: "Lamps", entity_id: ["light.one", "light.two"] },
    },
    { id: "light.one", state: "on", area: "living", attributes: { friendly_name: "One" } },
    { id: "light.two", state: "off", area: "living" },
    { id: "media_player.tv", state: "playing", area: "living", device: "tv" },
    { id: "sensor.tv_power", state: "80", area: "living", device: "tv" },
  ]);

async function open(
  hass: HomeAssistant,
  target: PopupTarget,
  popups?: PopupsConfig,
): Promise<FullHousePopup> {
  const config: FullHouseConfig = { type: "custom:full-house", popups };
  openPopup(hass, config, target);
  const popup = document.querySelector<FullHousePopup>("fh-popup")!;
  await popup.updateComplete;
  return popup;
}

const headings = (popup: Element): string[] => findAll(popup, "h3").map(textOf);
const embedded = (popup: Element): string[] =>
  findAll<EmbeddedCard>(popup, "fh-embedded-card").map((card) => card.config!.type);
const button = (popup: Element, label: string): HTMLElement =>
  find(popup, `button[aria-label="${label}"]`);

afterEach(() => {
  forgetIcons();
  forgetLastReports();
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  delete window.loadCardHelpers;
  forgetDashboards();
});

describe("fh-popup", () => {
  it("shows a light with its controls, its single lights and its history", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    expect(textOf(find(popup, "h2"))).toBe("Lamps");
    expect(findAll(popup, "fh-light-controls")).toHaveLength(1);
    expect(headings(popup)).toEqual(["Single lights", "History"]);
    expect(embedded(popup)).toEqual(["history-graph"]);
  });

  it.each(["text", "input_text"])("shows a secret %s nowhere", async (domain) => {
    const secret = "open-sesame-4711";
    const device = { area: "living", device: "tv" };
    const hass = fixtureHass({ living: "Living room" }, [
      { id: "light.lamp", state: "on", area: "living" },
      { id: "media_player.tv", state: "playing", ...device },
      { id: "switch.tv", state: "on", ...device },
      {
        id: `${domain}.code`,
        state: secret,
        ...device,
        attributes: { friendly_name: "Code", mode: "password" },
      },
    ]);
    hass.formatEntityState = ({ state }) => `<${state}>`;
    // Like the rows of Home Assistant, which write the states of their entities.
    const create = vi.fn((config: LovelaceCardConfig) => {
      const card = document.createElement("div") as unknown as LovelaceCard;
      const items = (config.entities ?? []) as (string | { entity: string })[];
      const ids = items.map((item) => (typeof item === "string" ? item : item.entity));
      card.textContent = ids.map((id) => hass.states[id]!.state).join();
      return card;
    });
    window.loadCardHelpers = async () => ({ createCardElement: create });

    const settled = async (popup: FullHousePopup): Promise<string> => {
      for (const card of findAll<EmbeddedCard>(popup, "fh-embedded-card")) {
        await card.loaded;
        await card.updateComplete;
      }
      return everythingIn(document);
    };
    const ofDevice = await open(hass, { entityId: "media_player.tv" });
    const text = await settled(ofDevice);
    expect(text).toContain("••••••");
    expect(text).not.toContain(secret);
    ofDevice.remove();

    const own = await open(hass, { entityId: `${domain}.code` });
    expect(await settled(own)).not.toContain(secret);
    expect(textOf(find(own, ".titles"))).toContain("••••••");
    expect(headings(own)).not.toContain("History");
    own.remove();

    const told = await open(hass, { title: "TV", icon: "mdi:eye", readings: [`${domain}.code`] });
    expect(await settled(told)).not.toContain(secret);
  });

  it("shows the single lights of a group that no room has", async () => {
    const inside = ["light.a", "light.b", "light.sink", "light.secret", "light.gone"];
    const hass = fixtureHass({ kitchen: "Kitchen" }, [
      { id: "light.group", state: "on", attributes: { entity_id: inside } },
      { id: "light.b", state: "off" },
      { id: "light.a", state: "on" },
      // Has its own place in its room.
      { id: "light.sink", state: "on", area: "kitchen" },
      { id: "light.secret", state: "on", hidden: true },
    ]);
    const popup = await open(hass, { entityId: "light.group" });
    expect(headings(popup)).toEqual(["Single lights", "History"]);
    const cards = findAll<EntityCard>(popup, "fh-entity-card");
    expect(cards.map(({ config }) => config!.entity)).toEqual(["light.a", "light.b"]);
  });

  describe("colour", () => {
    const dashboard = (style: StyleName): FullHouseConfig => ({ type: "custom:full-house", style });
    const fill = async (hass: HomeAssistant, style: StyleName, target: PopupTarget) => {
      openPopup(hass, dashboard(style), target);
      const popup = document.querySelector<FullHousePopup>("fh-popup")!;
      await popup.updateComplete;
      const color = find(popup, "dialog").style.getPropertyValue("--fh-fill");
      popup.remove();
      return color;
    };
    const violet = (): HomeAssistant =>
      withState(home(), "light.one", "on", { rgb_color: [120, 60, 180] });

    it("is that of the device, except in focus and theme", async () => {
      expect(await fill(violet(), "lamplight", { entityId: "light.one" })).toBe("#783cb4");
      expect(await fill(violet(), "focus", { entityId: "light.one" })).toBe("");
      expect(await fill(violet(), "theme", { entityId: "light.one" })).toBe("");
      const [lamp, tv] = [
        await fill(violet(), "rooms", { entityId: "light.one" }),
        await fill(violet(), "rooms", { entityId: "media_player.tv" }),
      ];
      expect(lamp).not.toBe("");
      expect(lamp).toBe(tv);
    });

    it("is that of the kind for a list", async () => {
      const list = { title: "Lights on", icon: "mdi:lightbulb", entities: ["light.one"] };
      expect(await fill(violet(), "sky", { ...list, kind: "light" })).toMatch(/^#/);
      expect(await fill(violet(), "sky", list)).toBe("");
    });

    it("shows warm light in sky without brown, also for a list of lights", async () => {
      const css = accentStyle("#ffc05c", "sky", "light", { ground: "popup", isLight: true });
      const bright = /--fh-fill: (#\w+)/.exec(css)![1];
      const list = { title: "Lights on", icon: "mdi:lightbulb", entities: ["light.one"] };
      expect(await fill(home(), "sky", { entityId: "light.one" })).toBe(bright);
      expect(await fill(home(), "sky", { ...list, kind: "light" })).toBe(bright);
      for (const style of ["lamplight", "rooms"] as const)
        expect(await fill(home(), style, { ...list, kind: "light" })).toBe("#a87f3d");
      const tv = { entityId: "media_player.tv" };
      expect(await fill(home(), "sky", tv)).toBe(await fill(home(), "lamplight", tv));
    });

    it("follows the lamp while the popup is open", async () => {
      openPopup(violet(), dashboard("sky"), { entityId: "light.one" });
      const popup = document.querySelector<FullHousePopup>("fh-popup")!;
      updatePopup(withState(violet(), "light.one", "on", { rgb_color: [20, 90, 40] }));
      await popup.updateComplete;
      expect(find(popup, "dialog").style.getPropertyValue("--fh-fill")).toBe("#145a28");
    });
  });

  it("switches the device in its header, but not what cannot be switched", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const popup = await open(hass, { entityId: "light.group" });
    const toggle = find<FullHouseSwitch>(popup, "header fh-switch");
    await toggle.updateComplete;
    find(toggle, "button").click();
    expect(calls).toEqual([
      { domain: "light", service: "turn_off", data: { entity_id: "light.group" } },
    ]);
    await open(hass, { entityId: "sensor.tv_power" });
    expect(findAll(popup, "header fh-switch")).toHaveLength(0);
  });

  it("names the room beside the state instead of in the title", async () => {
    const hass = withState(home(), "light.one", "on", { friendly_name: "Living room lamp" });
    const popup = await open(hass, { entityId: "light.one" });
    expect(textOf(find(popup, "h2"))).toBe("Lamp");
    expect(textOf(find(popup, "header .label"))).toBe("Living room · on");
  });

  it("shows other kinds with their own controls and the rest of the device", async () => {
    const popup = await open(home(), { entityId: "media_player.tv" });
    expect(embedded(popup)).toEqual(["entities", "history-graph"]);
    expect(findAll(popup, "fh-media-controls")).toHaveLength(1);
  });

  it("leaves hidden entities out of the rest of the device", async () => {
    openPopup(home(), { type: "", hide: ["sensor.tv_power"] }, { entityId: "media_player.tv" });
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    expect(embedded(popup)).toEqual(["history-graph"]);
  });

  describe("that only shows", () => {
    const server = (): HomeAssistant =>
      fixtureHass({}, [
        { id: "sensor.server_load", state: "12", device: "server" },
        { id: "sensor.server_disk", state: "40", device: "server" },
        { id: "button.server_reboot", device: "server" },
        { id: "switch.server_power", state: "on", device: "server" },
        { id: "lock.server", state: "locked", device: "server" },
      ]);

    it("offers nothing of the device that could be pressed", async () => {
      const popup = await open(server(), { entityId: "sensor.server_load", isReadOnly: true });
      const configs = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config!);
      expect(configs.find(({ type }) => type === "entities")!.entities).toEqual([
        "sensor.server_disk",
      ]);
      expect(configs.map(({ type }) => type)).toContain("history-graph");
      expect(findAll(popup, "fh-entity-card, fh-switch")).toEqual([]);
    });

    it("lists what the device tells also behind many buttons", async () => {
      const buttons = Array.from({ length: 15 }, (_, index) => ({
        id: `button.server_${index}`,
        device: "server",
      }));
      const hass = fixtureHass({}, [
        { id: "sensor.server_load", state: "12", device: "server" },
        ...buttons,
        { id: "sensor.server_disk", state: "40", device: "server" },
      ]);
      const popup = await open(hass, { entityId: "sensor.server_load", isReadOnly: true });
      expect(embedded(popup)).toContain("entities");
    });

    it("has neither a switch nor controls for something that could be switched", async () => {
      const popup = await open(server(), { entityId: "switch.server_power", isReadOnly: true });
      expect(findAll(popup, "fh-switch, fh-socket-controls")).toEqual([]);
      const light = await open(home(), { entityId: "light.group", isReadOnly: true });
      expect(findAll(light, "fh-switch, fh-light-controls, fh-entity-card")).toEqual([]);
    });

    const values = async (popup: FullHousePopup): Promise<HTMLElement[]> => {
      const list = find<FullHousePopup>(popup, "fh-reading-list");
      await list.updateComplete;
      return findAll(list, "button.line");
    };
    const target = { title: "Server", icon: "mdi:server", readings: ["sensor.server_disk"] };

    it("lists the values of a device, those asked for first, each with its history", async () => {
      const popup = await open(server(), target);
      expect(textOf(find(popup, "h2"))).toBe("Server");
      const lines = await values(popup);
      expect(lines.map(textOf)).toEqual(["sensor.server_disk 40", "sensor.server_load 12"]);
      lines[1]!.click();
      await popup.updateComplete;
      expect(popup.stack).toEqual([target, { entityId: "sensor.server_load", isReadOnly: true }]);
    });

    it("gives each value the icon of its integration, also in its own popup", async () => {
      const hass = server();
      Object.assign(hass.entities["sensor.server_disk"]!, {
        platform: "mystery_server",
        translation_key: "disk",
      });
      const resources = { mystery_server: { sensor: { disk: { default: "mdi:harddisk" } } } };
      hass.callWS = (async () => ({ resources })) as unknown as HomeAssistant["callWS"];
      const icons = (root: HTMLElement): unknown[] =>
        [...root.querySelectorAll<HTMLElement & { icon?: string }>("ha-icon")].map(
          ({ icon }) => icon,
        );
      const popup = await open(hass, target);
      await vi.waitFor(async () =>
        expect(icons((await values(popup))[0]!)).toEqual(["mdi:harddisk"]),
      );
      (await values(popup))[0]!.click();
      await popup.updateComplete;
      expect(icons(find(popup, ".circle"))).toEqual(["mdi:harddisk"]);
    });

    it("follows the values while it is open", async () => {
      const hass = server();
      const popup = await open(hass, target);
      updatePopup(withState(hass, "sensor.server_disk", "55"));
      await popup.updateComplete;
      expect((await values(popup)).map(textOf)[0]).toBe("sensor.server_disk 55");
    });
  });

  describe("when a card in it asks for the details of Home Assistant", () => {
    const ask = async (popup: FullHousePopup, entityId: string | null): Promise<boolean> => {
      const outside = vi.fn();
      document.addEventListener("hass-more-info", outside);
      find(popup, "fh-embedded-card").dispatchEvent(
        new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
      );
      document.removeEventListener("hass-more-info", outside);
      await popup.updateComplete;
      return outside.mock.calls.length > 0;
    };

    it("opens our popup one level deeper", async () => {
      const popup = await open(home(), { entityId: "media_player.tv" });
      expect(await ask(popup, "sensor.tv_power")).toBe(false);
      expect(popup.stack.at(-1)).toEqual({ entityId: "sensor.tv_power" });
      expect(popup.stack).toHaveLength(2);
    });

    it("does so for a card that lets Home Assistant run its action", async () => {
      const popup = await open(home(), { entityId: "media_player.tv" });
      const detail = { config: { entity: "light.one" }, action: "tap" };
      find(popup, "fh-embedded-card").dispatchEvent(
        new CustomEvent("hass-action", { detail, bubbles: true, composed: true }),
      );
      expect(popup.stack.at(-1)).toEqual({ entityId: "light.one" });
    });

    it("stays where it is for the entity it shows", async () => {
      const popup = await open(home(), { entityId: "media_player.tv" });
      expect(await ask(popup, "media_player.tv")).toBe(false);
      expect(popup.stack).toHaveLength(1);
    });

    it("keeps to only showing", async () => {
      const popup = await open(home(), { entityId: "media_player.tv", isReadOnly: true });
      await ask(popup, "sensor.tv_power");
      expect(popup.stack.at(-1)).toEqual({ entityId: "sensor.tv_power", isReadOnly: true });
    });
  });

  it("never offers a lock of the same device without asking first", async () => {
    const hass = fixtureHass({}, [
      { id: "binary_sensor.door", state: "off", device: "door" },
      { id: "lock.door", state: "locked", device: "door" },
      { id: "sensor.door_power", state: "1", device: "door" },
    ]);
    const popup = await open(hass, { entityId: "binary_sensor.door" });
    const lists = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config!);
    expect(lists.find(({ type }) => type === "entities")!.entities).toEqual(["sensor.door_power"]);
    const lock = find<EntityCard>(popup, "fh-entity-card");
    await lock.updateComplete;
    expect(lock.config!.entity).toBe("lock.door");
    find(lock, "button.text").click();
    await popup.updateComplete;
    expect(findAll(popup, "fh-lock-controls")).toHaveLength(1);
  });

  it.each<[string, Partial<FixtureEntity>]>([
    ["unlocks", { id: "button.door_unlock" }],
    ["restarts", { id: "button.door_again", attributes: { device_class: "restart" } }],
    ["resets", { id: "input_button.door_reset" }],
    ["says in no way what it does", { id: "button.tor_auf" }],
  ])("never offers a button that %s without asking first", async (_, button) => {
    const id = button.id!;
    const calls: string[] = [];
    const hass: HomeAssistant = {
      ...fixtureHass({}, [
        { id: "binary_sensor.door", state: "off", device: "door" },
        { ...button, id, state: "unknown", device: "door" },
        { id: "button.door_chime", key: "chime", state: "unknown", device: "door" },
      ]),
      callService: async (domain, service) => void calls.push(`${domain}.${service}`),
    };
    const popup = await open(hass, { entityId: "binary_sensor.door" });
    const lists = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config!);
    expect(lists.find(({ type }) => type === "entities")!.entities).toEqual(["button.door_chime"]);
    const card = find<EntityCard>(popup, "fh-entity-card");
    await card.updateComplete;
    expect(card.config!.entity).toBe(id);
    find(card, "button.text").click();
    await popup.updateComplete;
    const controls = find<ButtonControls>(popup, "fh-button-controls");
    await controls.updateComplete;
    find(controls, "button").click();
    await controls.updateComplete;
    expect(calls).toEqual([]);
  });

  const many = Array.from({ length: 20 }, (_, index) => ({
    id: `switch.door_${index}`,
    key: `output_${index}`,
    state: "off",
    device: "door",
  }));
  const listed = (popup: FullHousePopup): string[] =>
    findAll<EmbeddedCard>(popup, "fh-embedded-card")
      .map(({ config }) => config!)
      .filter(({ type }) => type === "entities")
      .flatMap(({ entities }) => entities as string[]);

  it("starts with a few functions of the device and shows all after a tap", async () => {
    const hass = fixtureHass({}, [
      { id: "binary_sensor.door", state: "off", device: "door" },
      { id: "number.door_offset", key: "offset", category: "config", state: "1", device: "door" },
      {
        id: "text.door_code",
        key: "code",
        category: "config",
        state: "4711",
        attributes: { mode: "password" },
        device: "door",
      },
      ...many,
    ]);
    const popup = await open(hass, { entityId: "binary_sensor.door" });
    expect(listed(popup)).toHaveLength(16);
    const all = find(popup, "button.all");
    expect(textOf(all)).toBe("Show all");
    expect(all.getAttribute("aria-expanded")).toBe("false");
    all.click();
    await popup.updateComplete;
    expect(listed(popup)).toHaveLength(21);
    expect(listed(popup)).toContain("number.door_offset");
    // Home Assistant's own row would hold the secret.
    expect(listed(popup)).not.toContain("text.door_code");
    expect(find<EntityCard>(popup, "fh-entity-card").config!.entity).toBe("text.door_code");
    expect(textOf(find(popup, "button.all"))).toBe("Show less");
    find(popup, "button.all").click();
    await popup.updateComplete;
    expect(listed(popup)).toHaveLength(16);
  });

  it("offers nothing more where all is listed", async () => {
    const hass = fixtureHass({}, [
      { id: "binary_sensor.door", state: "off", device: "door" },
      ...many.slice(0, 3),
    ]);
    const popup = await open(hass, { entityId: "binary_sensor.door" });
    expect(listed(popup)).toHaveLength(3);
    expect(findAll(popup, "button.all")).toHaveLength(0);
  });

  it("lists the other settings at once in the popup of a setting", async () => {
    const setting = { category: "config", device: "panel" } as const;
    const hass = fixtureHass({}, [
      { id: "select.panel_mode", key: "power_on", state: "Eco", ...setting },
      { id: "number.panel_offset", key: "offset", state: "1", ...setting },
    ]);
    const popup = await open(hass, { entityId: "select.panel_mode" });
    expect(listed(popup)).toEqual(["number.panel_offset"]);
    expect(findAll(popup, "button.all")).toHaveLength(0);
  });

  describe("the keys of a remote control", () => {
    const calls: string[] = [];
    const remote = (): HomeAssistant => ({
      ...fixtureHass({}, [
        { id: "button.den_up", key: "up", state: "unknown", device: "den" },
        { id: "button.den_down", key: "down", state: "2026-01-02T10:00:00+00:00", device: "den" },
        { id: "button.den_factory", key: "factory_reset", state: "unknown", device: "den" },
        {
          id: "button.den_again",
          category: "config",
          key: "sync",
          state: "unknown",
          device: "den",
        },
        { id: "sensor.den_power", state: "1", device: "den" },
      ]),
      callService: async (domain, service, data) =>
        void calls.push(`${domain}.${service} ${String(data?.entity_id)}`),
    });
    beforeEach(() => void (calls.length = 0));
    const pad = async (popup: FullHousePopup): Promise<KeyControls> => {
      const keys = find<KeyControls>(popup, "fh-key-controls");
      await keys.updateComplete;
      return keys;
    };

    it("stand side by side, and only the risky one asks first", async () => {
      const keys = await pad(await open(remote(), { entityId: "button.den_up" }));
      expect(keys.keys).toEqual(["button.den_up", "button.den_down", "button.den_factory"]);
      const [up, , factory] = findAll(keys, "button");
      up!.click();
      factory!.click();
      await keys.updateComplete;
      expect(calls).toEqual(["button.press button.den_up"]);
      findAll(keys, "button")[2]!.click();
      expect(calls).toEqual(["button.press button.den_up", "button.press button.den_factory"]);
    });

    it("stand together in the popup of another part too, not as single rows", async () => {
      const popup = await open(remote(), { entityId: "sensor.den_power" });
      expect((await pad(popup)).keys).toHaveLength(3);
      expect(listed(popup)).not.toContain("button.den_up");
    });

    it("are no pad beside an update or an event, but stay among the rest", async () => {
      const hass = remote();
      for (const id of ["update.den", "event.den"]) {
        hass.entities[id] = { entity_id: id, device_id: "den" };
        hass.states[id] = { ...hass.states["sensor.den_power"]!, entity_id: id, state: "off" };
        const popup = await open(hass, { entityId: id });
        expect(findAll(popup, "fh-key-controls")).toHaveLength(0);
        expect(listed(popup)).toContain("button.den_up");
        popup.remove();
      }
    });

    it("are none where nothing can be pressed", async () => {
      const popup = await open(remote(), {
        entityId: "sensor.den_power",
        isReadOnly: true,
      });
      expect(findAll(popup, "fh-key-controls")).toHaveLength(0);
    });
  });

  it("adds own content in the same frame", async () => {
    const popup = await open(
      home(),
      { entityId: "media_player.tv" },
      {
        entities: {
          "media_player.tv": {
            title: "Movie night",
            sections: ["controls"],
            add: [
              { type: "text", title: "Note", text: "<b>Close</b> the curtain" },
              {
                type: "entities",
                title: "Mood",
                entities: ["light.group", { entity: "light.one" }],
              },
              { type: "cards", title: "Air", cards: [{ type: "gauge" }, { type: "custom:x" }] },
            ],
          },
        },
      },
    );
    expect(textOf(find(popup, "h2"))).toBe("Movie night");
    expect(headings(popup)).toEqual(["Note", "Mood", "Air"]);
    expect(textOf(find(popup, ".text"))).toBe("<b>Close</b> the curtain");
    expect(findAll(popup, "fh-entity-card")).toHaveLength(2);
    expect(embedded(popup)).toEqual(["gauge", "custom:x"]);
  });

  it("puts the focus on the title, not on a button", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    expect(popup.shadowRoot!.activeElement).toBe(find(popup, "h2"));
  });

  it("goes one level deeper and back, and keeps the focus inside", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    expect(findAll(popup, 'button[aria-label="Back"]')).toHaveLength(0);
    await open(home(), { entityId: "light.one" });
    expect(document.querySelectorAll("fh-popup")).toHaveLength(1);
    expect(textOf(find(popup, "h2"))).toBe("One");
    expect(popup.shadowRoot!.activeElement).toBe(find(popup, "h2"));
    button(popup, "Back").focus();
    button(popup, "Back").click();
    await popup.updateComplete;
    expect(textOf(find(popup, "h2"))).toBe("Lamps");
    expect(popup.shadowRoot!.activeElement).toBe(find(popup, "h2"));
  });

  it("leaves the focus alone when only a state changes", async () => {
    const hass = home();
    const popup = await open(hass, { entityId: "light.group" });
    button(popup, "Close").focus();
    updatePopup(withState(hass, "light.group", "off"));
    await popup.updateComplete;
    expect(popup.shadowRoot!.activeElement).toBe(button(popup, "Close"));
  });

  it("disappears when closed and starts fresh the next time", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    button(popup, "Close").click();
    expect(document.querySelector("fh-popup")).toBeNull();
    const next = await open(home(), { entityId: "light.one" });
    expect(findAll(next, 'button[aria-label="Back"]')).toHaveLength(0);
  });

  it("closes with a click beside it, not with one inside", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    find(popup, "h2").click();
    expect(popup.isConnected).toBe(true);
    find(popup, "dialog").click();
    expect(popup.isConnected).toBe(false);
  });

  it("hands over to Home Assistant's details", async () => {
    const root = document.body.appendChild(document.createElement("home-assistant"));
    root.attachShadow({ mode: "open" });
    const details = vi.fn();
    root.addEventListener("hass-more-info", (event) => details((event as CustomEvent).detail));
    openPopup(home(), { type: "" }, { entityId: "light.group" });
    const popup = root.shadowRoot!.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    find(popup, ".details").click();
    await vi.waitFor(() => expect(details).toHaveBeenCalledWith({ entityId: "light.group" }));
    expect(popup.isConnected).toBe(false);
  });

  it("follows the states while it is open", async () => {
    const hass = home();
    const popup = await open(hass, { entityId: "light.group" });
    expect(textOf(find(popup, "header .label"))).toBe("Living room · 50 %");
    updatePopup(withState(hass, "light.group", "off"));
    await popup.updateComplete;
    expect(textOf(find(popup, "header .label"))).toBe("Living room · off");
  });
});

describe("all hints", () => {
  const battery = (name: string, state: string): FixtureEntity =>
    reading("battery", name, "living", { deviceName: name, state });
  const lines = (popup: Element): string[] =>
    findAll(find(popup, "fh-hint-list"), ".line").map(textOf);
  const show = async (popup: FullHousePopup, hass: HomeAssistant): Promise<void> => {
    popup.hass = hass;
    await popup.updateComplete;
    await find<FullHousePopup>(popup, "fh-hint-list").updateComplete;
  };
  const three = fixtureHass({ living: "Living room" }, [
    battery("a", "8"),
    battery("b", "80"),
    battery("c", "5"),
  ]);

  it("are one line each; a tap opens the device, and back leads to the list", async () => {
    const popup = await open(three, { hints: true });
    expect(textOf(find(popup, "h2"))).toBe("2 hints");
    expect(lines(popup)).toEqual(["a Battery low 8 %", "c Battery low 5 %"]);
    find(find(popup, "fh-hint-list"), ".line").click();
    await popup.updateComplete;
    expect(textOf(find(popup, "h2"))).toContain("a");
    expect(popup.stack.at(-1)).toEqual({ entityId: "sensor.a_battery" });
    button(popup, "Back").click();
    await popup.updateComplete;
    expect(textOf(find(popup, "h2"))).toBe("2 hints");
  });

  it("keep their places: what is done stays, also after a look at a device, new ones come last", async () => {
    const popup = await open(three, { hints: true });
    find(find(popup, "fh-hint-list"), ".line").click();
    await popup.updateComplete;
    const done = withState(three, "sensor.a_battery", "90");
    popup.hass = done;
    await popup.updateComplete;
    button(popup, "Back").click();
    await popup.updateComplete;
    await show(popup, withState(done, "sensor.b_battery", "3"));
    expect(textOf(find(popup, "h2"))).toBe("2 hints");
    expect(lines(popup)).toEqual(["a Done", "c Battery low 5 %", "b Battery low 3 %"]);
    popup.close();
    popup.remove();
    const again = await open(popup.hass!, { hints: true });
    expect(lines(again)).toEqual(["b Battery low 3 %", "c Battery low 5 %"]);
  });

  const smoke = (id = "smoke"): FixtureEntity => ({
    ...detector("smoke", id, "living"),
    device: "detector",
    deviceName: "Detector",
    state: "on",
  });
  const ink = (name: string): FixtureEntity =>
    level("marker", "printer", "living", {
      id: `sensor.${name.toLowerCase()}`,
      name,
      deviceName: "Printer",
      state: "5",
    });
  const plant = (problem: string): FixtureEntity => ({
    ...unregistered("plant.fern", "problem"),
    attributes: { friendly_name: "Fern", problem },
  });
  const robot = vacuum("robot", "living").map((entity) => ({
    ...entity,
    deviceName: "Robot",
    state: entity.id === "vacuum.robot" ? "error" : "80",
  }));
  const alarm = single("alarm_control_panel", "alarm", "living", {
    deviceName: "Siren",
    state: "triggered",
  });
  /** How each line looks: whether it is quiet, whether it is a danger, and its icon. */
  const looks = (popup: Element): unknown[] =>
    findAll(find(popup, "fh-hint-list"), ".line").map((line) => [
      line.classList.contains("settled"),
      line.classList.contains("danger"),
      line.querySelector<HTMLElement & { icon: string }>("ha-icon")!.icon,
    ]);
  const homeWith = (...entities: FixtureEntity[]): HomeAssistant =>
    fixtureHass({ living: "Living room" }, entities);

  it.each([
    ["a battery", "sensor.a_battery", [battery("a", "8")], "90", "a"],
    ["a part", "sensor.black", [ink("Black")], "80", "Printer"],
    ["a fault", "vacuum.robot", robot, "docked", "Robot"],
    ["a plant", "plant.fern", [plant("moisture low")], "ok", "Fern"],
  ])("never call %s done while nobody knows", async (_, id, entities, good, name) => {
    const hass = homeWith(...entities);
    const popup = await open(hass, { hints: true });
    const told = lines(popup);
    expect(told).toHaveLength(1);
    expect(told[0]).toMatch(name);
    for (const state of ["unavailable", "unknown"]) {
      await show(popup, withState(hass, id, state));
      expect(lines(popup)).toEqual([`${name} Not reachable`]);
      expect(looks(popup)).toEqual([[true, false, "mdi:help-circle-outline"]]);
    }
    await show(popup, hass);
    expect(lines(popup)).toEqual(told);
    await show(popup, withState(hass, id, "unavailable"));
    await show(popup, withState(hass, id, good));
    expect(lines(popup)).toEqual([`${name} Done`]);
    expect(looks(popup)).toEqual([[true, false, "mdi:check"]]);
    const without = <T>(all: Record<string, T>): Record<string, T> =>
      Object.fromEntries(Object.entries(all).filter(([key]) => key !== id));
    const gone = { ...hass, states: without(hass.states), entities: without(hass.entities) };
    await show(popup, gone);
    expect(lines(popup)).toEqual([`${name} Not reachable`]);
  });

  it.each([
    [
      "detector",
      "binary_sensor.smoke",
      [smoke()],
      "off",
      "Detector",
      "Smoke · Detector not reachable Living room",
    ],
    [
      "alarm system",
      "alarm_control_panel.alarm",
      [alarm],
      "disarmed",
      "Siren",
      "Alarm · Alarm system not reachable",
    ],
  ])("keep a danger while the %s is silent", async (_, id, entities, good, name, text) => {
    const hass = homeWith(...entities);
    const popup = await open(hass, { hints: true });
    for (const state of ["unavailable", "unknown"]) {
      await show(popup, withState(hass, id, state));
      expect(lines(popup)).toEqual([`${name} ${text}`]);
      expect(looks(popup)).toEqual([[false, true, "mdi:alert-outline"]]);
    }
    await show(popup, withState(hass, id, good));
    expect(lines(popup)).toEqual([`${name} Done`]);
    expect(looks(popup)).toEqual([[true, false, "mdi:check"]]);
  });

  it("are not done while one of several that told the problem is silent", async () => {
    let hass = homeWith(smoke("smoke_a"), smoke("smoke_b"), ink("Black"), ink("Cyan"));
    const popup = await open(hass, { hints: true });
    expect(lines(popup)).toHaveLength(2);
    const says = async (id: string, state: string): Promise<string[]> => {
      hass = withState(hass, id, state);
      await show(popup, hass);
      return lines(popup);
    };
    await says("binary_sensor.smoke_a", "unavailable");
    await says("sensor.black", "unavailable");
    await says("binary_sensor.smoke_b", "off");
    expect(await says("sensor.cyan", "90")).toEqual([
      "Detector Smoke · Detector not reachable Living room",
      "Printer Not reachable",
    ]);
    await says("binary_sensor.smoke_a", "off");
    expect(await says("sensor.black", "90")).toEqual(["Detector Done", "Printer Done"]);
  });

  it("know that a plant reports its silent sensors as a problem", async () => {
    const hass = homeWith(plant("moisture low, battery low"));
    const popup = await open(hass, { hints: true });
    const says = async (problem: string): Promise<string[]> => {
      await show(popup, withState(hass, "plant.fern", "problem", { problem }));
      return lines(popup);
    };
    expect(await says("moisture unavailable, battery low")).toEqual([
      "Fern Not reachable",
      "Fern Battery low",
    ]);
    expect(await says("moisture low, battery unavailable")).toEqual([
      "Fern Moisture too low",
      "Fern Not reachable",
    ]);
    expect(await says("moisture low")).toEqual(["Fern Moisture too low", "Fern Done"]);
  });

  it("keep one that is no longer listed although nothing is better", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    try {
      const hass = homeWith(
        ...washer({ state: "interrupted", time: "42", changed: NOW.toISOString() }),
      );
      const popup = await open(hass, { hints: true });
      expect(lines(popup)).toEqual(["Washing machine Stopped"]);
      // After half a day it no longer reminds.
      vi.setSystemTime(NOW.getTime() + 13 * 3_600_000);
      await show(popup, { ...hass });
      expect(lines(popup)).toEqual(["Washing machine Stopped"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("wait for the settings, except for a danger", async () => {
    let answer: (saved: object) => void = () => undefined;
    const hass: HomeAssistant = {
      ...homeWith(smoke(), battery("a", "8"), battery("b", "8")),
      callWS: (() =>
        new Promise<object>((resolve) => (answer = resolve))) as unknown as HomeAssistant["callWS"],
    };
    openPopup(hass, EMPTY_CONFIG, { hints: true });
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    expect(textOf(find(popup, "h2"))).toBe("Hints");
    expect(lines(popup)).toEqual(["Detector Smoke Living room"]);
    await show(popup, withState(hass, "binary_sensor.smoke", "off"));
    expect(lines(popup)).toEqual(["Detector Done"]);
    answer({ full_house: { hints: { leave_out: ["sensor.a_battery"] } }, views: [] });
    await new Promise((resolve) => setTimeout(resolve));
    await show(popup, popup.hass!);
    expect(textOf(find(popup, "h2"))).toBe("1 hint");
    expect(lines(popup)).toEqual(["Detector Done", "b Battery low 8 %"]);
  });

  it("do not say that there is none while that is not known", async () => {
    const callWS = (() => new Promise(() => undefined)) as HomeAssistant["callWS"];
    openPopup({ ...home(), callWS }, EMPTY_CONFIG, { hints: true });
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    expect(textOf(find(find(popup, "fh-hint-list"), ".empty"))).toBe("Loading …");
  });

  it("say it when there is none", async () => {
    const popup = await open(home(), { hints: true });
    expect(textOf(find(popup, "h2"))).toBe("Hints");
    expect(textOf(find(find(popup, "fh-hint-list"), ".empty"))).toBe("No hints at the moment");
  });
});

describe("back button", () => {
  const back = async (popup: FullHousePopup): Promise<void> => {
    window.history.replaceState(null, "");
    window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    await popup.updateComplete;
  };

  it("goes one level up and closes the popup at the end", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    await vi.waitFor(() => expect(window.history.state).toEqual({ fhPopup: true }));
    await open(home(), { entityId: "light.one" });
    await back(popup);
    expect(textOf(find(popup, "h2"))).toBe("Lamps");
    expect(window.history.state).toEqual({ fhPopup: true });
    await back(popup);
    expect(popup.isConnected).toBe(false);
  });

  it("stays open when only a dialog of Home Assistant above it closes", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    window.dispatchEvent(
      new PopStateEvent("popstate", { state: { fhPopup: true, opensDialog: true } }),
    );
    expect(popup.isConnected).toBe(true);
  });

  it("closes when a card inside opens another page", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    window.dispatchEvent(new CustomEvent("location-changed"));
    expect(popup.isConnected).toBe(true);
    window.history.pushState(null, "", "/elsewhere");
    window.dispatchEvent(new CustomEvent("location-changed"));
    expect(popup.isConnected).toBe(false);
    window.history.replaceState(null, "", "/");
  });
});

describe("history entry of a popup that is gone", () => {
  const arrive = (state: unknown): boolean =>
    window.dispatchEvent(new PopStateEvent("popstate", { state }));

  it("is skipped, but not while a popup is open", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => undefined);
    arrive(null);
    expect(back).not.toHaveBeenCalled();
    arrive({ fhPopup: true });
    expect(back).toHaveBeenCalledOnce();
    await open(home(), { entityId: "light.group" });
    arrive({ fhPopup: true });
    expect(back).toHaveBeenCalledOnce();
    back.mockRestore();
  });
});

describe("loading the file twice", () => {
  it("does not watch the history a second time", async () => {
    const listen = vi.spyOn(window, "addEventListener");
    vi.resetModules();
    await import("../index");
    expect(listen.mock.calls.map(([type]) => type)).not.toContain("popstate");
    listen.mockRestore();
  });
});

describe("editing the popup", () => {
  const admin = (): HomeAssistant => ({ ...home(), user: { is_admin: true } });
  const edit = async (popup: FullHousePopup): Promise<PopupEditor> => {
    find(popup, ".edit").click();
    await popup.updateComplete;
    return find<PopupEditor>(popup, "fh-popup-editor");
  };

  it("is only offered to administrators", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    expect(findAll(popup, ".edit")).toHaveLength(0);
    updatePopup(admin());
    await popup.updateComplete;
    expect(findAll(popup, ".edit")).toHaveLength(1);
  });

  it.each([
    ["not offered where they cannot be saved", { views: [] }, 0],
    ["offered after Home Assistant took control", { full_house: {}, views: [] }, 1],
    [
      "offered with only a copy on a card",
      { views: [{ cards: [{ type: "", dashboard: { type: "custom:full-house" } }] }] },
      1,
    ],
    ["offered on a dashboard of ours", { strategy: { type: "custom:full-house" } }, 1],
    ["offered when the dashboard cannot be read", new Error("down"), 1],
  ])("is %s", async (_, saved, buttons) => {
    const callWS = async (): Promise<unknown> => {
      if (saved instanceof Error) throw saved;
      return saved;
    };
    const popup = await open(
      { ...admin(), callWS: callWS as HomeAssistant["callWS"] },
      { entityId: "light.group" },
    );
    expect(findAll(popup, ".edit")).toHaveLength(1);
    await new Promise((resolve) => setTimeout(resolve));
    await popup.updateComplete;
    expect(findAll(popup, ".edit")).toHaveLength(buttons);
  });

  it("shows the new content at once after saving", async () => {
    const popup = await open(admin(), { entityId: "light.group" });
    const editor = await edit(popup);
    expect(findAll(popup, "fh-light-controls")).toHaveLength(0);
    const popups = { entities: { "light.group": { sections: ["controls" as const] } } };
    editor.dispatchEvent(
      new CustomEvent("fh-editor-close", { detail: { dashboard: { type: "", popups } } }),
    );
    await popup.updateComplete;
    expect(findAll(popup, "fh-light-controls")).toHaveLength(1);
    expect(headings(popup)).toEqual([]);
  });

  it("keeps unsaved changes when a card opens another page", async () => {
    const popup = await open(admin(), { entityId: "light.group" });
    const editor = await edit(popup);
    editor.isDirty = true;
    window.history.pushState(null, "", "/elsewhere");
    window.dispatchEvent(new CustomEvent("location-changed"));
    expect(popup.isConnected).toBe(true);
    expect(editor.isAsking).toBe(true);
    window.history.replaceState(null, "", "/");
  });

  it("saves to the dashboard the popup was opened on", async () => {
    window.history.replaceState(null, "", "/first/room");
    const popup = await open(admin(), { entityId: "light.group" });
    window.history.replaceState(null, "", "/second/room");
    expect((await edit(popup)).urlPath).toBe("first");
    window.history.replaceState(null, "", "/");
  });

  it("goes one level up when the system asks the dialog to close", async () => {
    const popup = await open(admin(), { entityId: "light.group" });
    await edit(popup);
    const cancel = async (): Promise<boolean> => {
      const event = new Event("cancel", { cancelable: true });
      find(popup, "dialog").dispatchEvent(event);
      await popup.updateComplete;
      return event.defaultPrevented;
    };
    expect(await cancel()).toBe(true);
    expect(findAll(popup, "fh-popup-editor")).toHaveLength(0);
    expect(await cancel()).toBe(false);
  });

  it("survives a close that the browser does not let us prevent", async () => {
    const popup = await open(admin(), { entityId: "light.group" });
    const editor = await edit(popup);
    editor.isDirty = true;
    const dialog = find<HTMLDialogElement>(popup, "dialog");
    for (let press = 0; press < 3; press += 1) {
      dialog.dispatchEvent(new Event("cancel", { cancelable: false }));
      dialog.close();
      await popup.updateComplete;
      expect(popup.isConnected && dialog.open).toBe(true);
      expect(editor.isDirty && editor.isAsking).toBe(true);
    }
    find(editor, ".discard").click();
    await popup.updateComplete;
    dialog.close();
    expect(popup.isConnected).toBe(false);
  });

  it("goes only one level up with such a close", async () => {
    const popup = await open(home(), { entityId: "light.group" });
    await open(home(), { entityId: "light.one" });
    find<HTMLDialogElement>(popup, "dialog").close();
    await popup.updateComplete;
    expect(find<HTMLDialogElement>(popup, "dialog").open).toBe(true);
    expect(textOf(find(popup, "h2"))).toBe("Lamps");
    expect(popup.shadowRoot!.activeElement).toBe(find(popup, "h2"));
  });

  it("asks before changes get lost", async () => {
    const popup = await open(admin(), { entityId: "light.group" });
    const editor = await edit(popup);
    editor.isDirty = true;
    button(popup, "Close").click();
    find(popup, "dialog").click();
    button(popup, "Back").click();
    await editor.updateComplete;
    expect(popup.isConnected).toBe(true);
    find(editor, ".discard").click();
    await popup.updateComplete;
    expect(findAll(popup, "fh-popup-editor")).toHaveLength(0);
    button(popup, "Close").click();
    expect(popup.isConnected).toBe(false);
  });
});

describe("fh-light-controls", () => {
  const controls = (hass: HomeAssistant, entity: string): Promise<LightControls> =>
    mount<LightControls>("fh-light-controls", { hass, entity });
  const labels = (element: Element): (string | null)[] =>
    findAll(element, "fh-slider").map((slider) => slider.getAttribute("label"));

  it("offers only what the light can do", async () => {
    const hass = home();
    expect(labels(await controls(hass, "light.group"))).toEqual([
      "Brightness",
      "Colour temperature",
      "Colour",
    ]);
    expect(labels(await controls(hass, "light.one"))).toEqual([]);
  });

  it("sends brightness, colour temperature and colour", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const element = await controls(hass, "light.group");
    findAll(element, "fh-slider").forEach((slider, index) =>
      slider.dispatchEvent(
        new CustomEvent("fh-change", { detail: { value: [40, 4000, 240][index] } }),
      ),
    );
    find(element, '.color[aria-label="Blue"]').click();
    const entity_id = "light.group";
    expect(calls.map(({ service, data }) => [service, data])).toEqual([
      ["turn_on", { entity_id, brightness_pct: 40 }],
      ["turn_on", { entity_id, color_temp_kelvin: 4000 }],
      ["turn_on", { entity_id, hs_color: [240, 100] }],
      ["turn_on", { entity_id, hs_color: [225, 85] }],
    ]);
  });
});

describe("fh-embedded-card", () => {
  const useHelpers = (create: (config: LovelaceCardConfig) => LovelaceCard): void => {
    window.loadCardHelpers = async () => ({ createCardElement: create });
  };
  const embed = async (hass: HomeAssistant, config: LovelaceCardConfig): Promise<EmbeddedCard> => {
    const element = await mount<EmbeddedCard>("fh-embedded-card", { hass, config });
    await vi.waitFor(() => {
      if (!element.card && element.failed === undefined) throw new Error("still loading");
    });
    await element.updateComplete;
    return element;
  };

  it("creates the card once and keeps its states up to date", async () => {
    const create = vi.fn(() => document.createElement("div") as LovelaceCard);
    useHelpers(create);
    const hass = home();
    const element = await embed(hass, { type: "gauge" });
    expect(element.card?.hass).toBe(hass);
    const next = withState(hass, "light.one", "off");
    element.hass = next;
    element.config = { type: "gauge" };
    await element.updateComplete;
    expect(element.card?.hass).toBe(next);
    expect(create).toHaveBeenCalledOnce();
  });

  describe("that lets Home Assistant run its action", () => {
    /** The entity that our popup would open, and whether Home Assistant hears of it. */
    const ask = (detail: object): [string | undefined, boolean] => {
      const node = document.body.appendChild(document.createElement("div"));
      const outside = vi.fn();
      let entity: string | undefined;
      node.addEventListener("hass-action", (event) => (entity = takeDetailsRequest(event)));
      document.body.addEventListener("hass-action", outside, { once: true });
      node.dispatchEvent(new CustomEvent("hass-action", { detail, bubbles: true, composed: true }));
      document.body.removeEventListener("hass-action", outside);
      return [entity, outside.mock.calls.length > 0];
    };
    const entity = "light.one";

    it.each([
      ["asks for the details", { action: "more-info" }, "light.one"],
      ["asks for those of another", { action: "more-info", entity: "light.two" }, "light.two"],
      ["says nothing, which means the details", undefined, "light.one"],
    ])("gets our popup when it %s", (_, tap_action, expected) => {
      expect(ask({ config: { entity, tap_action }, action: "tap" })).toEqual([expected, false]);
    });

    it.each(["camera_image", "image_entity"])("gets it for the %s of a card", (field) => {
      expect(ask({ config: { [field]: "camera.door" }, action: "tap" })).toEqual([
        "camera.door",
        false,
      ]);
    });

    it("keeps every other action, also that of a long press", () => {
      const config = { entity, tap_action: { action: "toggle" }, hold_action: { action: "none" } };
      expect(ask({ config, action: "tap" })).toEqual([undefined, true]);
      expect(ask({ config, action: "hold" })).toEqual([undefined, true]);
    });
  });

  it("explains a card that cannot be created", async () => {
    useHelpers(() => {
      throw new Error("no such card");
    });
    const element = await embed(home(), { type: "custom:gone" });
    expect(textOf(find(element, ".failed"))).toMatch(/no such card$/);
  });

  it("names the card when Home Assistant offers no helpers", async () => {
    const element = await embed(home(), { type: "gauge" });
    expect(textOf(find(element, ".failed"))).toMatch(/gauge$/);
  });
});

describe("the popup of a vacuum", () => {
  const robot = { area: "living", device: "robot" };
  const vacuum = { id: "vacuum.a", state: "docked", ...robot };
  const filter = { id: "sensor.filter", key: "filter_left", state: "6", ...robot };
  const others = [
    { id: "sensor.area", key: "cleaned_area", name: "Cleaned area", state: "40", ...robot },
    { id: "sensor.room", key: "current_room", state: "unavailable", ...robot },
    { id: "switch.odd", key: "something", ...robot },
  ];
  const rows = (popup: Element): unknown =>
    findAll<EmbeddedCard>(popup, "fh-embedded-card")
      .map((card) => card.config as LovelaceCardConfig)
      .find((config) => config.type === "entities")?.entities;

  it("shows upkeep and the readings that matter", async () => {
    const hass = fixtureHass({ living: "Living room" }, [vacuum, filter, ...others]);
    const popup = await open(hass, { entityId: "vacuum.a" });
    expect(headings(popup)).toEqual(["Upkeep", "More from this device", "History"]);
    expect(rows(popup)).toEqual([{ entity: "sensor.area", name: "Cleaned area" }]);
  });

  it("shows what it has when nothing about it is known", async () => {
    const hass = fixtureHass({ living: "Living room" }, [vacuum, others[2]!]);
    const popup = await open(hass, { entityId: "vacuum.a" });
    expect(headings(popup)).toEqual(["More from this device", "History"]);
    expect(rows(popup)).toEqual(["switch.odd"]);
  });

  it("keeps the other entities of a vacuum it knows only in part", async () => {
    const mode = { id: "select.mode", key: "cleaning_mode", state: "mop", ...robot };
    const brush = { id: "sensor.brush", key: "rolling_brush_life", state: "9", ...robot };
    const hass = fixtureHass({ living: "Living room" }, [vacuum, mode, others[0]!, brush]);
    const popup = await open(hass, { entityId: "vacuum.a" });
    expect((rows(popup) as { entity: string }[]).map(({ entity }) => entity)).toEqual([
      "sensor.area",
      "sensor.brush",
    ]);
  });

  it("lists what a hidden section would have shown", async () => {
    const mode = { id: "select.mode", key: "cleaning_mode", state: "mop", ...robot };
    const hass = fixtureHass({ living: "Living room" }, [vacuum, filter, mode, others[0]!]);
    const listed = async (sections: PopupSection[]): Promise<string[]> => {
      const popup = await open(
        hass,
        { entityId: "vacuum.a" },
        { domains: { vacuum: { sections } } },
      );
      const list = (rows(popup) as { entity: string }[]).map(({ entity }) => entity);
      popup.remove();
      return list;
    };
    expect(await listed(["device"])).toEqual(["select.mode", "sensor.filter", "sensor.area"]);
    expect(await listed(["controls", "device"])).toEqual(["sensor.filter", "sensor.area"]);
    expect(await listed(["upkeep", "device"])).toEqual(["select.mode", "sensor.area"]);
  });

  it("keeps its rows when a reading drops out or comes back", async () => {
    const hass = fixtureHass({ living: "Living room" }, [vacuum, filter, ...others]);
    const popup = await open(hass, { entityId: "vacuum.a" });
    const before = rows(popup);
    for (const [id, state] of [
      ["sensor.area", "unavailable"],
      ["sensor.room", "Kitchen"],
    ] as const) {
      popup.hass = withState(popup.hass!, id, state);
      await popup.updateComplete;
      expect(rows(popup)).toEqual(before);
    }
  });
});

describe("the popup of an air purifier", () => {
  const own = { area: "living", device: "purifier", platform: "xiaomi_miio" };
  const fan = { id: "fan.a", state: "on", ...own };
  const reading = (id: string, deviceClass: string, name: string, state = "20") => ({
    id,
    state,
    name,
    attributes: { device_class: deviceClass },
    ...own,
  });
  const filter: FixtureEntity = {
    id: "sensor.filter",
    key: "filter_life_remaining",
    state: "42",
    name: "Filter",
    category: "diagnostic",
    attributes: { unit_of_measurement: "%" },
    ...own,
  };
  const temperature = reading("sensor.temperature", "temperature", "Temperature");
  const humidity = reading("sensor.humidity", "humidity", "Humidity", "unavailable");
  const buzzer = { id: "switch.buzzer", key: "buzzer", ...own };
  const purifier = (...entities: FixtureEntity[]): HomeAssistant =>
    fixtureHass({ living: "Living room" }, [fan, ...entities]);
  const rows = (popup: Element): unknown =>
    findAll<EmbeddedCard>(popup, "fh-embedded-card")
      .map((card) => card.config as LovelaceCardConfig)
      .find((config) => config.type === "entities")?.entities;
  const levels = async (popup: Element): Promise<string[]> => {
    const upkeep = find<UpkeepControls>(popup, "fh-upkeep-controls");
    await upkeep.updateComplete;
    return findAll(upkeep, ".caption").map(textOf);
  };

  it("shows upkeep and the readings that matter", async () => {
    const popup = await open(purifier(buzzer, filter, temperature), { entityId: "fan.a" });
    expect(headings(popup)).toEqual(["Upkeep", "More from this device", "History"]);
    expect(await levels(popup)).toEqual(["Filter42"]);
    expect(rows(popup)).toEqual([{ entity: "sensor.temperature", name: "Temperature" }]);
  });

  it("has one line for a filter that also tells its time", async () => {
    const time = (key: string, unit: string): FixtureEntity => ({
      ...filter,
      id: `sensor.${key}`,
      key,
      attributes: { unit_of_measurement: unit },
    });
    const times = [time("filter_hours_used", "h"), time("filter_left_time", "d")];
    const popup = await open(purifier(...times, filter), { entityId: "fan.a" });
    expect(await levels(popup)).toEqual(["Filter42"]);
  });

  it("shows what it has when no filter is known", async () => {
    const popup = await open(purifier(buzzer, temperature, humidity), { entityId: "fan.a" });
    expect(headings(popup)).toEqual(["More from this device", "History"]);
    expect(rows(popup)).toEqual(["sensor.temperature", "sensor.humidity", "switch.buzzer"]);
  });

  it("keeps the other entities when no reading is known", async () => {
    const odd = { id: "sensor.odd", key: "something", ...own };
    const popup = await open(purifier(buzzer, filter, odd), { entityId: "fan.a" });
    expect(headings(popup)).toEqual(["Upkeep", "More from this device", "History"]);
    expect((rows(popup) as { entity: string }[]).map(({ entity }) => entity)).toEqual([
      "switch.buzzer",
      "sensor.odd",
    ]);
  });

  it("keeps its rows when a reading without a key drops out or comes back", async () => {
    const popup = await open(purifier(filter, temperature, humidity), { entityId: "fan.a" });
    const before = rows(popup);
    expect(before).toEqual([{ entity: "sensor.temperature", name: "Temperature" }]);
    for (const [id, state] of [
      ["sensor.temperature", "unavailable"],
      ["sensor.humidity", "45"],
      ["sensor.temperature", "21"],
    ] as const) {
      popup.hass = withState(popup.hass!, id, state);
      await popup.updateComplete;
      expect(rows(popup)).toEqual(before);
    }
  });

  it.each(["unavailable", "unknown"])(
    "keeps a line for a filter that is %s when the popup opens",
    async (state) => {
      const popup = await open(purifier({ ...filter, state }, temperature), { entityId: "fan.a" });
      expect(await levels(popup)).toEqual(["Filter–"]);
      popup.hass = withState(popup.hass!, "sensor.filter", "42");
      await popup.updateComplete;
      expect(await levels(popup)).toEqual(["Filter42"]);
    },
  );
});

describe("the upkeep in the popup of any device with parts", () => {
  const upkeepOf = async (popup: Element): Promise<string[]> => {
    const upkeep = find<UpkeepControls>(popup, "fh-upkeep-controls");
    await upkeep.updateComplete;
    return findAll(upkeep, ".part").map(
      (part) =>
        [...part.querySelectorAll(".caption > *")].map(textOf).join(" ") +
        (part.classList.contains("due") ? " !" : ""),
    );
  };
  const listed = (popup: Element): string =>
    JSON.stringify(findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config));
  const part = (key: string, device: string, state: string, rest = {}): FixtureEntity =>
    level(key, device, "living", { name: key, state, ...rest });

  it("lists all inks of a printer, whichever one was opened", async () => {
    let hass = largeHome();
    for (const ink of ["black", "cyan"]) hass = withState(hass, `sensor.printer_${ink}`, "3");
    const popup = await open(hass, { entityId: "sensor.printer_black" });
    expect(headings(popup)[0]).toBe("Upkeep");
    expect(await upkeepOf(popup)).toHaveLength(2);
    expect((await upkeepOf(popup)).every((text) => text.endsWith("!"))).toBe(true);
  });

  it("does not repeat them under what else the device offers", async () => {
    // Many printers do not mark their inks as diagnostic.
    const ink = (name: string, state: string): FixtureEntity =>
      part("marker", "printer", state, { id: `sensor.${name}`, category: undefined, name });
    const status = { id: "sensor.status", device: "printer", area: "living" };
    const hass = fixtureHass({}, [ink("black", "3"), ink("cyan", "60"), status]);
    const popup = await open(hass, { entityId: "sensor.black" });
    expect(await upkeepOf(popup)).toEqual(["black 3 !", "cyan 60"]);
    expect(listed(popup)).toContain("sensor.status");
    expect(listed(popup)).not.toContain("sensor.cyan");
  });

  it.each(["vacuum", "lawn_mower"])(
    "lists good parts of a %s as well as due ones",
    async (kind) => {
      const hass = fixtureHass({}, [
        { id: `${kind}.robot`, device: "robot", area: "living" },
        part("filter_left", "robot", "60"),
        part("main_brush_left", "robot", "4"),
        part("main_brush_time_left", "robot", "0", { attributes: { unit_of_measurement: "h" } }),
        part("blade_left", "robot", "80"),
      ]);
      const popup = await open(hass, { entityId: `${kind}.robot` });
      expect(await upkeepOf(popup)).toEqual([
        "main_brush_left 4 !",
        "filter_left 60",
        "blade_left 80",
      ]);
    },
  );

  it("lists those of a machine below its controls", async () => {
    const parts = [part("filter_left", "washer", "5"), part("brush_left", "washer", "60")];
    const popup = await open(bathroom(...washer(RUNNING), ...parts), { entityId: WASHER });
    expect(headings(popup)[0]).toBe("Upkeep");
    expect(await upkeepOf(popup)).toEqual(["filter_left 5 % !", "brush_left 60 %"]);
  });

  const printer = (black: string, cyan: string): HomeAssistant =>
    withState(withState(largeHome(), "sensor.printer_black", black), "sensor.printer_cyan", cyan);
  const PRINTER = { entityId: "sensor.printer_black" };
  const onlyHistory: PopupsConfig = { domains: { sensor: { sections: ["history"] } } };

  it("is shown although saved sections lack it, but only while a part is due", async () => {
    const fine = await open(printer("50", "60"), PRINTER, onlyHistory);
    expect(findAll(fine, "fh-upkeep-controls")).toHaveLength(0);
    // Nothing may appear above what the user is looking at.
    fine.hass = printer("50", "3");
    await fine.updateComplete;
    expect(findAll(fine, "fh-upkeep-controls")).toHaveLength(0);
    fine.remove();

    const due = await open(printer("50", "3"), PRINTER, onlyHistory);
    expect(headings(due)[0]).toBe("Upkeep");
    due.hass = printer("50", "100");
    await due.updateComplete;
    expect(headings(due)[0]).toBe("Upkeep");
  });

  it("comes after the controls where saved sections lack it", async () => {
    const popups: PopupsConfig = { domains: { sensor: { sections: ["controls", "history"] } } };
    const worn = part("filter_left", "washer", "5");
    const popup = await open(bathroom(...washer(RUNNING), worn), { entityId: WASHER }, popups);
    const sections = findAll(popup, ".body > section");
    expect(sections[0]!.querySelector("fh-appliance-controls")).not.toBeNull();
    expect(sections[1]!.querySelector("fh-upkeep-controls")).not.toBeNull();
  });

  describe("with a part of the station that is due", () => {
    const VACUUM = { entityId: "vacuum.robot" };
    const popups: PopupsConfig = { domains: { vacuum: { sections: ["controls", "history"] } } };
    const strainer = "sensor.dock_strainer_time_left";
    const robot = (state: string): HomeAssistant => {
      const hass = fixtureHass({ living: "Living" }, [
        { id: "vacuum.robot", device: "robot", area: "living" },
        part("filter_left", "robot", "60"),
        part("strainer_time_left", "dock", state, { attributes: { unit_of_measurement: "h" } }),
      ]);
      hass.devices.robot!.identifiers = [["roborock", "abc"]];
      hass.devices.dock!.identifiers = [["roborock", "abc_dock"]];
      return hass;
    };

    it("is shown although saved sections lack it", async () => {
      const popup = await open(robot("0"), VACUUM, popups);
      expect(await upkeepOf(popup)).toContain("strainer_time_left 0 !");
      popup.remove();
      const fine = await open(robot("9"), VACUUM, popups);
      expect(findAll(fine, "fh-upkeep-controls")).toHaveLength(0);
    });

    it("stays hidden where the user left that part out", async () => {
      openPopup(robot("0"), { type: "x", popups, topics: { leave_out: [strainer] } }, VACUUM);
      const popup = document.querySelector<FullHousePopup>("fh-popup")!;
      await popup.updateComplete;
      expect(findAll(popup, "fh-upkeep-controls")).toHaveLength(0);
    });
  });

  it("stays hidden where the user left the part out", async () => {
    openPopup(
      printer("50", "3"),
      { type: "x", popups: onlyHistory, topics: { leave_out: ["sensor.printer_cyan"] } },
      PRINTER,
    );
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    expect(findAll(popup, "fh-upkeep-controls")).toHaveLength(0);
  });

  it.each([
    ["shown", undefined, "+ Upkeep"],
    ["hidden, so that it can be brought back", onlyHistory, "- Upkeep"],
  ])("is offered in the editor as %s", async (_how, popups, row) => {
    const hass = { ...printer("50", "3"), user: { is_admin: true } };
    const popup = await open(hass, PRINTER, popups);
    find(popup, "button.edit").click();
    await popup.updateComplete;
    const editor = find<PopupEditor>(popup, "fh-popup-editor");
    await editor.updateComplete;
    const rows = findAll(editor, "li").map(
      (item) => `${item.classList.contains("hidden") ? "-" : "+"} ${textOf(item)}`,
    );
    expect(rows).toContain(row);
  });

  it("has no heading for a vacuum that tells nothing, and keeps it when it falls silent", async () => {
    const robot = (state: string): HomeAssistant =>
      fixtureHass({}, [
        { id: "vacuum.robot", device: "robot" },
        part("filter_left", "robot", state),
        part("main_brush_left", "robot", state),
      ]);
    const silent = await open(robot("unavailable"), { entityId: "vacuum.robot" });
    expect(headings(silent)).not.toContain("Upkeep");
    silent.remove();
    const popup = await open(robot("50"), { entityId: "vacuum.robot" });
    popup.hass = robot("unavailable");
    await popup.updateComplete;
    expect(headings(popup)).toContain("Upkeep");
    expect(await upkeepOf(popup)).toEqual(["main_brush_left –", "filter_left –"]);
  });

  it("does not list a second sensor of a part under what else the device offers", async () => {
    const hass = fixtureHass({}, [
      { id: "lawn_mower.robot", device: "robot" },
      part("blade_left", "robot", "50", { category: undefined }),
      part("blade_used", "robot", "9", {
        category: undefined,
        attributes: { unit_of_measurement: "h" },
      }),
    ]);
    const popup = await open(hass, { entityId: "lawn_mower.robot" });
    expect(await upkeepOf(popup)).toEqual(["blade_left 50"]);
    expect(listed(popup)).not.toContain("blade_used");
  });

  describe("of a device that has nothing but parts", () => {
    const ink = (name: string, state: string): FixtureEntity =>
      part("marker", "printer", state, { id: `sensor.${name}`, name, deviceName: "Printer" });
    const status = (id = "status"): FixtureEntity => ({
      id: `sensor.${id}`,
      device: "printer",
      deviceName: "Printer",
      area: "living",
      state: "idle",
      attributes: { device_class: "enum", options: ["idle", "printing"] },
    });
    const header = async (...entities: FixtureEntity[]): Promise<string[]> => {
      const hass = fixtureHass({ living: "Living room" }, [
        { id: "light.a", area: "living" },
        ink("black", "3"),
        ink("cyan", "60"),
        ...entities,
      ]);
      const popup = await open(hass, { entityId: "sensor.black" });
      const texts = [textOf(find(popup, "h2")), textOf(find(popup, "header .label"))];
      expect(find(popup, ".circle").classList.contains("active")).toBe(false);
      expect(headings(popup)).toContain("History · black");
      popup.remove();
      return texts;
    };

    it("has its name, and its state if it has one", async () => {
      expect(await header(status())).toEqual(["Printer", "Living room · idle"]);
      expect(await header()).toEqual(["Printer", "Living room"]);
      // Nothing says which of two is the state.
      expect(await header(status(), status("tray"))).toEqual(["Printer", "Living room"]);
    });
  });
});

describe("the popup of a machine", () => {
  const rows = (popup: Element): unknown =>
    findAll<EmbeddedCard>(popup, "fh-embedded-card")
      .map((card) => card.config as LovelaceCardConfig)
      .find((config) => config.type === "entities")?.entities;
  const door = {
    id: "binary_sensor.door",
    device: "washer",
    deviceName: "Washing machine",
    area: "bath",
  };
  const isActive = (popup: Element): boolean => find(popup, ".circle").classList.contains("active");

  it("has the name and icon of its card, controls, and only what they do not show", async () => {
    const hass = bathroom(...washer({ ...RUNNING, pause: "unknown" }), door);
    const popup = await open(hass, { entityId: WASHER });
    expect(textOf(find(popup, "h2"))).toBe("Washing machine");
    expect(textOf(find(popup, "header .label"))).toBe("Bathroom · Running");
    expect(find<HTMLElement & { icon: string }>(popup, ".circle ha-icon").icon).toBe(
      "mdi:progress-clock",
    );
    expect(findAll(popup, "fh-appliance-controls")).toHaveLength(1);
    expect(rows(popup)).toEqual(["binary_sensor.door"]);
  });

  it("keeps one line below the title, so that a longer state moves nothing", async () => {
    const popup = await open(bathroom(...washer(RUNNING)), { entityId: WASHER });
    expect(find(popup, ".titles").classList.contains("steady")).toBe(true);
  });

  it("lists its entities where the user hid the controls", async () => {
    const popups: PopupsConfig = { entities: { [WASHER]: { sections: ["device"] } } };
    const popup = await open(bathroom(...washer(RUNNING)), { entityId: WASHER }, popups);
    expect(rows(popup)).toContain("sensor.washer_time_remaining");
  });

  it("marks it as active like its card does", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    const hass = bathroom(...washer(RUNNING));
    const popup = await open(hass, { entityId: WASHER });
    expect(isActive(popup)).toBe(true);
    popup.hass = withState(hass, WASHER, "interrupted");
    await popup.updateComplete;
    expect(find(popup, "dialog").style.getPropertyValue("--fh-fill")).toBe("#be4a32");
    popup.hass = withState(hass, WASHER, "idle");
    await popup.updateComplete;
    expect(isActive(popup)).toBe(false);
    vi.useRealTimers();
  });

  it("is that of a sensor when the user left the machine out", async () => {
    openPopup(
      bathroom(...washer(RUNNING)),
      { type: "x", topics: { leave_out: [WASHER] } },
      { entityId: WASHER },
    );
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    await popup.updateComplete;
    expect(findAll(popup, "fh-appliance-controls")).toHaveLength(0);
    expect(textOf(find(popup, "h2"))).toBe("Washer state");
  });

  it("offers its controls in the editor", async () => {
    const hass = { ...bathroom(...washer(RUNNING)), user: { is_admin: true } };
    const popup = await open(hass, { entityId: WASHER });
    find(popup, "button.edit").click();
    await popup.updateComplete;
    const editor = find<PopupEditor>(popup, "fh-popup-editor");
    await editor.updateComplete;
    expect(textOf(find(editor, "li"))).toContain("Controls");
  });
});

describe("the popup of the socket of a machine", () => {
  it("has a button that asks, and no switch in its header", async () => {
    const popup = await open(withSocket(), { entityId: "switch.plug" });
    expect(findAll(popup, "header fh-switch")).toHaveLength(0);
    expect(findAll(popup, "fh-socket-controls")).toHaveLength(1);
  });

  it("has its button first where the user saved sections without controls", async () => {
    const popups: PopupsConfig = { domains: { switch: { sections: ["history"] } } };
    const popup = await open(withSocket(), { entityId: "switch.plug" }, popups);
    const sections = findAll(popup, ".body > section");
    expect(sections).toHaveLength(2);
    expect(sections[0]!.querySelector("fh-socket-controls")).not.toBeNull();
  });

  it("keeps the place the user gave its button", async () => {
    const popups: PopupsConfig = { domains: { switch: { sections: ["history", "controls"] } } };
    const popup = await open(withSocket(), { entityId: "switch.plug" }, popups);
    const sections = findAll(popup, ".body > section");
    expect(sections).toHaveLength(2);
    expect(sections[1]!.querySelector("fh-socket-controls")).not.toBeNull();
  });

  it("does not offer to hide its button in the editor", async () => {
    const popups: PopupsConfig = { domains: { switch: { sections: ["history"] } } };
    const hass = { ...withSocket(), user: { is_admin: true } };
    const popup = await open(hass, { entityId: "switch.plug" }, popups);
    find(popup, "button.edit").click();
    await popup.updateComplete;
    const editor = find<PopupEditor>(popup, "fh-popup-editor");
    await editor.updateComplete;
    const first = find(editor, "li");
    expect(textOf(first)).toContain("Controls");
    expect(first.classList.contains("hidden")).toBe(false);
    expect(findAll(editor, 'button[aria-label="Hide: Controls"]')).toHaveLength(0);
    expect(findAll(editor, 'button[aria-label="Hide: History"]')).toHaveLength(1);
    expect(find<HTMLButtonElement>(editor, "button.reset").disabled).toBe(true);
  });

  it("is that of any switch without a machine nearby", async () => {
    const alone = fixtureHass({}, [{ id: "switch.plug", state: "on" }]);
    const popup = await open(alone, { entityId: "switch.plug" });
    expect(findAll(popup, "header fh-switch")).toHaveLength(1);
    expect(findAll(popup, "fh-socket-controls")).toHaveLength(0);
  });

  it("is also that of a switch on the machine itself, which is a card among its rows", async () => {
    const hass = bathroom(...washer(RUNNING), ...socket("washer", "bath"));
    const own = await open(hass, { entityId: "switch.washer" });
    expect(findAll(own, "header fh-switch")).toHaveLength(0);
    expect(findAll(own, "fh-socket-controls")).toHaveLength(1);
    const popup = await open(hass, { entityId: WASHER });
    const [card, ...others] = findAll<EntityCard>(popup, "fh-entity-card");
    expect([card!.config!.entity, others.length]).toEqual(["switch.washer", 0]);
    expect(findAll(card!, "fh-switch")).toHaveLength(0);
    const lists = findAll<EmbeddedCard>(popup, "fh-embedded-card").map((item) => item.config!);
    expect(JSON.stringify(lists)).not.toContain("switch.");
  });

  it("is also behind the row of a plug with a night light", async () => {
    const night: FixtureEntity = { id: "light.plug", device: "plug", area: "bath", state: "on" };
    const popup = await open(withSocket("on", night), { entityId: "light.plug" });
    const [card, ...others] = findAll<EntityCard>(popup, "fh-entity-card");
    expect([card!.config!.entity, others.length]).toEqual(["switch.plug", 0]);
    await card!.updateComplete;
    expect(findAll(card!, "fh-switch")).toHaveLength(0);
    const lists = findAll<EmbeddedCard>(popup, "fh-embedded-card").map((item) => item.config!);
    expect(JSON.stringify(lists)).not.toContain("switch.");
  });

  it("is never bypassed by a row of the same device", async () => {
    const second = { id: "switch.plug_2", state: "on", device: "plug", area: "bath" };
    const popup = await open(withSocket("on", second), { entityId: "sensor.plug_power" });
    const cards = findAll<EntityCard>(popup, "fh-entity-card").map((card) => card.config!.entity);
    expect(cards).toEqual(["switch.plug", "switch.plug_2"]);
    const lists = findAll<EmbeddedCard>(popup, "fh-embedded-card").map((card) => card.config!);
    expect(JSON.stringify(lists)).not.toContain("switch.");
  });
});

describe("the moment area", () => {
  const SPORTS = "calendar.sports";
  const area = (connection?: FakeConnection): HomeAssistant => ({
    ...topicHass(
      [
        single("light", "lamp", "living", { state: "on", attributes: { friendly_name: "Lamp" } }),
        single("switch", "coffee", "living", { attributes: { friendly_name: "Coffee" } }),
        calendar("sports"),
      ],
      { living: "Living room" },
    ),
    connection,
  });
  const target = (moment: MomentContent): PopupTarget => ({
    title: "Morning",
    icon: "mdi:weather-sunset-up",
    moment,
  });
  const content = async (popup: FullHousePopup): Promise<MomentContentView> => {
    await popup.updateComplete;
    const element = find<MomentContentView>(popup, "fh-moment-content");
    await element.updateComplete;
    return element;
  };
  const tiles = async (popup: FullHousePopup): Promise<string[]> =>
    findAll(await content(popup), ".tile").map(textOf);
  const say = (connection: FakeConnection, title: string, start: Date): void =>
    connection.last(SPORTS).push([
      {
        summary: title,
        start: start.toISOString(),
        end: new Date(start.getTime() + 3_600_000).toISOString(),
      },
    ]);

  afterEach(() => {
    vi.useRealTimers();
    window.history.replaceState(null, "", "/");
  });

  it("shows its title and all of its tiles, live", async () => {
    const hass = area();
    const popup = await open(hass, target({ tiles: ["light.lamp", "switch.coffee"] }));
    expect(textOf(find(popup, "h2"))).toBe("Morning");
    expect(await tiles(popup)).toEqual(["Lamp Open", "Coffee Closed"]);
    updatePopup(withState(hass, "light.lamp", "off"));
    expect(await tiles(popup)).toEqual(["Lamp Closed", "Coffee Closed"]);
  });

  it("shows all of its cards and keeps them while the home changes", async () => {
    const made: string[] = [];
    window.loadCardHelpers = async () => ({
      createCardElement: ({ type }) => {
        made.push(type);
        return document.createElement("div") as unknown as LovelaceCard;
      },
    });
    const hass = area();
    const popup = await open(hass, target({ cards: [{ type: "gauge" }, { type: "button" }] }));
    await (
      await content(popup)
    ).ready;
    updatePopup(withState(hass, "light.lamp", "off"));
    await (
      await content(popup)
    ).ready;
    expect(made).toEqual(["gauge", "button"]);
    expect(findAll(await content(popup), "fh-embedded-card")).toHaveLength(2);
  });

  it("opens a device one level deeper, and back returns", async () => {
    const popup = await open(area(), target({ tiles: ["switch.coffee"] }));
    find(await content(popup), "button.tile").click();
    await popup.updateComplete;
    expect(popup.stack.at(-1)).toEqual({ entityId: "switch.coffee" });
    button(popup, "Back").click();
    expect(await tiles(popup)).toEqual(["Coffee Closed"]);
    expect(textOf(find(popup, "h2"))).toBe("Morning");
  });

  it("closes when a tile leads to a page", async () => {
    window.history.replaceState(null, "", "/lovelace/home");
    const popup = await open(area(), target({ tiles: ["events"] }));
    find(await content(popup), "button.tile").click();
    expect(window.location.pathname).toBe("/lovelace/topic-today");
    await vi.waitFor(() => expect(popup.isConnected).toBe(false));
  });

  it("asks the calendars only while it shows the next event, and ends that with it", async () => {
    const connection = new FakeConnection();
    const popup = await open(area(connection), target({ tiles: ["events"] }));
    expect(connection.of(SPORTS)).toHaveLength(1);
    const [subscription] = connection.of(SPORTS);
    subscription!.confirm();
    say(connection, "Final", new Date(Date.now() + 86_400_000));
    expect((await tiles(popup))[0]).toMatch(/^Final Tomorrow/);
    button(popup, "Close").click();
    await vi.waitFor(() => expect(subscription!.end).toHaveBeenCalled());
  });

  it("asks no calendar for other popups or tiles", async () => {
    const connection = new FakeConnection();
    await open(area(connection), { entityId: "light.lamp" });
    await open(area(connection), target({ tiles: ["light.lamp"] }));
    expect(connection.subscriptions).toHaveLength(0);
  });

  it("refreshes its times every minute", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date", "setInterval", "clearInterval"] });
    const connection = new FakeConnection();
    const popup = await open(area(connection), target({ tiles: ["events"] }));
    say(connection, "Final", new Date(NOW.getTime() + 30_000));
    const before = await tiles(popup);
    vi.advanceTimersByTime(60_000);
    const after = await tiles(popup);
    expect(after).not.toEqual(before);
    expect(after).toEqual(["Final Now"]);
  });
});

describe("all that a device offers, in its popup", () => {
  const offered = async (entities: FixtureEntity[], entityId: string): Promise<FullHousePopup> => {
    const hass = fixtureHass(
      { living: "Living room" },
      entities.map((entity) => ({ area: "living", device: "thing", ...entity })),
    );
    return open(hass, { entityId });
  };
  const ownCards = (popup: FullHousePopup): string[] =>
    findAll<EntityCard>(popup, "fh-entity-card").map(
      (card) => (card as unknown as { config: { entity: string } }).config.entity,
    );

  it("opens what lets water flow or wakes everybody with our card, never with one tap", async () => {
    const popup = await offered(
      [
        { id: "sensor.water", state: "3" },
        { id: "valve.main" },
        { id: "siren.alarm" },
        { id: "cover.gate", attributes: { device_class: "gate" } },
        { id: "cover.blind", attributes: { device_class: "blind" } },
      ],
      "sensor.water",
    );
    expect(ownCards(popup).sort()).toEqual(["cover.gate", "siren.alarm", "valve.main"]);
  });

  it("asks before a switch starts an engine, and only ends it with one tap", async () => {
    const engine = (state: string): FixtureEntity[] => [
      { id: "sensor.mileage", state: "3" },
      { id: "switch.engine", key: "engine", state },
      { id: "switch.pump", key: "pump", state: "off" },
    ];
    for (const state of ["off", "on"])
      expect(ownCards(await offered(engine(state), "sensor.mileage"))).toEqual(["switch.engine"]);

    const shown = await offered(engine("off"), "switch.engine");
    expect(findAll(shown, "header fh-switch")).toHaveLength(0);
    const controls = find<DeviceControls>(shown, "fh-switch-on-controls");
    const calls: unknown[] = [];
    controls.hass = {
      ...controls.hass!,
      callService: (...call: unknown[]) => Promise.resolve(void calls.push(call)),
    } as HomeAssistant;
    await controls.updateComplete;
    find<HTMLElement>(controls, "button").click();
    await controls.updateComplete;
    expect(calls).toEqual([]);
    find<HTMLElement>(controls, "button").click();
    expect(calls).toEqual([["switch", "turn_on", { entity_id: "switch.engine" }]]);

    const running = await offered(engine("on"), "switch.engine");
    expect(findAll(running, "fh-switch").length).toBeGreaterThan(0);
    const button = find<HTMLButtonElement>(
      find<DeviceControls>(running, "fh-switch-on-controls"),
      "button",
    );
    expect(button.disabled).toBe(true);
  });

  it("closes a valve that is a switch at once, also while nobody knows whether it is open", async () => {
    const offers = async (state: string, attributes: Record<string, unknown> = {}) => {
      const shown = await offered([{ id: "switch.valve", state, attributes }], "switch.valve");
      const controls = find<DeviceControls>(shown, "fh-switch-on-controls");
      return findAll<HTMLElement>(controls, "button").map((button) => button.dataset.key);
    };
    expect(await offers("off")).toHaveLength(1);
    expect(await offers("unknown")).toHaveLength(2);
    expect(await offers("off", { assumed_state: true })).toHaveLength(2);

    const shown = await offered([{ id: "switch.valve", state: "unknown" }], "switch.valve");
    const controls = find<DeviceControls>(shown, "fh-switch-on-controls");
    const calls: unknown[] = [];
    controls.hass = {
      ...controls.hass!,
      callService: (...call: unknown[]) => Promise.resolve(void calls.push(call)),
    } as HomeAssistant;
    await controls.updateComplete;
    findAll<HTMLElement>(controls, "button")[1]!.click();
    expect(calls).toEqual([["switch", "turn_off", { entity_id: "switch.valve" }]]);
  });

  it("says what a remote control did, also where it only shows", async () => {
    const hass = fixtureHass({ living: "Living room" }, [
      {
        id: "event.knob",
        state: "2027-01-01T10:00:00+00:00",
        area: "living",
        attributes: { event_type: "press", event_types: ["press"], device_class: "button" },
      },
    ]);
    const popup = await open(hass, { entityId: "event.knob", isReadOnly: true });
    expect(findAll(popup, "fh-event-controls")).toHaveLength(1);
  });
});

describe("the popup of a vehicle", () => {
  const of = (id: string, key: string, rest: Partial<FixtureEntity> = {}): FixtureEntity => ({
    id,
    key,
    device: "car",
    ...rest,
  });
  const car = fixtureHass({}, [
    of("sensor.car_charge", "battery_level", { attributes: { device_class: "battery" } }),
    of("sensor.car_odometer", "odometer", { attributes: { device_class: "distance" } }),
    of("climate.car", "cabin", { state: "off" }),
    of("cover.car_boot", "trunk", { state: "closed" }),
    of("lock.car", "doors", { state: "locked" }),
    of("switch.car_charging", "charging", { state: "off" }),
    ...["left", "right", "rear", "wheel", "mirror", "screen", "horn", "lamp", "fan", "pump"].map(
      (key) => of(`switch.car_${key}`, `seat_${key}`, { state: "off" }),
    ),
    of("device_tracker.car", "location", { state: "not_home" }),
    of("sensor.car_address", "address", { state: "Somewhere 1" }),
  ]);

  it("leads to its controls, asks before it opens, and never says where it is", async () => {
    const popup = await open(car, { entityId: "sensor.car_charge" });
    const own = findAll<EntityCard>(popup, "fh-entity-card").map(
      (card) => (card as unknown as { config: { entity: string } }).config.entity,
    );
    expect(own.sort()).toEqual(["climate.car", "cover.car_boot", "lock.car", "switch.car_horn"]);
    const rows = findAll<EmbeddedCard>(popup, "fh-embedded-card").flatMap(
      ({ config }) => (config?.entities as string[] | undefined) ?? [],
    );
    expect(rows).toContain("switch.car_charging");
    const all = JSON.stringify([...rows, ...own, everythingIn(popup.shadowRoot!)]);
    expect(all).not.toMatch(/device_tracker|address|Somewhere/);
  });
});

describe("the popup of a vehicle whose tracker is assigned to a person", () => {
  const of = (id: string, key: string, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    ...{ id, key, device: "car", ...more },
  });
  const hass = fixtureHass({}, [
    of("sensor.car_energy", "energy", {
      state: "12",
      attributes: { device_class: "energy", unit_of_measurement: "kWh" },
    }),
    of("sensor.car_odometer", "odometer", { attributes: { device_class: "distance" } }),
    of("sensor.car_address", "address", { state: "Somewhere 1" }),
    of("device_tracker.car", "location", { state: "Work", attributes: { source_type: "gps" } }),
    { id: "person.ada", state: "Work", attributes: { device_trackers: ["device_tracker.car"] } },
  ]);

  it("names no place, whichever way it is opened", async () => {
    for (const target of [
      { title: "Car", icon: "mdi:car", readings: ["sensor.car_energy"] },
      { entityId: "sensor.car_energy" },
      { entityId: "sensor.car_address" },
      { entityId: "device_tracker.car" },
    ]) {
      const popup = await open(hass, target);
      const rows = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config);
      expect(JSON.stringify(rows)).not.toMatch(/car_address|device_tracker/);
      expect(everythingIn(popup.shadowRoot!)).not.toMatch(/Somewhere|Work/);
    }
  });
});

describe("the popup of what measures a body, opened from its battery", () => {
  const battery: FixtureEntity = {
    id: "sensor.thing_battery",
    device: "thing",
    state: "9",
    attributes: { device_class: "battery", unit_of_measurement: "%" },
  };
  const of = (id: string, unit: string, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    ...{ id, device: "thing", state: "74.2", ...more },
    attributes: { unit_of_measurement: unit, ...more.attributes },
  });
  const weight = of("sensor.thing_weight", "kg", { attributes: { device_class: "weight" } });
  const told = async (...entities: FixtureEntity[]): Promise<string> => {
    const hass = fixtureHass({}, [battery, ...entities]);
    const all: unknown[] = [];
    for (const target of [
      { entityId: battery.id },
      { title: "Thing", icon: "mdi:scale", readings: [battery.id] },
    ]) {
      const popup = await open(hass, target);
      const rows = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config);
      all.push(rows, everythingIn(popup.shadowRoot!));
    }
    const text = JSON.stringify(all);
    expect(text).toContain("Thing");
    return text;
  };

  it("keeps the weight to itself also on a scale that can restart", async () => {
    const restart: FixtureEntity = {
      ...{ id: "button.thing_restart", device: "thing", category: "config" },
      attributes: { device_class: "restart" },
    };
    expect(await told(weight, restart)).not.toMatch(/thing_weight|74\.2/);
  });

  it("keeps the weight of somebody to itself", async () => {
    expect(await told(weight, of("sensor.thing_impedance", "Ω", { state: "500" }))).not.toMatch(
      /thing_weight|74\.2/,
    );
  });

  it.each<[string, FixtureEntity]>([
    ["a kitchen scale", { id: "button.thing_tare", key: "tare", device: "thing" }],
    ["a toilet for a cat", { id: "button.thing_clean", key: "clean", device: "thing" }],
  ])("tells the weight on %s", async (_, other) => {
    expect(await told(weight, other)).toContain("74.2");
  });

  it.each<[string, FixtureEntity]>([
    ["without a key", of("sensor.thing_systolic", "mmHg")],
    [
      "by its class",
      of("sensor.thing_diastolic", "mmHg", { attributes: { device_class: "pressure" } }),
    ],
    ["by its key alone", of("sensor.thing_a", "kPa", { key: "systolic" })],
  ])("keeps a blood pressure to itself %s", async (_, entity) => {
    const text = await told(entity);
    expect(text).not.toContain("74.2");
    expect(text).not.toContain(entity.id);
  });

  it("tells the pressure of the air", async () => {
    const air = of("sensor.thing_pressure", "mmHg", {
      attributes: { device_class: "atmospheric_pressure" },
    });
    expect(await told(air)).toContain("74.2");
  });
});

describe("the popup of a phone that counts no steps", () => {
  const of = (id: string, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    id,
    device: "handset",
    platform: "mobile_app",
    ...more,
  });
  const entities = [
    of("sensor.handset_battery", { state: "15", attributes: { device_class: "battery" } }),
    of("sensor.handset_detected_activity", { key: "detected_activity", state: "walking" }),
    of("sensor.handset_geocoded_location", { key: "geocoded_location", state: "Somewhere 1" }),
    of("switch.handset_focus", { state: "off" }),
    of("device_tracker.handset", { state: "home", attributes: { source_type: "gps" } }),
    {
      id: "person.ada",
      state: "home",
      attributes: { user_id: "user-ada", device_trackers: ["device_tracker.handset"] },
    },
  ];
  const offeredTo = async (id: string, isAdmin: boolean, entityId: string): Promise<string> => {
    const hass = { ...fixtureHass({}, entities), user: { id, is_admin: isAdmin } };
    const popup = await open(hass as HomeAssistant, { entityId });
    return JSON.stringify([
      findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config),
      everythingIn(popup.shadowRoot!),
    ]);
  };

  it.each(["sensor.handset_battery", "switch.handset_focus"])(
    "tells only its owner what they do and where, opened from %s",
    async (entityId) => {
      expect(await offeredTo("user-ada", false, entityId)).toContain("detected_activity");
      for (const isAdmin of [false, true]) {
        const all = await offeredTo("user-ben", isAdmin, entityId);
        expect(all).not.toMatch(/detected_activity|geocoded|Somewhere|walking/);
        expect(all).toContain("handset");
      }
    },
  );
});

describe("the popup of a value that is kept to somebody", () => {
  it("says nothing of it, even if something led there", async () => {
    const hass = fixtureHass({}, [
      {
        id: "sensor.radar_heart",
        key: "heart_rate",
        device: "radar",
        deviceName: "Radar",
        state: "sixty-one",
      },
      { id: "binary_sensor.radar", key: "occupancy", device: "radar", deviceName: "Radar" },
    ]);
    const popup = await open(hass, { entityId: "sensor.radar_heart" });
    expect(findAll(popup, "fh-embedded-card, .foot, .controls")).toHaveLength(0);
    expect(everythingIn(popup.shadowRoot!)).not.toContain("sixty-one");
  });
});

describe("the popup of a value of a tag that somebody carries", () => {
  const said = async (deviceClass: string): Promise<string> => {
    const of = (id: string, attributes: Record<string, unknown>, state: string): FixtureEntity => ({
      ...{ id, device: "tag", deviceName: "Tag", attributes, state },
    });
    const hass = fixtureHass({}, [
      of("sensor.tag_value", { device_class: deviceClass, friendly_name: "Measured" }, "5"),
      of("device_tracker.tag", { source_type: "gps" }, "home"),
    ]);
    const popup = await open(hass, { entityId: "sensor.tag_value" });
    return everythingIn(popup.shadowRoot!);
  };

  it("says what it measures, and nothing of who carries it", async () => {
    for (const harmless of ["temperature", "data_size"])
      expect(await said(harmless)).toContain("Measured");
    for (const kept of ["distance", "duration", "speed", "weight", "enum"])
      expect(await said(kept)).not.toContain("Measured");
  });
});

describe("the popup of a washing machine whose program is a list", () => {
  it("has no row that would stop it with one tap", async () => {
    const of = (id: string, more: Partial<FixtureEntity>): FixtureEntity => ({
      ...{ id, device: "washer", ...more },
    });
    const hass = fixtureHass({}, [
      of("sensor.washer_job_state", { key: "job_state", state: "rinse" }),
      of("select.washer", {
        key: "operating_state",
        state: "run",
        attributes: { options: ["run", "pause", "stop"] },
      }),
      of("select.washer_spin", {
        key: "spin",
        state: "800",
        attributes: { options: ["800", "1200"] },
      }),
    ]);
    const popup = await open(hass, { entityId: "sensor.washer_job_state" });
    const rows = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config);
    expect(JSON.stringify(rows)).toContain("select.washer_spin");
    expect(JSON.stringify(rows)).not.toContain('"select.washer"');
  });
});

describe("the popup of a device that tells about a person", () => {
  const entities = [
    ...phone("phone", "4711"),
    measured("phone", "battery", "80", { unit: "%", kind: "battery", platform: "mobile_app" }),
    ADA,
    BEN,
  ];
  const offered = async (user: string, isAdmin = false): Promise<string> => {
    const hass = homeWith(entities, { user, isAdmin });
    const popup = await open(hass, { entityId: "device_tracker.phone" });
    const cards = findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config);
    return JSON.stringify(cards);
  };

  it("offers the values to that person, and the battery to everybody", async () => {
    expect(await offered("ada")).toContain("sensor.phone_steps");
    for (const isAdmin of [false, true]) {
      const cards = await offered("ben", isAdmin);
      expect(cards).toContain("sensor.phone_battery");
      expect(cards).not.toMatch(/phone_(steps|distance)/);
    }
  });

  it("lists them among what it only tells for that person alone", async () => {
    const ids = ["sensor.phone_battery", "sensor.phone_steps"];
    const told = async (user: string): Promise<string> => {
      const popup = await open(homeWith(entities, { user }), {
        title: "Phone",
        icon: "mdi:cellphone",
        readings: ids,
      });
      const list = find(popup, "fh-reading-list") as HTMLElement & { lines: { entity: string }[] };
      return list.lines.map(({ entity }) => entity).join();
    };
    expect(await told("ada")).toMatch(/phone_steps.*phone_distance/);
    expect(await told("ben")).toBe("sensor.phone_battery");
  });

  it.each(DOUBTS)("offers nothing more to others with %s", async (_, doubts) => {
    const battery = (device: string) =>
      measured(device, "battery", "80", { unit: "%", kind: "battery" });
    const devices = {
      scale: scale(),
      watch: watch().filter(({ device }) => device === "watch"),
      phone: phone(),
    };
    for (const [device, own] of Object.entries(devices))
      for (const owners of [undefined, { [device]: "person.ada" }]) {
        const all = [...own, ...doubts(device), battery(device), ADA, BEN];
        const offeredTo = async (user: string): Promise<string[]> => {
          const hass = homeWith(all, { user });
          openPopup(
            hass,
            { type: "custom:full-house", ...(owners && { topics: { owners } }) },
            { entityId: `sensor.${device}_battery` },
          );
          const popup = document.querySelector<FullHousePopup>("fh-popup")!;
          await popup.updateComplete;
          const cards = findAll<EmbeddedCard>(popup, "fh-embedded-card");
          const text = JSON.stringify(cards.map(({ config }) => config));
          popup.remove();
          return all.map(({ id }) => id).filter((id) => text.includes(`"${id}"`));
        };
        const forEverybody = [`sensor.${device}_battery`, `device_tracker.${device}`];
        const isOther = (id: string): boolean => !forEverybody.includes(id);
        expect((await offeredTo("ben")).filter(isOther)).toEqual([]);
        if (owners) expect((await offeredTo("ada")).filter(isOther)).not.toEqual([]);
      }
  });

  it("shows others nothing more when the steps are hidden", async () => {
    const steps = "sensor.phone_steps";
    const isHiddenInRegistry = entities.map((entity) =>
      entity.id === steps ? { ...entity, hidden: true } : entity,
    );
    const floors = measured("phone", "floors", "4", { unit: "floors", platform: "mobile_app" });
    const ways: [FixtureEntity[], FullHouseConfig["hide"]][] = [
      [isHiddenInRegistry, undefined],
      [entities, [steps]],
      [entities, [{ entity: steps }]],
    ];
    for (const [all, hide] of ways)
      for (const entityId of ["device_tracker.phone", "sensor.phone_battery"])
        for (const user of ["ada", "ben"]) {
          const hass = homeWith([...all, floors], { user });
          openPopup(hass, { type: "custom:full-house", hide }, { entityId });
          const popup = document.querySelector<FullHousePopup>("fh-popup")!;
          await popup.updateComplete;
          const cards = JSON.stringify(
            findAll<EmbeddedCard>(popup, "fh-embedded-card").map(({ config }) => config),
          );
          expect(/phone_(distance|floors)/.test(cards)).toBe(user === "ada");
          expect(cards).not.toContain(steps);
        }
  });

  it("names them only to that person in the list of what the device tells", async () => {
    const readings = ["sensor.phone_battery", "sensor.phone_steps"];
    const told = async (user: string, isAdmin = false): Promise<string> => {
      const hass = homeWith(entities, { user, isAdmin });
      const popup = await open(hass, { title: "Phone", icon: "mdi:cellphone", readings });
      const list = find<FullHousePopup>(popup, "fh-reading-list");
      await list.updateComplete;
      return findAll(list, ".line").map(textOf).join("\n");
    };
    expect(await told("ada")).toContain("4711");
    for (const isAdmin of [false, true]) {
      const lines = await told("ben", isAdmin);
      expect(lines).toContain("80");
      expect(lines).not.toMatch(/4711|steps|distance/i);
    }
  });
});
