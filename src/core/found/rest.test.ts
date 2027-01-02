import { describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { configOf, page, pageOf } from "../../../test/found";
import { largeHome } from "../../../test/homes/large-home";
import type { HomeAssistant } from "../types";
import { restOf } from "./rest";

describe("the rest", () => {
  const restText = (hass: HomeAssistant): string => restOf(hass, pageOf(hass).discovery)!.title;

  it("is only counted, with the number of integrations", () => {
    expect(restText(largeHome())).toBe("1502 further values of 3 integrations and 56 without one");
    expect(restText(fixtureHass({}, [{ id: "sensor.a", platform: "hue" }]))).toBe(
      "1 further value of 1 integration",
    );
    expect(restText(fixtureHass({}, [{ id: "sensor.a" }]))).toBe("1 further value");
    expect(restOf(fixtureHass({}, []), page([]).discovery)).toBeUndefined();
  });

  it("names the integrations as Home Assistant does, if it does", () => {
    const hass = fixtureHass({}, [
      { id: "sensor.a", platform: "hue" },
      { id: "sensor.b", platform: "own" },
      { id: "sensor.c" },
    ]);
    hass.localize = (key) => (key === "component.hue.title" ? "Philips Hue" : "");
    expect(restOf(hass, pageOf(hass).discovery)!.sources).toEqual([
      { id: "hue", name: "Philips Hue", count: 1 },
      { id: "own", name: "own", count: 1 },
      {
        id: "",
        name: "Without an integration",
        count: 1,
        devices: [{ id: "sensor.c", name: "sensor.c", count: 1 }],
      },
    ]);
  });

  const value = (device: string, index = 0, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    id: `sensor.${device}_${index}`,
    device,
    deviceName: `The ${device}`,
    platform: "mqtt",
    ...more,
  });
  const sourcesOf = (entities: FixtureEntity[], isAdmin = false) => {
    const hass = { ...fixtureHass({}, entities), user: { is_admin: isAdmin } };
    return restOf(hass, pageOf(hass).discovery)?.sources;
  };

  it("lists the devices of an integration that only carries them, the most values first", () => {
    const entities = [
      value("fan"),
      value("car"),
      value("car", 1),
      value("hub", 0, { platform: "own" }),
    ];
    expect(sourcesOf(entities)).toEqual([
      {
        id: "mqtt",
        name: "mqtt",
        count: 3,
        devices: [
          { id: "car", name: "The car", count: 2 },
          { id: "fan", name: "The fan", count: 1 },
        ],
      },
      { id: "own", name: "own", count: 1 },
    ]);
  });

  it("works out no name before it is asked for the sources", () => {
    const hass = fixtureHass({}, [value("hub", 0, { platform: "own" })]);
    const localize = vi.fn(() => "Own");
    const rest = restOf(hass, pageOf(hass).discovery, localize)!;
    expect(rest.title).toBe("1 further value of 1 integration");
    expect(localize).not.toHaveBeenCalled();
    expect(rest.sources[0]!.name).toBe("Own");
  });

  it("says of what has only settings that no field can take it", () => {
    const setting = { category: "config" } as const;
    const entities = [
      value("fan", 0, setting),
      value("car"),
      value("hub", 0, { platform: "own", ...setting }),
    ];
    const [mqtt, own] = sourcesOf(entities)!;
    expect(mqtt!.devices!.map(({ id }) => id)).toEqual(["car"]);
    expect([mqtt!.isFixed, own!.isFixed]).toEqual([undefined, true]);
  });

  it("neither counts nor names a private device for others", () => {
    const heart = value("cuff", 0, { key: "heart_rate" });
    const entities = [heart, value("cuff", 1), value("fan")];
    expect(sourcesOf(entities, true)).toMatchObject([{ count: 3 }]);
    expect(sourcesOf(entities)).toMatchObject([{ count: 1, devices: [{ id: "fan" }] }]);
    expect(sourcesOf([heart])).toBeUndefined();
  });

  it("says nothing of a device that the user gave to a person, except to that person", () => {
    const entities = [
      value("band"),
      value("fan"),
      { id: "person.ada", attributes: { user_id: "user-ada" } },
    ];
    const counted = (id: string, isAdmin = false) => {
      const hass = { ...fixtureHass({}, entities), user: { id, is_admin: isAdmin } };
      const topics = { owners: { band: "person.ada" } };
      const devices = restOf(hass, pageOf(hass, configOf(topics)).discovery)!.sources[0]!.devices!;
      return devices.map((device) => device.id).sort();
    };
    expect(counted("user-ben")).toEqual(["fan"]);
    expect(counted("user-ada")).toEqual(["band", "fan"]);
    expect(counted("user-ben", true)).toEqual(["band", "fan"]);
  });
});
