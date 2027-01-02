import { afterEach, describe, expect, it } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import type { FullHouseConfig } from "../core/config";
import { dictionaries, t } from "../core/i18n";
import { roomGroups } from "../core/room-groups";
import { forgetDashboards } from "../core/shown-dashboard";
import { litNow } from "../core/topics/lit-now";
import type { HomeAssistant } from "../core/types";
import { openPopup, type PopupTarget } from "../popup/controller";
import type { FullHousePopup } from "../popup/popup";
import { discoveryFor, homeOf } from "./base-card";
import type { DevicesCard } from "./devices-card";
import type { EntityCard } from "./entity-card";
import { roomText, type RoomCard } from "./room-card";

const dashboard: FullHouseConfig = { type: "custom:full-house", light_pairs: LIGHT_PAIRS };
const DIMMABLE = { supported_color_modes: ["brightness"] };
const lamp = (id: string, name: string, percent?: number): FixtureEntity => ({
  id: `light.${id}`,
  state: percent === undefined ? "off" : "on",
  area: "living",
  attributes: {
    ...DIMMABLE,
    friendly_name: name,
    ...(percent !== undefined && { brightness: (percent / 100) * 255 }),
  },
});
const groupOf = (id: string, name: string, inside: string[], percent?: number): FixtureEntity => {
  const group = lamp(id, name, percent);
  const entity_id = inside.map((member) => `light.${member}`);
  return { ...group, attributes: { ...group.attributes, entity_id } };
};

/** Two floor lamps, one of them on, and the group for both beside a ceiling light. */
const ENTITIES = [
  lamp("ceiling", "Ceiling light"),
  lamp("floor_1", "Floor lamp 1", 55),
  lamp("floor_2", "Floor lamp 2"),
  groupOf("floor_lamps", "Floor lamps", ["floor_1", "floor_2"], 55),
];
const GROUP = "light.floor_lamps";
const LISTED = [GROUP, "light.floor_1", "light.floor_2", "light.ceiling"];

const home = (entities = ENTITIES, language = "en"): HomeAssistant =>
  fixtureHass({ living: "Living room" }, entities, language);
const lightsOfPage = (hass: HomeAssistant): string[] =>
  roomGroups(homeOf(hass, dashboard).rooms[0]!)[0]!.entities;
const list = (hass: HomeAssistant, entities = lightsOfPage(hass)): Promise<DevicesCard> =>
  mount<DevicesCard>("fh-devices-card", { hass, config: { type: "", entities, dashboard } });

async function cardsIn(element: Element): Promise<EntityCard[]> {
  const cards = findAll<EntityCard>(element, "fh-entity-card");
  await Promise.all(cards.map((card) => card.updateComplete));
  return cards;
}
const idsIn = async (element: Element): Promise<string[]> =>
  (await cardsIn(element)).map(({ config }) => config!.entity);
const labelsIn = async (element: Element): Promise<string[]> =>
  (await cardsIn(element)).map((card) => textOf(find(card, ".label")));

async function open(hass: HomeAssistant, target: PopupTarget): Promise<FullHousePopup> {
  openPopup(hass, dashboard, target);
  return shownPopup();
}
async function shownPopup(): Promise<FullHousePopup> {
  const popup = document.querySelector<FullHousePopup>("fh-popup")!;
  await popup.updateComplete;
  return popup;
}

afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  forgetDashboards();
});

describe("a group of lights on the page of its room", () => {
  it("says how many lights follow it, each with a card of its own", async () => {
    const element = await list(home());
    expect(await idsIn(element)).toEqual(LISTED);
    expect(await labelsIn(element)).toEqual(["55 % · 2 lights", "55 %", "off", "off"]);
    for (const card of await cardsIn(element))
      expect(findAll(card, "fh-switch, fh-slider")).toHaveLength(2);
  });

  it("keeps its number and its place whatever the states are", async () => {
    const element = await list(home());
    let hass = withState(home(), GROUP, "off");
    for (const id of ["light.floor_1", "light.ceiling"])
      hass = withState(hass, id, id === "light.ceiling" ? "on" : "off");
    element.hass = hass;
    await element.updateComplete;
    expect(await idsIn(element)).toEqual(LISTED);
    expect((await labelsIn(element))[0]).toBe("off · 2 lights");
    expect(lightsOfPage(hass)).toEqual(LISTED);
  });

  it("leaves the switch of each light to that light alone", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const [, , second] = await cardsIn(await list(hass));
    find(find(second!, "fh-switch"), "button").click();
    expect(calls).toEqual([
      { domain: "light", service: "turn_on", data: { entity_id: "light.floor_2" } },
    ]);
  });

  it("says no number where the list has none of its lights", async () => {
    expect(await labelsIn(await list(home(), [GROUP, "light.ceiling"]))).toEqual(["55 %", "off"]);
  });

  it("has a lamp and its switch as one light", async () => {
    const { switchId, lampId } = PAIR;
    const group = groupOf("group", "Group", ["arc_lamp", "floor_1"]);
    const hass = home([...lampWithSwitch("living"), lamp("floor_1", "Floor lamp 1"), group]);
    expect(await idsIn(await list(hass))).toEqual(["light.group", "light.floor_1", switchId]);
    const own = await list(hass, ["light.group", lampId, "light.floor_1"]);
    expect((await labelsIn(own))[0]).toBe("off · 2 lights");
  });

  it.each(Object.keys(dictionaries))("says the number in %s", async (language) => {
    for (const inside of [["floor_1"], ["floor_1", "floor_2"]]) {
      const entities = [...ENTITIES.slice(0, 3), groupOf("floor_lamps", "Floor lamps", inside, 55)];
      const hass = home(entities, language);
      const number = t(hass, "count_lights", { count: inside.length });
      expect(number).toContain(String(inside.length));
      expect((await labelsIn(await list(hass)))[0]).toMatch(new RegExp(` · ${number}$`));
    }
  });
});

describe("a group of lights elsewhere", () => {
  it("counts as one light on the tile of the room and among the lights that are on", () => {
    const hass = home();
    const own = homeOf(hass, dashboard);
    expect(own.rooms[0]!.lights).toEqual([GROUP, "light.ceiling"]);
    expect(roomText(hass, own.rooms[0]!, discoveryFor(hass, dashboard))).toBe("1 light on");
    expect(litNow(hass, own)).toEqual({ lit: [GROUP], total: 2 });
  });

  it("has its lights behind it in the list of a room without a page", async () => {
    const config = { type: "", room: "living", tap_action: { action: "more-info" }, dashboard };
    const tile = await mount<RoomCard>("fh-room-card", { hass: home(), config });
    find(tile, "button.open").click();
    const popup = await shownPopup();
    expect(await idsIn(popup)).toEqual(LISTED);
    expect((await labelsIn(popup))[0]).toBe("55 % · 2 lights");
    // The header counts the group and the ceiling light, as the room does.
    expect(textOf(find(popup, ".titles .label"))).toBe("2");
  });

  it("says no number in the popup of a group around it", async () => {
    const outer = groupOf("all", "All", ["floor_lamps", "floor_1", "floor_2"]);
    const popup = await open(home([...ENTITIES, outer]), { entityId: "light.all" });
    expect(await idsIn(popup)).toEqual(["light.floor_1", "light.floor_2", GROUP]);
    expect(await labelsIn(popup)).toEqual(["55 %", "off", "55 %"]);
  });
});
