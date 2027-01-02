import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { light } from "../../test/homes/parts";
import { device, PERCENT, type Value } from "../../test/homes/topic-pages";
import type { TopicsConfig } from "./config";
import { buildHome } from "./home-model";

const CELSIUS = { device_class: "temperature", unit_of_measurement: "°C" };
const DUST = { device_class: "pm25", unit_of_measurement: "µg/m³" };
const CONNECTED = { device_class: "connectivity" };

const inHall = (values: Value[], rest: Partial<FixtureEntity> = {}): FixtureEntity[] =>
  device("box", "mystery_box", values, { area: "hall", ...rest });
const room = (entities: FixtureEntity[], topics?: TopicsConfig) =>
  buildHome(fixtureHass({ hall: "Hall" }, [light("lamp", "hall"), ...entities]), {
    type: "custom:full-house",
    ...(topics && { topics }),
  }).rooms[0]!;

describe("a service with an area", () => {
  const service = (...values: Value[]) => inHall(values, { service: true });
  const AIR = service(["pm25", 12, DUST]);

  it("stands in its room with the air outside or its temperature", () => {
    expect(room(AIR).readings).toEqual(["sensor.box_pm25"]);
    expect(room(service(["temperature", 4, CELSIUS])).readings).toEqual(["sensor.box_temperature"]);
  });

  it("does not tell how warm the room is", () => {
    expect(room(service(["temperature", 4, CELSIUS])).temperature).toBeUndefined();
  });

  it("is gone once the user left it out or put it elsewhere", () => {
    expect(room(AIR, { sources: { mystery_box: "leave_out" } }).readings).toEqual([]);
    expect(room(AIR, { sources: { box: "technology" } }).readings).toEqual([]);
    expect(room(AIR, { fields: { environment: "leave_out" } }).readings).toEqual([]);
  });

  it("is not there with code, films or a watched address", () => {
    expect(room(service(["open_issues", 4], ["stars", 9])).readings).toEqual([]);
    expect(room(service(["movies_total", 4], ["tv_total", 9])).readings).toEqual([]);
    expect(room(service(["reachable", "on", CONNECTED, "binary_sensor"])).readings).toEqual([]);
  });

  it("makes no room alone", () => {
    const hass = fixtureHass({ hall: "Hall" }, AIR);
    expect(buildHome(hass, { type: "custom:full-house" }).rooms).toEqual([]);
  });
});

describe("a device of the network", () => {
  const ROUTER: Value[] = [
    ["connection_status", "online"],
    ["connected_clients", 12],
  ];

  it("has its place under technology, not among the values of a room", () => {
    expect(room(inHall(ROUTER)).readings).toEqual([]);
  });

  it("stays where an integration only carries it", () => {
    expect(room(inHall(ROUTER, { platform: "mqtt" })).readings).toHaveLength(1);
  });

  it("is not meant where a device of everyday life tells of its network as well", () => {
    const humidity = { device_class: "humidity", ...PERCENT };
    expect(room(inHall([...ROUTER, ["humidity", 40, humidity]])).readings).toHaveLength(1);
  });
});
