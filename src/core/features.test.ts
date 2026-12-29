import { describe, expect, it } from "vitest";
import { canSwitch, CLIMATE, FAN, isSwitchedOn, MEDIA } from "./features";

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
  ])("%s %s with features %i: %s", (id, state, features, expected) => {
    expect(canSwitch(entity(id, state, features))).toBe(expected);
  });
});

describe("isSwitchedOn", () => {
  it("is about the device, not about whether it is working right now", () => {
    expect(isSwitchedOn(entity("climate.a", "heat"))).toBe(true);
    expect(isSwitchedOn(entity("media_player.a", "idle"))).toBe(true);
    expect(isSwitchedOn(entity("media_player.a", "standby"))).toBe(false);
  });
});
