import { describe, expect, it } from "vitest";
import {
  ADA,
  BEN,
  discover,
  homeWith,
  measured,
  phone,
  scale,
  sleepMat,
  watch,
} from "../../../test/activity";
import type { FixtureEntity } from "../../../test/fixture";
import { person, tracker } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import { hasPageValues, isHiddenValue, type PersonalDevice } from "./personal";
import type { Fact } from "./inventory";
import { isSyncTime, kindOf } from "./value-kinds";

const found = (entities: FixtureEntity[], topics?: TopicsConfig): PersonalDevice[] =>
  discover(homeWith(entities), topics).discovery.personal;
const owners = (entities: FixtureEntity[], topics?: TopicsConfig) =>
  Object.fromEntries(found(entities, topics).map(({ id, owner }) => [id, owner]));

const fact = (key: string, unit = "", deviceClass = "", rest: Partial<Fact> = {}): Fact => ({
  ...{ id: "sensor.x", domain: "sensor", platform: "x", stateClass: "", options: [] },
  ...{ features: 0, position: 0 },
  key,
  unit,
  deviceClass,
  ...rest,
});

describe("the kind of a value", () => {
  it.each([
    ["steps", fact("steps", "steps")],
    ["steps", fact("activity_steps_today", "steps")],
    ["steps", fact("", "steps")],
    ["distance", fact("", "km", "distance")],
    ["floors", fact("floors_ascended", "floors")],
    ["calories", fact("active_calories_burnt_today", "calories")],
    ["resting_pulse", fact("resting_heart_rate", "bpm")],
    ["pulse", fact("heart_pulse", "bpm")],
    ["weight", fact("", "kg", "weight")],
    ["asleep", fact("total_sleep_time", "h", "duration")],
    ["asleep", fact("sleep_asleep", "min", "duration")],
    ["deep", fact("deep_sleep", "s", "duration")],
    ["rem", fact("sleep_rem", "min")],
    ["light", fact("light_sleep", "s")],
    ["awake", fact("sleep_awake", "min")],
    ["sleep_start", fact("sleep_start_time", "", "timestamp")],
    ["sleep_end", fact("sleep_end_time", "", "timestamp")],
  ])("is %s", (kind, value) => expect(kindOf(value)).toBe(kind));

  it.each([
    ["a goal", fact("step_goal", "steps")],
    ["all energy of a day", fact("total_calories", "kcal", "energy")],
    ["a height", fact("elevation", "m", "distance")],
    ["floors down", fact("floors_descended", "floors")],
    ["variability", fact("heart_rate_variability", "ms")],
    ["an average", fact("average_heart_rate", "bpm")],
    ["muscles", fact("muscle_mass", "kg", "weight")],
    ["food", fact("total_fat", "g", "weight")],
    ["time in bed", fact("sleep_in_bed", "min", "duration")],
    ["falling asleep", fact("sleep_to_fall_asleep", "min", "duration")],
    ["a setting", fact("steps", "steps", "", { category: "config" })],
  ])("is none for %s", (_, value) => expect(kindOf(value)).toBeUndefined());

  it("knows a synchronisation by its key and not every time", () => {
    expect(isSyncTime(fact("last_sync_time", "", "timestamp"))).toBe(true);
    expect(isSyncTime(fact("firmware_last_update", "", "timestamp"))).toBe(false);
  });
});

describe("devices that tell about a person", () => {
  it("are recognised in several shapes, whatever their integration is called", () => {
    const devices = found([...watch(), ...phone(), ...scale(), ...sleepMat(), ADA]);
    const kinds = Object.fromEntries(
      devices.map((device) => [device.id, Object.keys(device.kinds).sort().join(" ")]),
    );
    expect(kinds).toEqual({
      watch:
        "asleep awake calories deep distance floors light rem resting_pulse sleep_end sleep_start steps",
      phone: "distance steps",
      scale: "weight",
      mat: "deep light rem",
    });
    expect(devices.every(hasPageValues)).toBe(true);
    const syncs = devices.find(({ id }) => id === "watch")!.syncs;
    expect(syncs).toEqual(["sensor.band_last_sync_time"]);
  });

  it("belong to the only person of a home", () => {
    expect(owners([...watch(), ...scale(), ADA])).toEqual({
      watch: "person.ada",
      scale: "person.ada",
    });
  });

  it("belong to whom a tracker on the same device is assigned, and to nobody else", () => {
    expect(owners([...watch(), ...phone(), ADA, BEN])).toEqual({
      watch: undefined,
      phone: "person.ada",
    });
  });

  it("belong to nobody when two people share the tracker, or there is no person", () => {
    const cleo = person("cleo", "home", ["phone"]);
    expect(owners([...phone(), ADA, cleo])).toEqual({ phone: undefined });
    expect(owners(watch())).toEqual({ watch: undefined });
  });

  it("do not belong to somebody because of a name", () => {
    const named = watch().map((entity) => ({ ...entity, deviceName: "Watch of Ada" }));
    expect(owners([...named, ADA, BEN])).toEqual({ watch: undefined });
  });

  it("belong to whom the user names, until that person is gone", () => {
    const entities = [...watch(), ...phone(), ADA, BEN];
    const chosen = { watch: "person.ben", phone: "person.ben" };
    expect(owners(entities, { owners: chosen })).toEqual(chosen);
    expect(owners(entities, { owners: { watch: "person.zoe" } }).watch).toBeUndefined();
  });

  it("are none once they are left out", () => {
    expect(found([...watch(), ADA], { sources: { watch: "leave_out" } })).toEqual([]);
  });
});

describe("a value that is hidden", () => {
  const ENTITIES = [
    ...watch(),
    ...phone(),
    measured("phone", "battery", "80", { unit: "%", kind: "battery", platform: "mobile_app" }),
    tracker("bens_phone", "home", { device: "other", type: "gps" }),
    measured("weather", "temperature", "3", { unit: "°C", kind: "temperature" }),
    ADA,
    BEN,
  ];
  const hidden = (user: string, topics?: TopicsConfig, isAdmin = false): string[] => {
    const hass = homeWith(ENTITIES, { user, isAdmin });
    const { discovery } = discover(hass, topics);
    return ENTITIES.map(({ id }) => id).filter((id) => isHiddenValue(hass, discovery, id));
  };

  it("is every one of a watch of nobody, also for an administrator", () => {
    const all = watch()
      .map(({ id }) => id)
      .filter((id) => id !== "sensor.band_last_sync_time");
    expect(hidden("ada", undefined, true)).toEqual(all);
    expect(hidden("ada", { sources: { watch: "leave_out" } })).toEqual(all);
  });

  it("is none for the person, but for everybody else, without battery and position", () => {
    const topics = { owners: { watch: "person.ada" } };
    expect(hidden("ada", topics)).toEqual([]);
    const ben = hidden("ben", topics, true);
    expect(ben).toContain("sensor.watch_steps");
    expect(ben).toContain("sensor.phone_distance");
    for (const id of ["sensor.phone_battery", "device_tracker.phone", "sensor.weather_temperature"])
      expect(ben).not.toContain(id);
  });
});
