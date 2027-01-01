import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { browser } from "../../test/homes/parts";
import "../../test/mount";
import { forgetDashboards, shownDashboard } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { register } from "../index";

const CARDS = ["room", "entity", "devices", "heading", "header", "active", "hints", "moment"];
const TYPES = CARDS.map((card) => `fh-${card}-card`);

const AREAS = { bath: "Bathroom", living: "Living room" };

/** The living room has the most devices and therefore leads the dashboard, although B comes first. */
const ENTITIES: FixtureEntity[] = [
  { id: "light.bath", area: "bath" },
  { id: "light.spot", area: "living" },
  { id: "light.lamp", area: "living" },
  { id: "climate.heating", state: "heat", area: "living" },
  { id: "fan.ceiling", area: "living" },
];

const home = (entities = ENTITIES, language = "en"): HomeAssistant =>
  fixtureHass(AREAS, entities, language);
const emptyHome = (): HomeAssistant => fixtureHass({}, []);

interface StubbedCard {
  getStubConfig(hass: HomeAssistant): Record<string, unknown>;
}

const stubOf = (card: string, hass: HomeAssistant): Record<string, unknown> =>
  (customElements.get(`fh-${card}-card`) as unknown as StubbedCard).getStubConfig(hass);

const ours = () => (window.customCards ?? []).filter(({ type }) => type.startsWith("fh-"));
const entryOf = (card: string) => ours().find(({ type }) => type === `fh-${card}-card`)!;

/** A home whose dashboard has already told its configuration. */
async function homeOn(strategy: object, hass = home()): Promise<HomeAssistant> {
  hass.callWS = (async () => ({
    strategy: { type: "custom:full-house", ...strategy },
  })) as HomeAssistant["callWS"];
  shownDashboard(hass);
  await new Promise((resolve) => setTimeout(resolve));
  return hass;
}

beforeEach(() => {
  window.customCards = undefined;
  window.customStrategies = undefined;
  register();
});
afterEach(() => {
  document.documentElement.lang = "";
  forgetDashboards();
});

describe("card picker", () => {
  it("offers the eight cards once, also when the file is loaded again", () => {
    register();
    expect(ours().map(({ type }) => type)).toEqual(TYPES);
  });

  it("keeps the entries of others and does not depend on the strategy being new", () => {
    const other = { type: "other-card", name: "Other", description: "", preview: false };
    window.customCards = [other];
    expect(window.customStrategies).toHaveLength(1);
    register();
    expect(window.customStrategies).toHaveLength(1);
    expect(window.customCards).toContain(other);
    expect(ours().map(({ type }) => type)).toEqual(TYPES);
  });

  it("names and describes each card in the language of the page", () => {
    const texts = (): string[] => ours().flatMap((card) => [card.name, card.description]);
    const english = texts();
    document.documentElement.lang = "de";
    const german = texts();
    expect(entryOf("room").name).toBe("Full House Raum");
    expect(german.every((text, index) => text !== english[index])).toBe(true);
    for (const card of ours()) expect(card.name).toMatch(/^Full House /);
    // Back to English: the texts are read each time, not once.
    document.documentElement.lang = "";
    expect(entryOf("room").name).toBe("Full House Room");
    for (const card of ours()) {
      expect(card.name).toMatch(/^Full House /);
      expect(card.preview).toBe(true);
    }
  });
});

describe("stub configurations", () => {
  it("shows the room that leads the dashboard", () => {
    expect(stubOf("room", home())).toEqual({ room: "living" });
  });

  it("gives the card with the hints nothing, because it has no options", () => {
    expect(stubOf("hints", home())).toEqual({});
  });

  it("gives the moment area nothing and no editor, because its settings are those of the dashboard", () => {
    expect(stubOf("moment", home())).toEqual({});
    expect(customElements.get("fh-moment-card")).not.toHaveProperty("getConfigElement");
  });

  it("shows the first light in the order of the dashboard", () => {
    expect(stubOf("entity", home())).toEqual({ entity: "light.lamp" });
  });

  it("shows a device where the first room has no light", () => {
    const entities = ENTITIES.filter(({ id }) => !id.startsWith("light.l") && id !== "light.spot");
    const hass = fixtureHass({ living: "Living room" }, entities);
    expect(stubOf("entity", hass)).toEqual({ entity: "fan.ceiling" });
    expect(stubOf("devices", hass)).toEqual({ entities: ["fan.ceiling"] });
  });

  it("shows something else in a home without lights and devices", () => {
    const hass = home([{ id: "climate.heating", area: "living" }]);
    expect(stubOf("entity", hass)).toEqual({ entity: "climate.heating" });
    expect(stubOf("devices", hass)).toEqual({ entities: ["climate.heating"] });
  });

  it("shows the room that leads the dashboard with its settings", async () => {
    const hass = await homeOn({ rooms: { living: { hide: true } } });
    expect(stubOf("room", hass)).toEqual({ room: "bath" });
    expect(stubOf("entity", hass)).toEqual({ entity: "light.bath" });
    expect(stubOf("devices", hass)).toEqual({ entities: ["light.bath"] });
  });

  it("follows the order of the rooms in the settings", async () => {
    expect(stubOf("room", await homeOn({ room_order: ["bath"] }))).toEqual({ room: "bath" });
  });

  it.each([
    ["the first light", ["sensor.a", "switch.a", "light.b", "light.a"], "light.b"],
    ["another device without a light", ["sensor.a", "fan.a", "switch.a"], "fan.a"],
  ])("shows %s where no device has an area", (_, ids, expected) => {
    const hass = fixtureHass(
      {},
      ids.map((id) => ({ id })),
    );
    expect(stubOf("entity", hass)).toEqual({ entity: expected });
    expect(stubOf("devices", hass)).toEqual({ entities: [expected] });
    expect(stubOf("room", hass)).toEqual({});
  });

  it.each<[string, Partial<FixtureEntity>]>([
    ["hidden", { hidden: true }],
    ["for the configuration", { category: "config" }],
    ["for a diagnosis", { category: "diagnostic" }],
  ])("passes over an entity that is %s", (_, kind) => {
    const light = { id: "light.a", ...kind };
    const alone = fixtureHass({}, [light]);
    expect(stubOf("entity", alone)).toEqual({ entity: "" });
    expect(stubOf("devices", alone)).toEqual({ entities: [] });
    const hass = fixtureHass({}, [light, { id: "switch.a", ...kind }, { id: "fan.a" }]);
    expect(stubOf("entity", hass)).toEqual({ entity: "fan.a" });
  });

  it("passes over a browser that shows the dashboard, unless the user wants it", async () => {
    expect(stubOf("entity", fixtureHass({}, browser()))).toEqual({ entity: "" });
    const hass = fixtureHass({}, [...browser(), { id: "fan.a" }]);
    expect(stubOf("entity", hass)).toEqual({ entity: "fan.a" });
    const wanted = await homeOn(
      { topics: { show: ["media_player.browser"] } },
      fixtureHass({}, browser()),
    );
    expect(stubOf("entity", wanted)).toEqual({ entity: "light.browser" });
  });

  it("takes a device that Home Assistant's registry does not know", () => {
    const hass = fixtureHass({}, [{ id: "light.a" }]);
    hass.entities = {};
    expect(stubOf("entity", hass)).toEqual({ entity: "light.a" });
  });

  it("stays empty in a home without a device that the cards support", () => {
    const hass = fixtureHass({}, [{ id: "sensor.a" }]);
    expect(stubOf("entity", hass)).toEqual({ entity: "" });
    expect(stubOf("devices", hass)).toEqual({ entities: [] });
  });

  it("lists the lights of the first room", () => {
    expect(stubOf("devices", home())).toEqual({ entities: ["light.lamp", "light.spot"] });
  });

  it("lists only a handful of devices", () => {
    const many = Array.from({ length: 9 }, (_, index) => ({
      id: `light.spot_${index}`,
      area: "living",
    }));
    expect(stubOf("devices", home(many)).entities).toHaveLength(4);
  });

  it("titles the heading in the language of the user", () => {
    expect(stubOf("heading", home())).toEqual({ heading: "Heading" });
    expect(stubOf("heading", home(ENTITIES, "de"))).toEqual({ heading: "Überschrift" });
  });

  it("leaves the automatic cards without options", () => {
    expect(stubOf("header", home())).toEqual({});
    expect(stubOf("active", home())).toEqual({});
  });

  it("holds neither the type nor a dashboard", () => {
    for (const card of CARDS) {
      const stub = stubOf(card, home());
      expect(stub).not.toHaveProperty("type");
      expect(stub).not.toHaveProperty("dashboard");
    }
  });

  it("can be configured in an empty home, apart from the device", () => {
    for (const card of CARDS.filter((card) => card !== "entity")) {
      const element = document.createElement(`fh-${card}-card`) as HTMLElement & {
        setConfig(config: object): void;
      };
      const config = { type: `custom:fh-${card}-card`, ...stubOf(card, emptyHome()) };
      expect(() => element.setConfig(config)).not.toThrow();
    }
    expect(stubOf("entity", emptyHome())).toEqual({ entity: "" });
  });
});
