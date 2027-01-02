import { describe, expect, it } from "vitest";
import type { Fact } from "./inventory";
import { isEveryday, meaningOf, speaksOfHealth } from "./meanings";

const fact = (rest: Partial<Fact>): Fact => ({
  id: "",
  domain: "sensor",
  deviceClass: "",
  unit: "",
  stateClass: "",
  options: [],
  features: 0,
  key: "",
  platform: "",
  position: 0,
  ...rest,
});

describe("meaningOf", () => {
  it.each([
    [{ unit: "steps" }, "activity steps"],
    [{ key: "flights_climbed" }, "activity floors"],
    [{ key: "active_calories", deviceClass: "energy", unit: "kcal" }, "activity calories"],
    [{ key: "active_minutes", unit: "min" }, "activity minutes"],
    [{ deviceClass: "distance", unit: "km" }, "activity distance"],
    [{ key: "resting_heart_rate" }, "health pulse"],
    [{ deviceClass: "weight", unit: "kg" }, "health weight"],
    [{ deviceClass: "blood_glucose_concentration", unit: "mg/dL" }, "health glucose"],
    [{ key: "sleep_duration", unit: "h" }, "health sleep"],
    [{ key: "body_fat", unit: "%" }, "health body"],
    [{ key: "respiratory_rate" }, "health breath"],
    [{ key: "systolic_blood_pressure", unit: "mmHg" }, "health pressure"],
    [{ deviceClass: "data_size", unit: "GB" }, "technology storage"],
    [{ unit: "Mbit/s" }, "technology traffic"],
    [{ key: "cpu_used", unit: "%" }, "technology load"],
    [{ unit: "ms" }, "technology latency"],
    [
      { domain: "binary_sensor", deviceClass: "problem", category: "diagnostic" },
      "technology fault",
    ],
    [{ deviceClass: "power", unit: "W" }, "energy power"],
    [{ deviceClass: "energy", unit: "kWh" }, "energy energy"],
    [{ deviceClass: "energy", unit: "kWh", key: "grid_import" }, "energy grid"],
    [{ deviceClass: "aqi" }, "environment air"],
    [{ key: "pollen_birch" }, "environment pollen"],
    [{ key: "uv_index" }, "environment uv"],
    [{ unit: "gCO2eq/kWh" }, "environment carbon"],
    [{ key: "repositories" }, "development repositories"],
    [{ key: "latest_commit" }, "development changes"],
    [{ key: "open_pull_requests" }, "development reviews"],
    [{ key: "issues_open" }, "development tickets"],
    [{ key: "latest_release" }, "development releases"],
    [{ key: "build_result" }, "development builds"],
    [{ key: "stars" }, "development popularity"],
    [{ domain: "binary_sensor", key: "build_failed" }, "development builds"],
    [{ domain: "media_player" }, "media player"],
    [{ domain: "media_player", key: "sleep" }, "media player"],
  ] as [Partial<Fact>, string][])("reads %j as %s", (rest, expected) => {
    const meaning = meaningOf(fact(rest));
    expect(`${meaning?.field} ${meaning?.name}`).toBe(expected);
  });

  it("takes a problem for a fault, whatever its key speaks of", () => {
    const problem = { domain: "binary_sensor", deviceClass: "problem" };
    for (const key of ["body_sensor", "sleep_tracking", "steps"])
      expect(meaningOf(fact({ ...problem, key }))).toEqual({ field: "technology", name: "fault" });
  });

  it.each([
    [{}],
    [{ domain: "binary_sensor", deviceClass: "connectivity", category: "diagnostic" }],
    [{ domain: "binary_sensor", deviceClass: "running", key: "build", category: "diagnostic" }],
    [{ key: "uvular" }],
    [{ key: "total_calories", deviceClass: "energy", unit: "kcal" }],
    [{ key: "active_days_this_month", unit: "d" }],
    [{ key: "cpu_used", unit: "%", category: "diagnostic" }],
    [{ deviceClass: "weight", unit: "g" }],
    [{ domain: "switch", key: "issues" }],
    // "Power detected" and the like: a yes or no is no measured value.
    [{ domain: "binary_sensor", deviceClass: "power" }],
    [{ domain: "binary_sensor", deviceClass: "power", key: "grid_power" }],
    [{ domain: "binary_sensor", key: "steps_goal_reached" }],
    [{ domain: "binary_sensor", deviceClass: "occupancy", key: "body_detected" }],
    [{ domain: "binary_sensor", key: "sleep" }],
    [{ domain: "binary_sensor", key: "heart_rate_alarm" }],
    [{ domain: "binary_sensor", key: "uv_protection" }],
    [{ domain: "binary_sensor", key: "pollen_warning" }],
    [{ domain: "number", deviceClass: "power", unit: "W" }],
    [{ domain: "number", deviceClass: "distance", unit: "m" }],
    [{ domain: "sensor", deviceClass: "problem" }],
  ] as [Partial<Fact>][])("does not guess what %j means", (rest) => {
    expect(meaningOf(fact(rest))).toBeUndefined();
  });
});

describe("speaksOfHealth", () => {
  it.each([
    [{ key: "resting_heart_rate" }],
    [{ deviceClass: "weight", unit: "kg" }],
    // States say it as well, although they measure nothing.
    [{ domain: "binary_sensor", key: "sleep" }],
    [{ domain: "binary_sensor", key: "heart_rate_alarm" }],
    // What another field takes for its own.
    [{ key: "active_heart_minutes", unit: "min" }],
  ] as [Partial<Fact>][])("is true for %j", (rest) => {
    expect(speaksOfHealth(fact(rest))).toBe(true);
  });

  it.each([
    [{}],
    [{ key: "steps" }],
    [{ deviceClass: "weight", unit: "g" }],
    [{ key: "sleep", category: "config" }],
    [{ domain: "binary_sensor", key: "sleep", category: "diagnostic" }],
    [{ domain: "binary_sensor", deviceClass: "problem", key: "body_sensor" }],
    [{ domain: "switch", key: "sleep" }],
    [{ domain: "number", deviceClass: "weight", unit: "kg" }],
  ] as [Partial<Fact>][])("is false for %j", (rest) => {
    expect(speaksOfHealth(fact(rest))).toBe(false);
  });
});

describe("isEveryday", () => {
  it.each([
    "volume_storage",
    "volume",
    "volume_flow_rate",
    "water",
    "gas",
    "monetary",
    "ph",
    "precipitation",
  ])("counts %s as everyday", (deviceClass) => {
    expect(isEveryday(fact({ deviceClass }))).toBe(true);
  });

  it.each(["", "pressure", "voltage"])("does not count the class '%s'", (deviceClass) => {
    expect(isEveryday(fact({ deviceClass }))).toBe(false);
  });
});
