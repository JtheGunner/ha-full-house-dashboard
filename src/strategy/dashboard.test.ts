import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import "../../test/mount";
import type { FullHouseConfig } from "../core/config";
import { buildHome } from "../core/home-model";
import { generateDashboard, type GeneratedView } from "./dashboard";

const CONFIG: FullHouseConfig = { type: "custom:full-house" };

const home = (language?: string) =>
  fixtureHass(
    { living: "Living room", bath: "Bathroom", online: "Online services" },
    [
      { id: "light.lamp", area: "living" },
      { id: "climate.heating", area: "living" },
      { id: "binary_sensor.door", area: "living", attributes: { device_class: "door" } },
      { id: "light.bath", area: "bath" },
      { id: "sensor.followers", area: "online" },
    ],
    language,
  );

const headings = (view: GeneratedView | undefined): unknown[] =>
  view!.sections.flatMap((section) =>
    section.cards.filter((card) => card.type === "heading").map((card) => card.heading),
  );

describe("generateDashboard", () => {
  it("needs no configuration: a home view and one subview per room", () => {
    const { title, views } = generateDashboard(CONFIG, home());
    expect(title).toBe("Home");
    expect(views.map(({ path, subview }) => [path, subview ?? false])).toEqual([
      ["home", false],
      ["room-bath", true],
      ["room-living", true],
    ]);
  });

  it("puts a tile for every room on the home view", () => {
    const tiles = generateDashboard(CONFIG, home())
      .views[0]!.sections[0]!.cards.filter((card) => card.type === "custom:fh-room-card")
      .map((card) => card.room);
    expect(tiles).toEqual(["bath", "living"]);
  });

  it("puts what is active beside the rooms, without tabs on a phone", () => {
    const [view, ...rooms] = generateDashboard(CONFIG, home()).views;
    expect(view!.sidebar).toEqual({
      sections: [
        {
          type: "grid",
          cards: [
            { type: "heading", heading: "Active now", heading_style: "title" },
            { type: "custom:fh-active-card", dashboard: CONFIG },
          ],
        },
      ],
    });
    expect(rooms.every((room) => room.sidebar === undefined)).toBe(true);
  });

  it("keeps an area called home apart from the home view", () => {
    const hass = fixtureHass({ home: "Home" }, [{ id: "light.lamp", area: "home" }]);
    const paths = generateDashboard(CONFIG, hass).views.map((view) => view.path);
    expect(new Set(paths).size).toBe(2);
  });

  it("hides entities in both spellings", () => {
    const hass = fixtureHass({ living: "Living room" }, [
      { id: "light.a", area: "living" },
      { id: "light.b", area: "living" },
      { id: "light.c", area: "living" },
    ]);
    const config = { ...CONFIG, hide: ["light.a", { entity: "light.b" }] };
    expect(buildHome(hass, config).rooms[0]!.lights).toEqual(["light.c"]);
  });

  it("groups a room by kind and leaves out kinds it does not have", () => {
    const { views } = generateDashboard(CONFIG, home());
    expect(headings(views[2])).toEqual(["Lights", "Climate", "Sensors"]);
    expect(headings(views[1])).toEqual(["Lights"]);
  });

  it("speaks German, and English when the language is unknown or missing", () => {
    expect(headings(generateDashboard(CONFIG, home("de")).views[2])[0]).toBe("Licht");
    expect(headings(generateDashboard(CONFIG, home("fr")).views[2])[0]).toBe("Lights");
    const without = { ...home(), locale: undefined };
    expect(headings(generateDashboard(CONFIG, without).views[2])[0]).toBe("Lights");
  });

  it("applies the configuration and hands it to every own card", () => {
    const config: FullHouseConfig = {
      ...CONFIG,
      title: "My home",
      room_order: ["living"],
      rooms: { living: { name: "Lounge" }, bath: { hide: true } },
    };
    const { title, views } = generateDashboard(config, home());
    expect(title).toBe("My home");
    expect(views.map((view) => view.title)).toEqual(["Home", "Lounge"]);
    const own = views
      .flatMap((view) => [...view.sections, ...(view.sidebar?.sections ?? [])])
      .flatMap((section) => section.cards)
      .filter((card) => card.type.startsWith("custom:fh-"));
    expect(own.every((card) => card.dashboard === config)).toBe(true);
  });

  it("uses only cards that exist", () => {
    const types = new Set(
      generateDashboard(CONFIG, home()).views.flatMap((view) =>
        [...view.sections, ...(view.sidebar?.sections ?? [])].flatMap((section) =>
          section.cards.map((card) => card.type),
        ),
      ),
    );
    for (const type of types)
      if (type !== "heading")
        expect(customElements.get(type.replace("custom:", "")), type).toBeDefined();
  });

  it("refuses a broken configuration with a readable message", () => {
    expect(() => generateDashboard({ ...CONFIG, hide: "light.a" as never }, home())).toThrow(
      /hide must be a list/,
    );
    expect(() => generateDashboard({ ...CONFIG, hide: "light.a" as never }, home("de"))).toThrow(
      /hide muss eine Liste sein/,
    );
  });
});

describe("registration", () => {
  it("offers the dashboard once in Home Assistant's list", () => {
    expect(window.customStrategies?.filter(({ type }) => type === "full-house")).toHaveLength(1);
    expect(customElements.get("ll-strategy-dashboard-full-house")).toBeDefined();
  });

  it("describes itself in the language of the page", () => {
    const entry = window.customStrategies!.find(({ type }) => type === "full-house")!;
    document.documentElement.lang = "de";
    expect(entry.description).toMatch(/Räumen und Geräten/);
    document.documentElement.lang = "";
    expect(entry.description).toMatch(/rooms and devices/);
  });
});
