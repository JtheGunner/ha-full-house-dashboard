import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import "../../test/mount";
import type { HomeAssistant } from "../core/types";
import { register } from "../index";

const CARDS = ["room", "entity", "devices", "heading", "header", "active"];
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

afterEach(() => {
  document.documentElement.lang = "";
});

describe("card picker", () => {
  it("offers the six cards once, also when the file is loaded again", () => {
    register();
    register();
    expect(ours().map(({ type }) => type)).toEqual(TYPES);
  });

  it("keeps the entries of others and does not depend on the strategy being new", () => {
    const other = { type: "other-card", name: "Other", description: "", preview: false };
    window.customCards = [other];
    register();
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
