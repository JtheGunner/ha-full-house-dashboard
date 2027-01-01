import { describe, expect, it } from "vitest";
import {
  canSwitch,
  CLIMATE,
  FAN,
  humidityLimits,
  isSwitchedOn,
  MEDIA,
  SIREN,
  snapHumidity,
  WATER_HEATER,
} from "./features";

const entity = (entity_id: string, state: string, supported_features = 0) => ({
  entity_id,
  state,
  attributes: { supported_features },
});

describe("canSwitch", () => {
  it.each([
    ["light.a", "on", 0, true],
    ["input_boolean.a", "off", 0, true],
    ["light.a", "unavailable", 0, false],
    ["lock.a", "locked", 0, false],
    ["cover.a", "open", 0, false],
    ["fan.a", "off", FAN.TURN_ON, true],
    ["fan.a", "off", FAN.TURN_OFF, false],
    ["climate.a", "heat", CLIMATE.TURN_OFF, true],
    ["climate.a", "heat", CLIMATE.TURN_ON, false],
    ["media_player.a", "standby", MEDIA.TURN_ON, true],
    ["media_player.a", "idle", MEDIA.TURN_ON, false],
    ["humidifier.a", "off", 0, true],
    ["water_heater.a", "off", WATER_HEATER.TURN_ON, true],
    ["water_heater.a", "eco", WATER_HEATER.TURN_OFF, true],
    ["water_heater.a", "eco", WATER_HEATER.TARGET | WATER_HEATER.MODE, false],
    ["siren.a", "on", SIREN.TURN_ON | SIREN.TURN_OFF, true],
    ["siren.a", "on", SIREN.TURN_ON, false],
    ["siren.a", "off", SIREN.TURN_ON | SIREN.TURN_OFF, false],
    ["siren.a", "unknown", SIREN.TURN_ON | SIREN.TURN_OFF, false],
  ])("%s %s with features %i: %s", (id, state, features, expected) => {
    expect(canSwitch(entity(id, state, features))).toBe(expected);
  });

  it.each([
    [["fan_only"], false],
    [[], false],
    [["off", "heat"], true],
    [["auto", "heat"], true],
  ])("needs a mode to switch a thermostat to: %j", (hvac_modes, expected) => {
    const thermostat = entity("climate.a", "heat", CLIMATE.TURN_ON | CLIMATE.TURN_OFF);
    const attributes = { ...thermostat.attributes, hvac_modes };
    expect(canSwitch({ ...thermostat, attributes })).toBe(expected);
  });
});

describe("isSwitchedOn", () => {
  it("is about the device, not about whether it is working right now", () => {
    expect(isSwitchedOn(entity("climate.a", "heat"))).toBe(true);
    expect(isSwitchedOn(entity("media_player.a", "idle"))).toBe(true);
    expect(isSwitchedOn(entity("media_player.a", "standby"))).toBe(false);
  });
});

describe("snapHumidity", () => {
  const humidifier = (attributes: object) => ({
    entity_id: "humidifier.a",
    state: "on",
    attributes: { ...attributes },
  });

  it.each([
    [{}, 47.4, 47],
    [{ min_humidity: 30, max_humidity: 80 }, 10, 30],
    [{ min_humidity: 30, max_humidity: 80 }, 95, 80],
    [{ min_humidity: 30, max_humidity: 80, target_humidity_step: 5 }, 47, 45],
    [{ min_humidity: 30, max_humidity: 78, target_humidity_step: 10 }, 78, 70],
    [{ min_humidity: 30.5, max_humidity: 79.5 }, 0, 31],
    [{ min_humidity: null, max_humidity: "?", target_humidity_step: 0 }, 101, 100],
  ])("with %o: %d becomes %i", (attributes, wanted, expected) => {
    expect(snapHumidity(humidifier(attributes), wanted)).toBe(expected);
  });

  it("never leaves what Home Assistant takes for a percentage", () => {
    const odd = humidifier({ min_humidity: -5, max_humidity: 120 });
    expect(humidityLimits(odd)).toEqual({ min: 0, max: 100 });
  });
});
