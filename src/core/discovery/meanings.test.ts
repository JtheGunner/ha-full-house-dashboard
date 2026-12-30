import { describe, expect, it } from "vitest";
import type { Fact } from "./inventory";
import { isEveryday, meaningOf } from "./meanings";

const fact = (rest: Partial<Fact>): Fact => ({
  id: "",
  domain: "sensor",
  deviceClass: "",
  unit: "",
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
    [{ key: "resting_heart_rate" }, "health pulse"],
    [{ deviceClass: "weight", unit: "kg" }, "health weight"],
    [{ deviceClass: "data_size", unit: "GB" }, "technology storage"],
    [{ unit: "Mbit/s" }, "technology traffic"],
    [{ key: "cpu_used", unit: "%" }, "technology load"],
    [
      { domain: "binary_sensor", deviceClass: "problem", category: "diagnostic" },
      "technology fault",
    ],
    [{ deviceClass: "energy", unit: "kWh" }, "energy energy"],
    [{ deviceClass: "energy", unit: "kWh", key: "grid_import" }, "energy grid"],
    [{ deviceClass: "aqi" }, "environment air"],
    [{ key: "open_pull_requests" }, "development reviews"],
    [{ key: "issues_open" }, "development tickets"],
    [{ domain: "media_player" }, "media player"],
  ] as [Partial<Fact>, string][])("reads %j as %s", (rest, expected) => {
    const meaning = meaningOf(fact(rest));
    expect(`${meaning?.field} ${meaning?.name}`).toBe(expected);
  });

  it.each([
    [{}],
    [{ key: "uvular" }],
    [{ key: "total_calories", deviceClass: "energy", unit: "kcal" }],
    [{ key: "active_days_this_month", unit: "d" }],
    [{ key: "cpu_used", unit: "%", category: "diagnostic" }],
    [{ deviceClass: "weight", unit: "g" }],
    [{ domain: "switch", key: "issues" }],
  ] as [Partial<Fact>][])("does not guess what %j means", (rest) => {
    expect(meaningOf(fact(rest))).toBeUndefined();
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
