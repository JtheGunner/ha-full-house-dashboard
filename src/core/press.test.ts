import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { asksToPress, asksToSwitchOn } from "./press";

describe("a button asks before it is pressed", () => {
  const asks = (key: string): boolean => {
    const hass = fixtureHass({}, [{ id: "button.thing", key, device: "thing", state: "unknown" }]);
    return asksToPress(hass, hass.states["button.thing"]!);
  };

  it.each([
    "restart",
    "factory_reset",
    "unlock",
    "trigger_alarm",
    "siren",
    "start_engine",
    "stop_print_job",
    "cancel_job",
    "print_abort",
    "homelink",
    "trigger_homelink",
    "garage_door",
    "enable_keyless_driving",
    "remote_start",
    "honk",
    "horn",
    "smoke_test",
    "bypass_all",
    "images_prune",
  ])("when it is %s", (key) => expect(asks(key)).toBe(true));

  it.each(["volume_up", "media_stop", "stop", "start", "cancel", "feed", "clean", "flash_lights"])(
    "but not when it is %s",
    (key) => expect(asks(key)).toBe(false),
  );
});

describe("a button that stops or cancels", () => {
  const asks = (key: string, ...beside: FixtureEntity[]): boolean => {
    const items = [{ id: "button.thing", key }, ...beside].map((it) => ({
      device: "thing",
      ...it,
    }));
    const hass = fixtureHass({}, items);
    return asksToPress(hass, hass.states["button.thing"]!);
  };
  const state = { id: "sensor.thing_operation", key: "operational_state" };

  it("asks when the device has a program", () => {
    for (const key of ["stop", "cancel", "upperoven_stop"]) expect(asks(key, state)).toBe(true);
    expect(asks("stop", { id: "sensor.thing_time_left" })).toBe(true);
    expect(asks("start", state)).toBe(false);
  });

  it("does not ask for a player, a blind, or where nothing tells of a program", () => {
    expect(asks("stop", state, { id: "media_player.thing" })).toBe(false);
    expect(asks("stop", state, { id: "cover.thing" })).toBe(false);
    expect(asks("stop", { id: "sensor.thing_temperature", key: "temperature" })).toBe(false);
    expect(asks("stop", { ...state, device: "other" })).toBe(false);
  });
});

describe("a switch asks before it is switched on", () => {
  const asks = (more: Partial<FixtureEntity>, state = "off"): boolean => {
    const entity = { id: "switch.thing", device: "thing", state, ...more };
    const hass = fixtureHass({}, [entity]);
    return asksToSwitchOn(hass, hass.states[entity.id]!);
  };

  it.each([
    "engine",
    "siren",
    "siren_alarm_switch",
    "alarm",
    "horn",
    "garage_door",
    "gate",
    "open",
  ])("when it is %s, and never before it is switched off", (key) => {
    expect(asks({ key })).toBe(true);
    expect(asks({ key }, "unknown")).toBe(true);
    expect(asks({ key }, "on")).toBe(false);
  });

  it.each(["garage_light", "engine_heater", "emergency_heat", "visual_alarm_enabled", "pump"])(
    "but not when it is %s",
    (key) => expect(asks({ key })).toBe(false),
  );

  it("but not when it only sets something up", () =>
    expect(asks({ key: "siren", category: "config" })).toBe(false));

  it("by its id where it has no key, but never by the room in it", () => {
    expect(asks({ id: "switch.yard_siren" })).toBe(true);
    expect(asks({ id: "switch.garage" })).toBe(false);
    expect(asks({ id: "switch.garage_door_lamp" })).toBe(false);
  });
});
