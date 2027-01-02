import { describe, expect, it } from "vitest";
import { car, dog } from "../../../test/companions";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { combining, person, tracker } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import { takeInventory } from "./inventory";
import { findPresence, type Presence } from "./people";

const look = (entities: FixtureEntity[], topics?: TopicsConfig, hide?: string[]): Presence => {
  const hass = fixtureHass({}, entities);
  return findPresence(hass, takeInventory(hass, hide), topics);
};
const companions = (...args: Parameters<typeof look>): string[] =>
  look(...args).companions.map(({ id, kind, isShown }) => `${kind} ${id} ${isShown}`);

const ROADSTER = "device_tracker.roadster";
const lone = (name: string, rest: Parameters<typeof tracker>[2] = {}): FixtureEntity =>
  tracker(name, "not_home", { type: "gps", device: name, deviceName: name, ...rest });

describe("what stands beside the people", () => {
  it("is a vehicle and an animal, each once and not where it drives to", () => {
    expect(companions([person("ada", "home"), ...car(), ...dog()])).toEqual([
      `vehicle ${ROADSTER} true`,
      "animal device_tracker.rex true",
    ]);
  });

  it("never counts for a person", () => {
    const { persons, asked } = look([person("ada", "home"), ...car(), ...dog()]);
    expect(persons).toEqual([{ id: "person.ada", helpers: [], trackers: [] }]);
    expect(asked).toEqual([]);
  });

  it("stays while its tracker cannot be reached and says nothing of itself", () => {
    const silent = car("unavailable").map((entity) =>
      entity.id === ROADSTER ? { ...entity, attributes: {} } : entity,
    );
    expect(companions(silent)).toEqual([`vehicle ${ROADSTER} true`]);
  });

  it("is told by the icon where there is only a position", () => {
    expect(companions([lone("van", { attributes: { icon: "mdi:car" } })])).toEqual([
      "vehicle device_tracker.van true",
    ]);
    expect(companions([lone("cow", { attributes: { icon: "mdi:cow" } })])).toEqual([
      "animal device_tracker.cow true",
    ]);
  });

  it("is no lone position, which can be a phone, unless the user wants it", () => {
    expect(companions([lone("unknown")])).toEqual([]);
    const topics = { show: ["device_tracker.unknown"] };
    expect(companions([lone("unknown")], topics)).toEqual(["tracker device_tracker.unknown true"]);
  });

  it("is no phone, nothing of the network, no mower and nothing without a device", () => {
    const phone = [
      lone("phone"),
      { id: "sensor.phone_battery", device: "phone", attributes: { device_class: "battery" } },
      { id: "sensor.phone_steps", key: "steps", device: "phone" },
    ];
    expect(companions(phone)).toEqual([]);
    expect(companions([lone("laptop", { type: "router" })])).toEqual([]);
    expect(companions([lone("mower"), { id: "lawn_mower.mower", device: "mower" }])).toEqual([]);
    expect(
      companions([tracker("van", "home", { type: "gps", attributes: { icon: "mdi:car" } })]),
    ).toEqual([]);
  });

  it("is nothing that is assigned to a person, also to one that is hidden", () => {
    const ada = person("ada", "home", ["roadster"]);
    expect(companions([ada, ...car()])).toEqual([]);
    expect(companions([ada, ...car()], {}, ["person.ada"])).toEqual([]);
  });

  it("can be left out and hidden", () => {
    expect(companions(car(), { leave_out: [ROADSTER] })).toEqual([`vehicle ${ROADSTER} false`]);
    expect(companions(car(), {}, [ROADSTER])).toEqual([]);
  });

  it("does not become a source through a group", () => {
    const group = combining("group.all", "home", [ROADSTER]);
    expect(look([person("ada", "home"), ...car(), group]).persons[0]!.helpers).toEqual([]);
  });
});
