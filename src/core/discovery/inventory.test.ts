import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { takeInventory } from "./inventory";

const AREAS = { kitchen: "Kitchen", hall: "Hall", online: "Online" };
const oven: FixtureEntity = {
  id: "sensor.oven",
  device: "oven",
  area: "kitchen",
  key: "status",
  platform: "miele",
  category: "diagnostic",
  attributes: {
    device_class: "enum",
    options: ["off", "in_use"],
    supported_features: 4,
  },
};
const ovenTime: FixtureEntity = {
  id: "sensor.oven_time",
  device: "oven",
  area: "kitchen",
  attributes: { device_class: "duration", unit_of_measurement: "min" },
};
const fern: FixtureEntity = { id: "plant.fern", unregistered: true };
const holidays: FixtureEntity = {
  id: "calendar.holidays",
  device: "account",
  area: "online",
  service: true,
};

describe("takeInventory", () => {
  it("reads the facts from states and registry", () => {
    const { things } = takeInventory(fixtureHass(AREAS, [oven, ovenTime]));
    expect(things).toEqual([
      {
        id: "oven",
        areaId: "kitchen",
        isService: false,
        isDevice: true,
        facts: [
          {
            id: "sensor.oven",
            domain: "sensor",
            deviceClass: "enum",
            unit: "",
            stateClass: "",
            options: ["off", "in_use"],
            features: 4,
            key: "status",
            platform: "miele",
            category: "diagnostic",
            areaId: "kitchen",
            position: 0,
          },
          {
            id: "sensor.oven_time",
            domain: "sensor",
            deviceClass: "duration",
            unit: "min",
            stateClass: "",
            options: [],
            features: 0,
            key: "",
            platform: "",
            areaId: "kitchen",
            position: 1,
          },
        ],
      },
    ]);
  });

  it("gives an entity without a registry entry a thing of its own", () => {
    const { things } = takeInventory(fixtureHass({}, [fern]));
    expect(things).toHaveLength(1);
    expect(things[0]).toMatchObject({ id: "plant.fern", isService: false, isDevice: false });
    expect(things[0]!.facts).toMatchObject([{ id: "plant.fern", platform: "", key: "" }]);
  });

  it("leaves out hidden entities, those in `hide` and those without a state", () => {
    const hass = fixtureHass(AREAS, [
      oven,
      { ...ovenTime, hidden: true },
      fern,
      { id: "lock.gone" },
      { id: "lock.front" },
    ]);
    delete hass.states["lock.gone"];
    const { things } = takeInventory(hass, ["plant.fern", { entity: "lock.front" }]);
    expect(things.flatMap(({ facts }) => facts.map(({ id }) => id))).toEqual(["sensor.oven"]);
  });

  it("marks what belongs to a service", () => {
    const { things } = takeInventory(fixtureHass(AREAS, [holidays, oven]));
    expect(things.map(({ id, isService }) => [id, isService])).toEqual([
      ["account", true],
      ["oven", false],
    ]);
  });

  it("takes the area of the entity before that of its device", () => {
    const hass = fixtureHass(AREAS, [oven, ovenTime]);
    hass.entities["sensor.oven_time"]!.area_id = "hall";
    const [thing] = takeInventory(hass).things;
    expect(thing!.areaId).toBe("kitchen");
    expect(thing!.facts.map(({ areaId }) => areaId)).toEqual(["kitchen", "hall"]);
  });

  it("gives a device without an area that of its first entity with one", () => {
    const hass = fixtureHass(AREAS, [oven, ovenTime]);
    hass.devices.oven!.area_id = null;
    hass.entities["sensor.oven_time"]!.area_id = "hall";
    expect(takeInventory(hass).things[0]!.areaId).toBe("hall");
  });

  it("takes only areas with a device that is no service for real", () => {
    const { realAreas } = takeInventory(
      fixtureHass(AREAS, [oven, holidays, { id: "todo.shopping", area: "hall" }]),
    );
    expect(realAreas).toEqual(new Set(["kitchen"]));
  });

  it("does not depend on the states", () => {
    const entities = [oven, ovenTime, fern, holidays];
    const offline = entities.map((entity) => ({ ...entity, state: "unavailable" }));
    expect(takeInventory(fixtureHass(AREAS, offline))).toEqual(
      takeInventory(fixtureHass(AREAS, entities)),
    );
  });
});
