import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import type { FullHouseConfig } from "../config";
import type { EnergyPrefs, Term } from "./energy-prefs";
import { wantedPrefs } from "./wanted-prefs";

const plus = (...ids: string[]): Term[] => ids.map((id) => ({ id, sign: 1 }));
const minus = (id: string): Term => ({ id, sign: -1 });
const PREFS: EnergyPrefs = {
  gridPower: plus("sensor.day_power", "sensor.night_power"),
  solarPower: plus("sensor.roof_power"),
  batteryPower: plus("sensor.store_power"),
  charge: ["sensor.store_level", "sensor.cellar_level"],
  gridEnergy: [...plus("sensor.day_in", "sensor.night_in"), minus("sensor.day_out")],
  solarEnergy: plus("sensor.roof_energy"),
  batteryEnergy: [...plus("sensor.store_out"), minus("sensor.store_in")],
  cost: ["shop:cost_day", "sensor.night_cost"],
  isPowerWhole: { grid: true, solar: true, battery: true },
  isEnergyWhole: true,
  roofs: 1,
};
const HASS = fixtureHass({}, [
  { id: "sensor.store_level", device: "store", platform: "mystery_store" },
]);
const configOf = (rest: Partial<FullHouseConfig>): FullHouseConfig => ({
  type: "custom:full-house",
  ...rest,
});
const without = (...hide: string[]): EnergyPrefs => wantedPrefs(HASS, configOf({ hide }), PREFS);

describe("the energy preferences that the user wants", () => {
  it("are all of them where nothing is left out", () => {
    expect(without()).toEqual(PREFS);
  });

  it("keep what is left of the grid, which is not whole any more", () => {
    const { isPowerWhole } = PREFS;
    expect(without("sensor.night_power")).toEqual({
      ...PREFS,
      gridPower: plus("sensor.day_power"),
      isPowerWhole: { ...isPowerWhole, grid: false },
    });
  });

  it("have no power of the grid where only the one for what is given is left", () => {
    const gridPower = [...plus("sensor.taken"), minus("sensor.given")];
    const prefs = { ...PREFS, gridPower };
    const powerWithout = (id: string): Term[] =>
      wantedPrefs(HASS, configOf({ hide: [id] }), prefs).gridPower;
    expect(powerWithout("sensor.taken")).toEqual([]);
    expect(powerWithout("sensor.given")).toEqual(plus("sensor.taken"));
    const inverted = { ...PREFS, gridPower: [minus("sensor.inverted")] };
    expect(wantedPrefs(HASS, configOf({}), inverted).gridPower).toEqual(inverted.gridPower);
  });

  it.each([
    ["sun", "sensor.roof_power", { grid: true, solar: false, battery: true }],
    ["battery", "sensor.store_power", { grid: true, solar: true, battery: false }],
  ])("have no whole power of the %s without one of its sensors", (_, id, isPowerWhole) => {
    expect(without(id)).toMatchObject({ isPowerWhole, isEnergyWhole: true });
  });

  it.each(["sensor.day_in", "sensor.day_out", "sensor.roof_energy", "sensor.store_in"])(
    "count no whole use without %s",
    (id) => {
      const wanted = without(id);
      expect(wanted.isEnergyWhole).toBe(false);
      expect(JSON.stringify(wanted)).not.toContain(id);
    },
  );

  it("have no cost where a counter of what is taken or a part of the cost is left out", () => {
    for (const id of ["sensor.day_in", "sensor.night_cost", "shop:cost_day"])
      expect(without(id).cost).toEqual([]);
    expect(without("sensor.day_out", "sensor.roof_energy").cost).toEqual(PREFS.cost);
  });

  it("do not take the charge of one battery for that of all", () => {
    expect(without("sensor.store_level").charge).toEqual([]);
  });

  it("leave out a sensor that Home Assistant made from one that is left out", () => {
    const gridPower: Term[] = [{ id: "sensor.made", sign: 1, madeOf: ["sensor.secret"] }];
    const config = configOf({ hide: ["sensor.secret"] });
    expect(wantedPrefs(HASS, config, { ...PREFS, gridPower })).toMatchObject({
      gridPower: [],
      isPowerWhole: { grid: false },
    });
  });

  it("know the integration of statistics without an entity", () => {
    const config = configOf({ topics: { sources: { shop: "leave_out" } } });
    expect(wantedPrefs(HASS, config, PREFS).cost).toEqual([]);
  });

  it("are kept until the preferences, the entities or the settings change", () => {
    const config = configOf({});
    const first = wantedPrefs(HASS, config, PREFS);
    expect(wantedPrefs({ ...HASS, states: {} }, config, PREFS)).toBe(first);
    expect(wantedPrefs({ ...HASS, entities: { ...HASS.entities } }, config, PREFS)).not.toBe(first);
    expect(wantedPrefs(HASS, config, { ...PREFS })).not.toBe(first);
    expect(wantedPrefs(HASS, configOf({}), PREFS)).not.toBe(first);
  });
});
