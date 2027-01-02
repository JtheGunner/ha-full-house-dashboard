import { expect, it } from "vitest";
import { fixtureHass, lampWithSwitch, LIGHT_PAIRS, PAIR } from "../../test/fixture";
import { validateConfig, type FullHouseConfig } from "./config";
import { connectLights, keepLightsApart, pairProblem, storedPairs } from "./light-pairs-edit";

const { switchId, lampId } = PAIR;
const type = "custom:full-house";
const configOf = (light_pairs?: FullHouseConfig["light_pairs"]): FullHouseConfig => ({
  type,
  ...(light_pairs && { light_pairs }),
});

it("connects two lights and replaces what kept one of them apart", () => {
  expect(connectLights(configOf(), switchId, lampId)).toEqual(configOf(LIGHT_PAIRS));
  const apart = configOf({ [switchId]: false, [lampId]: false, "light.other": false });
  const connected = connectLights(apart, switchId, lampId);
  expect(connected).toEqual(configOf({ "light.other": false, ...LIGHT_PAIRS }));
  expect(() => validateConfig(connected)).not.toThrow();
});

it("releases a pair and remembers that", () => {
  const released = keepLightsApart(configOf(LIGHT_PAIRS), switchId);
  expect(released).toEqual(configOf({ [switchId]: false }));
  expect(storedPairs(released)).toEqual([]);
  expect(storedPairs(configOf(LIGHT_PAIRS))).toEqual([[switchId, lampId]]);
});

it("says why two lights cannot be connected", () => {
  const hass = fixtureHass({ hall: "Hall", study: "Study" }, [
    ...lampWithSwitch("hall"),
    { id: "light.desk", area: "study" },
    { id: "light.lost" },
    { id: "light.found" },
  ]);
  const check = (first: string, second: string, config = configOf()) =>
    pairProblem(hass, config, first, second);
  expect(check(switchId, lampId)).toBeUndefined();
  expect(check("light.lost", "light.found")).toBeUndefined();
  expect(check(switchId, lampId, configOf({ [switchId]: false }))).toBeUndefined();
  expect(check(lampId, lampId)).toBe("pair_same");
  expect(check("light.desk", lampId, configOf(LIGHT_PAIRS))).toBe("pair_taken");
  expect(check(switchId, "light.desk")).toBe("pair_other_area");
  // A part without a room takes that of the other one.
  expect(check(switchId, "light.lost")).toBeUndefined();
});
