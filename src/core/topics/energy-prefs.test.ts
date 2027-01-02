import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../../test/connection";
import type { FullHouseConfig } from "../config";
import type { HomeAssistant } from "../types";
import {
  energyPrefs as energyPrefsFor,
  forgetEnergyPrefs,
  onEnergyPrefs,
  type EnergyPrefs,
} from "./energy-prefs";

const CONFIG: FullHouseConfig = { type: "custom:full-house" };
const energyPrefs = (hass: HomeAssistant) => energyPrefsFor(hass, CONFIG);

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const PREFS = "energy/get_prefs";

const GRID = {
  type: "grid",
  stat_energy_from: "sensor.grid_in",
  stat_energy_to: "sensor.grid_out",
};
const SOLAR = { type: "solar", stat_energy_from: "sensor.roof_energy", stat_rate: "sensor.roof" };
const BATTERY = {
  type: "battery",
  stat_energy_from: "sensor.battery_out",
  stat_energy_to: "sensor.battery_in",
};

class Refusal {
  constructor(readonly error: unknown) {}
}

describe("the energy preferences", () => {
  /** What Home Assistant answers by the type of the question; an error is a refusal. */
  let answers: Record<string, unknown>;
  const callWS = vi.fn(async ({ type }: { type: string }): Promise<unknown> => {
    const answer = answers[type];
    if (answer instanceof Refusal) throw answer.error;
    return answer;
  });
  const hass: HomeAssistant = {
    states: {},
    entities: {},
    devices: {},
    areas: {},
    user: { id: "user-anna" },
    callWS: callWS as HomeAssistant["callWS"],
    callService: async () => undefined,
  };
  const settled = () => vi.advanceTimersByTimeAsync(0);
  const timesAsked = () => callWS.mock.calls.filter(([{ type }]) => type === PREFS).length;
  const has = (...energy_sources: unknown[]): void => {
    answers[PREFS] = { energy_sources, device_consumption: [] };
  };
  async function read(...sources: unknown[]): Promise<EnergyPrefs> {
    has(...sources);
    energyPrefs(hass);
    await settled();
    const state = energyPrefs(hass);
    if (state.is !== "known") throw new Error(`The preferences are ${state.is}`);
    return state.prefs;
  }

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-12-30T12:00:00Z") });
    answers = { "energy/info": { cost_sensors: {} } };
    callWS.mockClear();
    forgetEnergyPrefs();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("the counters", () => {
    it.each([
      ["new", GRID],
      [
        "old",
        {
          type: "grid",
          flow_from: [{ stat_energy_from: "sensor.grid_in" }],
          flow_to: [{ stat_energy_to: "sensor.grid_out" }],
        },
      ],
    ])("of the grid are read in the %s format", async (_, source) => {
      expect((await read(source)).gridEnergy).toEqual([
        { id: "sensor.grid_in", sign: 1 },
        { id: "sensor.grid_out", sign: -1 },
      ]);
    });

    it("of the grid may be missing for one direction", async () => {
      const { gridEnergy } = await read({ ...GRID, stat_energy_to: null });
      expect(gridEnergy).toEqual([{ id: "sensor.grid_in", sign: 1 }]);
    });

    it("of solar and battery count what they give", async () => {
      const prefs = await read(SOLAR, { ...BATTERY, stat_soc: "sensor.battery_charge" });
      expect(prefs.solarEnergy).toEqual([{ id: "sensor.roof_energy", sign: 1 }]);
      expect(prefs.batteryEnergy).toEqual([
        { id: "sensor.battery_out", sign: 1 },
        { id: "sensor.battery_in", sign: -1 },
      ]);
      expect(prefs.charge).toEqual(["sensor.battery_charge"]);
    });

    it("of the directions of a battery count only without its totals", async () => {
      const directions = {
        stat_energy_to_home: "sensor.to_home",
        stat_energy_to_grid: "sensor.to_grid",
        stat_energy_from_grid: "sensor.from_grid",
        stat_energy_from_solar: "sensor.from_solar",
      };
      const prefs = await read({ type: "battery", ...directions }, { ...BATTERY, ...directions });
      expect(prefs.batteryEnergy).toEqual([
        { id: "sensor.to_home", sign: 1 },
        { id: "sensor.to_grid", sign: 1 },
        { id: "sensor.from_grid", sign: -1 },
        { id: "sensor.from_solar", sign: -1 },
        { id: "sensor.battery_out", sign: 1 },
        { id: "sensor.battery_in", sign: -1 },
      ]);
    });
  });

  describe("the power", () => {
    const POWERS: [string, object, object[]][] = [
      ["as it is", { stat_rate: "sensor.a" }, [{ id: "sensor.a", sign: 1 }]],
      ["inverted", { stat_rate_inverted: "sensor.a" }, [{ id: "sensor.a", sign: -1 }]],
      [
        "of two sensors",
        { stat_rate_from: "sensor.a", stat_rate_to: "sensor.b" },
        [
          { id: "sensor.a", sign: 1 },
          { id: "sensor.b", sign: -1 },
        ],
      ],
    ];

    it.each(POWERS)("is read %s", async (_, power_config, terms) => {
      const prefs = await read({ ...GRID, power_config }, { ...BATTERY, power_config });
      expect(prefs.gridPower).toEqual(terms);
      expect(prefs.batteryPower).toEqual(terms);
      expect(prefs.isPowerWhole).toEqual({ grid: true, solar: true, battery: true });
    });

    it("is read of each entry in the old format of the grid", async () => {
      const { gridPower } = await read({
        type: "grid",
        flow_from: [],
        flow_to: [],
        power: [
          { stat_rate: "sensor.a" },
          { power_config: { stat_rate_inverted: "sensor.b" } },
          "sensor.c",
        ],
      });
      expect(gridPower).toEqual([
        { id: "sensor.a", sign: 1 },
        { id: "sensor.b", sign: -1 },
      ]);
    });

    it("of the directions of a battery is positive where it gives", async () => {
      const power_config = {
        stat_rate_to_home: "sensor.to_home",
        stat_rate_to_grid: "sensor.to_grid",
        stat_rate_from_grid: "sensor.from_grid",
        stat_rate_from_solar: "sensor.from_solar",
      };
      expect((await read({ ...BATTERY, power_config })).batteryPower).toEqual([
        { id: "sensor.to_home", sign: 1 },
        { id: "sensor.to_grid", sign: 1 },
        { id: "sensor.from_grid", sign: -1 },
        { id: "sensor.from_solar", sign: -1 },
      ]);
    });

    it("counts once where Home Assistant made a sensor from the configuration", async () => {
      const { gridPower } = await read({
        ...GRID,
        stat_rate: "sensor.made",
        power_config: { stat_rate_inverted: "sensor.original" },
      });
      expect(gridPower).toEqual([{ id: "sensor.made", sign: 1, madeOf: ["sensor.original"] }]);
    });

    it("is not whole for a kind of which one source has none", async () => {
      const dark = { ...SOLAR, stat_rate: undefined };
      const prefs = await read({ ...GRID, stat_rate: "sensor.grid" }, SOLAR, dark, BATTERY);
      expect(prefs.isPowerWhole).toEqual({ grid: true, solar: false, battery: false });
      expect(prefs.solarPower).toHaveLength(1);
      expect(prefs.roofs).toBe(2);
    });
  });

  it("have the charge of the batteries only where each tells it", async () => {
    const full = { ...BATTERY, stat_soc: "sensor.level" };
    expect((await read(full)).charge).toEqual(["sensor.level"]);
    forgetEnergyPrefs();
    expect((await read(full, { ...BATTERY, stat_soc: undefined })).charge).toEqual([]);
  });

  describe("the cost", () => {
    it("of the source wins over the sensor that Home Assistant made", async () => {
      answers["energy/info"] = {
        cost_sensors: { "sensor.grid_in": "sensor.made", "sensor.night_in": "sensor.night_cost" },
      };
      const { cost } = await read(
        { ...GRID, stat_cost: "tibber:cost_home" },
        { type: "grid", flow_from: [{ stat_energy_from: "sensor.night_in" }], flow_to: [] },
      );
      expect(cost).toEqual(["tibber:cost_home", "sensor.night_cost"]);
    });

    it("is missing where one of several tariffs has none", async () => {
      const night = { stat_energy_from: "sensor.night_in" };
      const day = { stat_energy_from: "sensor.day_in", stat_cost: "sensor.day_cost" };
      const back = { stat_energy_to: "sensor.out" };
      expect((await read({ type: "grid", flow_from: [day], flow_to: [back] })).cost).toEqual([
        "sensor.day_cost",
      ]);
      forgetEnergyPrefs();
      expect((await read({ type: "grid", flow_from: [day, night], flow_to: [] })).cost).toEqual([]);
    });

    it.each([
      ["refuses", new Refusal(new Error("broken"))],
      ["tells it in a way that cannot be read", { cost_sensors: "none" }],
    ])("alone is missing while Home Assistant %s, and asked for again", async (_, answer) => {
      answers["energy/info"] = answer;
      const prefs = await read(GRID);
      expect(prefs.cost).toEqual([]);
      expect(prefs.gridEnergy).toHaveLength(2);
      expect(console.warn).toHaveBeenCalledOnce();
      answers["energy/info"] = { cost_sensors: { "sensor.grid_in": "sensor.made" } };
      await vi.advanceTimersByTimeAsync(5 * MINUTE);
      expect((await read(GRID)).cost).toEqual(["sensor.made"]);
    });

    it("is asked for together with the preferences", () => {
      has(GRID);
      energyPrefs(hass);
      expect(callWS.mock.calls.map(([{ type }]) => type).sort()).toEqual([PREFS, "energy/info"]);
    });
  });

  it("leave out what has another type or the wrong shape", async () => {
    const prefs = await read(
      null,
      "grid",
      { type: "gas", stat_energy_from: "sensor.gas" },
      { type: "home", stat_rate: "sensor.home" },
      { type: "grid", flow_from: "sensor.a", flow_to: [null, { stat_energy_to: 5 }], power: {} },
      { ...BATTERY, stat_energy_to: 7, stat_soc: {}, power_config: [] },
      SOLAR,
    );
    expect(prefs).toEqual({
      gridPower: [],
      solarPower: [{ id: "sensor.roof", sign: 1 }],
      batteryPower: [],
      charge: [],
      gridEnergy: [],
      solarEnergy: [{ id: "sensor.roof_energy", sign: 1 }],
      batteryEnergy: [{ id: "sensor.battery_out", sign: 1 }],
      cost: [],
      isPowerWhole: { grid: false, solar: true, battery: false },
      isEnergyWhole: true,
      roofs: 1,
    });
  });

  it.each([
    ["nothing was set up", "not_found"],
    ["Home Assistant runs without its energy page", "unknown_command"],
  ])("are none where %s, and not asked for again on that day", async (_, code) => {
    answers[PREFS] = new Refusal({ code, message: "No prefs" });
    if (code === "unknown_command") answers["energy/info"] = answers[PREFS];
    energyPrefs(hass);
    await settled();
    expect(energyPrefs(hass)).toEqual({ is: "none" });
    await vi.advanceTimersByTimeAsync(DAY - 1);
    energyPrefs(hass);
    expect(timesAsked()).toBe(1);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("are asked for again soon where a starting Home Assistant does not know them yet", async () => {
    const starting = { ...hass, config: { state: "STARTING" } };
    answers[PREFS] = new Refusal({ code: "unknown_command" });
    answers["energy/info"] = answers[PREFS];
    energyPrefs(starting);
    await settled();
    expect(energyPrefs(starting)).toEqual({ is: "failed" });
    answers["energy/info"] = { cost_sensors: {} };
    has(SOLAR);
    await vi.advanceTimersByTimeAsync(5 * MINUTE);
    energyPrefs({ ...hass, config: { state: "RUNNING" } });
    await settled();
    expect(energyPrefs(hass)).toMatchObject({ prefs: { roofs: 1 } });
  });

  it("stand while Home Assistant starts again", async () => {
    await read(SOLAR);
    await vi.advanceTimersByTimeAsync(DAY);
    answers[PREFS] = new Refusal({ code: "unknown_command" });
    energyPrefs({ ...hass, config: { state: "STARTING" } });
    await settled();
    expect(energyPrefs(hass)).toMatchObject({ prefs: { roofs: 1 } });
  });

  it("are asked for again after a day, and the old ones stand until then", async () => {
    answers[PREFS] = new Refusal({ code: "not_found" });
    energyPrefs(hass);
    await settled();
    await vi.advanceTimersByTimeAsync(DAY);
    has(SOLAR);
    expect(energyPrefs(hass)).toEqual({ is: "none" });
    await settled();
    expect(energyPrefs(hass)).toMatchObject({ prefs: { roofs: 1 } });
    await vi.advanceTimersByTimeAsync(DAY);
    has(SOLAR, SOLAR);
    expect(energyPrefs(hass)).toMatchObject({ prefs: { roofs: 1 } });
    await settled();
    expect(energyPrefs(hass)).toMatchObject({ prefs: { roofs: 2 } });
    expect(timesAsked()).toBe(3);
  });

  it.each([
    ["an error", new Refusal({ code: "unknown_error" })],
    ["an answer that cannot be read", { energy_sources: "none" }],
  ])("have failed after %s, and are asked for again after five minutes", async (_, answer) => {
    answers[PREFS] = answer;
    energyPrefs(hass);
    await settled();
    expect(energyPrefs(hass)).toEqual({ is: "failed" });
    expect(console.warn).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(5 * MINUTE - 1);
    energyPrefs(hass);
    expect(timesAsked()).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect((await read(SOLAR)).solarEnergy).toHaveLength(1);
    expect(timesAsked()).toBe(2);
  });

  it("have failed without a way to ask", () => {
    expect(energyPrefs({ ...hass, callWS: undefined })).toEqual({ is: "failed" });
  });

  it("are asked for once in the same moment, and the listeners are told", async () => {
    has(GRID);
    const listener = vi.fn();
    const stop = onEnergyPrefs(listener);
    expect(energyPrefs(hass)).toEqual({ is: "loading" });
    expect(energyPrefs({ ...hass })).toEqual({ is: "loading" });
    expect(listener).not.toHaveBeenCalled();
    await settled();
    expect(timesAsked()).toBe(1);
    expect(listener).toHaveBeenCalledOnce();
    stop();
    energyPrefs({ ...hass, user: { id: "user-ben" } });
    await settled();
    expect(listener).toHaveBeenCalledOnce();
  });

  it("are not those of another user", async () => {
    await read(GRID);
    expect(energyPrefs({ ...hass, user: { id: "user-ben" } })).toEqual({ is: "loading" });
    await settled();
    expect(energyPrefs(hass).is).toBe("known");
  });

  it("of another connection are not mixed up with a late answer", async () => {
    let answerOld: (answer: unknown) => void = () => undefined;
    answers[PREFS] = new Promise((resolve) => (answerOld = resolve));
    const old = { ...hass, connection: new FakeConnection() };
    energyPrefs(old);
    const current = { ...hass, connection: new FakeConnection() };
    has(GRID);
    energyPrefs(current);
    await settled();
    answerOld({ energy_sources: [SOLAR] });
    await settled();
    expect(energyPrefs(current)).toMatchObject({ prefs: { solarEnergy: [] } });
    expect(energyPrefs(old)).toMatchObject({ prefs: { gridEnergy: [] } });
  });
});
