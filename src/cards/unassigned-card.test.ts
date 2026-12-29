import type { LitElement } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { light, many, single } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import type { HomeAssistant } from "../core/types";
import type { UnassignedCard } from "./unassigned-card";

afterEach(() => document.body.replaceChildren());

const idsOf = (entities: FixtureEntity[]): string[] => entities.map(({ id }) => id);

const card = (hass: HomeAssistant, entities: string[], isMost: boolean): Promise<UnassignedCard> =>
  mount<UnassignedCard>("fh-unassigned-card", {
    hass,
    config: { type: "", entities, is_most: isMost },
  });

/** Each heading with the devices below it. */
const groups = (element: Element): [string, string[]][] =>
  findAll(element, "h3").map((heading) => {
    const list = heading.nextElementSibling as Element & { config: { entities: string[] } };
    expect(list.localName).toBe("fh-devices-card");
    return [textOf(heading), list.config.entities];
  });

const oneOfEach = [
  single("vacuum", "robot"),
  single("media_player", "speaker"),
  single("lock", "front"),
  single("cover", "blind"),
  light("b"),
  single("climate", "heating"),
  single("fan", "desk"),
  light("a"),
];

describe("fh-unassigned-card", () => {
  it("needs a list of entities", () => {
    const element = document.createElement("fh-unassigned-card") as UnassignedCard;
    expect(() => element.setConfig({ type: "" } as never)).toThrow(/entities/);
  });

  it("takes entities however they are written, like every list", async () => {
    const element = await card(fixtureHass({}, [light("a")]), ["light.a"], true);
    element.setConfig({ type: "", entities: [{ entity: "light.a" }], is_most: true });
    await element.updateComplete;
    expect(groups(element)).toEqual([["Lights", ["light.a"]]]);
  });

  it("takes the whole width, as high as it needs", () => {
    const element = document.createElement("fh-unassigned-card") as UnassignedCard;
    expect(element.getGridOptions()).toEqual({ columns: "full", rows: "auto" });
  });

  describe("where most devices have no area", () => {
    it("shows them by kind, as a room does, with how to assign them", async () => {
      const element = await card(fixtureHass({}, oneOfEach), idsOf(oneOfEach), true);
      expect(textOf(find(element, "h2"))).toBe("Not assigned");
      expect(textOf(find(element, "p"))).toBe(
        "Assign your devices to areas in Home Assistant, and they become rooms.",
      );
      expect(groups(element)).toEqual([
        ["Lights", ["light.a", "light.b"]],
        ["Climate", ["climate.heating"]],
        ["Covers", ["cover.blind"]],
        ["Media", ["media_player.speaker"]],
        ["Devices", ["vacuum.robot", "lock.front", "fan.desk"]],
      ]);
    });

    it("speaks German", async () => {
      const element = await card(fixtureHass({}, [light("a")], "de"), ["light.a"], true);
      expect(textOf(find(element, "h2"))).toBe("Nicht zugeordnet");
      expect(textOf(find(element, "p"))).toBe(
        "Ordne deine Geräte in Home Assistant Bereichen zu, dann werden daraus Räume.",
      );
    });

    it("lists a light group in place of its lights, the groups first", async () => {
      const group = single("light", "z_group", undefined, {
        attributes: { entity_id: ["light.a", "light.b"] },
      });
      const entities = [light("a"), light("b"), light("c"), group];
      const element = await card(fixtureHass({}, entities), idsOf(entities), true);
      expect(groups(element)).toEqual([["Lights", ["light.z_group", "light.c"]]]);
    });

    it("leaves out what no longer exists, also while it is shown", async () => {
      const entities = [light("a"), single("lock", "front")];
      const hass = fixtureHass({}, entities);
      const element = await card(hass, [...idsOf(entities), "cover.gone"], true);
      expect(groups(element).map(([title]) => title)).toEqual(["Lights", "Devices"]);
      const states = { ...hass.states };
      delete states["lock.front"];
      element.hass = { ...hass, states };
      await element.updateComplete;
      expect(groups(element)).toEqual([["Lights", ["light.a"]]]);
    });

    it("shows two hundred devices", async () => {
      const entities = many(200, (index) => light(`l${index}`));
      const element = await card(fixtureHass({}, entities), idsOf(entities), true);
      const list = find<LitElement>(element, "fh-devices-card");
      await list.updateComplete;
      expect(findAll(list, "fh-entity-card")).toHaveLength(200);
    });

    it("puts every kind in a section of its own, a long one across the whole width", async () => {
      const entities = [...many(7, (index) => light(`l${index}`)), single("lock", "front")];
      const element = await card(fixtureHass({}, entities), idsOf(entities), true);
      expect(
        findAll(element, ".kinds > section").map((section) => [
          [...section.children].map(({ localName }) => localName),
          section.classList.contains("long"),
        ]),
      ).toEqual([
        [["h3", "fh-devices-card"], true],
        [["h3", "fh-devices-card"], false],
      ]);
    });

    it("renders only the list of the kind that changed", async () => {
      const entities = [light("a"), single("lock", "front")];
      const hass = fixtureHass({}, entities);
      const element = await card(hass, idsOf(entities), true);
      const [lights, devices] = findAll<LitElement>(element, "fh-devices-card");
      await Promise.all([lights!.updateComplete, devices!.updateComplete]);
      const renders = [lights!, devices!].map((list) =>
        vi.spyOn(list as unknown as { render(): unknown }, "render"),
      );
      element.hass = withState(hass, "light.a", "on");
      await element.updateComplete;
      await Promise.all([lights!.updateComplete, devices!.updateComplete]);
      expect(renders.map((render) => render.mock.calls.length)).toEqual([1, 0]);
    });
  });

  describe("where most devices have an area", () => {
    it("is one line that counts them and opens their page", async () => {
      const entities = many(5, (index) => light(`l${index}`));
      const element = await card(fixtureHass({}, entities), idsOf(entities), false);
      expect(textOf(find(element, "button"))).toBe("5 devices without a room");
      expect(findAll(element, "fh-devices-card, h2, p")).toEqual([]);
      window.history.replaceState(null, "", "/full-house/home");
      find(element, "button").click();
      expect(window.location.pathname).toBe("/full-house/topic-unassigned");
    });

    it.each([
      ["en", "1 device without a room"],
      ["de", "1 Gerät ohne Raum"],
    ])("has a singular of its own in %s", async (language, text) => {
      const element = await card(fixtureHass({}, [light("a")], language), ["light.a"], false);
      expect(textOf(find(element, "button"))).toBe(text);
    });

    it("counts in German", async () => {
      const entities = many(200, (index) => light(`l${index}`));
      const element = await card(fixtureHass({}, entities, "de"), idsOf(entities), false);
      expect(textOf(find(element, "button"))).toBe("200 Geräte ohne Raum");
    });

    it("counts what is listed: neither what is gone nor the lights of a group", async () => {
      const group = single("light", "group", undefined, {
        attributes: { entity_id: ["light.a", "light.b"] },
      });
      const entities = [group, light("a"), light("b")];
      const element = await card(
        fixtureHass({}, entities),
        [...idsOf(entities), "lock.gone"],
        false,
      );
      expect(textOf(find(element, "button"))).toBe("1 device without a room");
    });
  });

  it.each([true, false])("shows nothing when all are gone (is_most %s)", async (isMost) => {
    const element = await card(fixtureHass({}, []), ["light.gone"], isMost);
    expect(element.shadowRoot!.querySelector("*:not(style)")).toBeNull();
  });
});
