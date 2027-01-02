import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { asksToChoose, asksToPress, asksToSwitchOn, isEntrance } from "./press";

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
    "stop_all",
    "suspend_all",
    "stop_charge",
    "generator_manual_start",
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

describe("a button beside a gate", () => {
  const asks = (key: string, deviceClass: string): boolean => {
    const hass = fixtureHass({}, [
      { id: "button.thing", key, device: "thing" },
      { id: "cover.thing", device: "thing", attributes: { device_class: deviceClass } },
    ]);
    return asksToPress(hass, hass.states["button.thing"]!);
  };

  it("asks for every way to open it", () => {
    for (const key of ["go_to_alias_pedestrian", "go_to_alias_partial"]) {
      expect(asks(key, "gate")).toBe(true);
      expect(asks(key, "shutter")).toBe(false);
    }
    for (const key of ["close", "stop", "identify"]) expect(asks(key, "gate")).toBe(false);
    // The boot of a car.
    expect(asks("flash_lights", "door")).toBe(false);
  });
});

describe("a cover without a class", () => {
  it.each([
    ["cover.garage", true],
    ["cover.front_gate", true],
    ["cover.garage_2", true],
    ["cover.garage_blind", false],
    ["cover.living_room", false],
  ])("%s lets somebody in: %s", (entity_id, expected) => {
    const state = fixtureHass({}, [{ id: entity_id }]).states[entity_id]!;
    expect(isEntrance(state)).toBe(expected);
  });
});

describe("a list asks before an option is chosen", () => {
  const asks = (key: string, option: string, ...beside: FixtureEntity[]): boolean => {
    const all = [{ id: "select.thing", key }, ...beside].map((it) => ({ device: "thing", ...it }));
    return asksToChoose(fixtureHass({}, all), "select.thing", option);
  };
  const program = { id: "sensor.thing_state", key: "job_state" };

  it("that ends a program", () => {
    for (const option of ["stop", "power_off", "Cancel"])
      expect(asks("operating_state", option, program)).toBe(true);
    expect(asks("operating_state", "run", program)).toBe(false);
    expect(asks("operating_state", "stop")).toBe(false);
    expect(asks("air_purify", "stop", program, { id: "climate.thing" })).toBe(false);
  });

  it("that opens a gate", () => {
    expect(asks("open_closed_pedestrian", "pedestrian")).toBe(true);
    expect(asks("open_closed_partial", "open")).toBe(true);
    expect(asks("open_closed_partial", "closed")).toBe(false);
    for (const key of ["valve", "water_valve", "valve_control"]) {
      expect(asks(key, "open")).toBe(true);
      expect(asks(key, "closed")).toBe(false);
    }
    expect(asks("valve_mode", "open")).toBe(false);
    expect(asks("door_lock_operating_mode", "no_remote_lock_unlock")).toBe(false);
  });

  it("that leaves out a zone of an alarm system", () =>
    expect(asks("active_zones", "")).toBe(true));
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
    "valve",
    "shutoff_valve",
    "valve_controller",
    "generator_manual_start",
    "dcgenset_start",
  ])("when it is %s, and never before it is switched off", (key) => {
    expect(asks({ key })).toBe(true);
    expect(asks({ key }, "unknown")).toBe(true);
    expect(asks({ key }, "on")).toBe(false);
  });

  it.each([
    "garage_light",
    "engine_heater",
    "emergency_heat",
    "visual_alarm_enabled",
    "valve_detection",
    "pump",
  ])("but not when it is %s", (key) => expect(asks({ key })).toBe(false));

  it.each(["restart", "factory_reset", "shutdown"])("when it is %s, also as a setting", (word) => {
    expect(asks({ key: word, category: "config" })).toBe(true);
    expect(asks({ id: `switch.node_${word}`, category: "config" })).toBe(true);
    expect(asks({ key: `auto_${word}`, category: "config" })).toBe(false);
    expect(asks({ id: `switch.node_${word}_2`, category: "config" })).toBe(true);
    expect(asks({ id: `switch.node_daily_${word}` })).toBe(false);
  });

  it("but not when it only sets something up", () =>
    expect(asks({ key: "siren", category: "config" })).toBe(false));

  it("by its id where it has no key, but never by the room in it", () => {
    expect(asks({ id: "switch.yard_siren" })).toBe(true);
    for (const id of ["front_gate", "gate", "gate_2", "garage_opener", "front_door", "garagentor"])
      expect(asks({ id: `switch.${id}` })).toBe(true);
    for (const id of ["water_valve", "valve_2", "valve_garden", "hauptventil", "ventil_garten"])
      expect(asks({ id: `switch.${id}` })).toBe(true);
    for (const id of ["valve_child_lock", "radiator_valve_schedule", "ventilation"])
      expect(asks({ id: `switch.${id}` })).toBe(false);
    expect(asks({ id: "switch.garage" })).toBe(false);
    expect(asks({ id: "switch.garage_door_lamp" })).toBe(false);
  });
});
