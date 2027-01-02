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
    "dcgenset_enable_remote_start_mode",
  ])("when it is %s, and never before it is switched off", (key) => {
    expect(asks({ key })).toBe(true);
    expect(asks({ key }, "unknown")).toBe(true);
    expect(asks({ key }, "on")).toBe(false);
  });

  it.each(["garage_light", "engine_heater", "emergency_heat", "visual_alarm_enabled", "pump"])(
    "but not when it is %s",
    (key) => expect(asks({ key })).toBe(false),
  );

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
    expect(asks({ id: "switch.garage" })).toBe(false);
    expect(asks({ id: "switch.garage_door_lamp" })).toBe(false);
  });
});

describe("a valve that is a switch or a list", () => {
  const asks = (id: string, more: Partial<FixtureEntity> = {}): boolean[] => {
    const both = ["switch", "select"].map((domain) => `${domain}.${id}`);
    const hass = fixtureHass(
      {},
      both.map((it) => ({ id: it, state: "off", ...more })),
    );
    return [asksToSwitchOn(hass, hass.states[both[0]!]!), asksToChoose(hass, both[1]!, "open")];
  };

  it.each([
    ...["water_valve", "valve_2", "valve_garden", "valve_heating", "protection_valve"],
    ...["hauptventil", "ventil_garten", "garden_valves"],
    ...["valve1", "ventil_2", "watervalve", "valve_north_block", "valve_at_the_clock"],
    ...["absperrhahn", "haupthahn_keller", "water_shutoff"],
    ...["wasserabsperrung", "ventilsteuerung", "gas_valve_unit_2"],
  ])("asks before it opens: %s", (id) => {
    expect(asks(id)).toEqual([true, true]);
    expect(asks("thing", { key: id })).toEqual([true, true]);
  });

  it("is told by its id where the key only says what flows", () =>
    expect(asks("protection_valve_cold", { key: "supply" })).toEqual([true, true]));

  it("is told by a key that only says water, which is its supply", () =>
    expect(asks("hub_water_supply", { key: "water" })).toEqual([true, false]));

  it("is told by its key whatever its id says, which anybody can change", () => {
    for (const id of ["garden_schedule", "garden_lights", "rainmachine_1"])
      expect(asks(id, { key: "valve" })).toEqual([true, true]);
  });

  it("opens with every option of its list that does not close it", () => {
    const options = ["zu", "50 %", "Auf", "Schließen", "0%", "halb geschlossen"];
    const hass = fixtureHass({}, [{ id: "select.ventil", attributes: { options } }]);
    expect(options.filter((option) => asksToChoose(hass, "select.ventil", option))).toEqual([
      "50 %",
      "Auf",
      "halb geschlossen",
    ]);
    const other = { id: "select.ventil_sensor", attributes: { options: ["intern", "extern"] } };
    expect(asksToChoose(fixtureHass({}, [other]), other.id, "extern")).toBe(false);
  });

  it("asks also as a part of a group", () => {
    const group = (...entity_id: string[]): boolean => {
      const all = [{ id: "switch.garden", attributes: { entity_id } }, { id: "switch.valve" }];
      return asksToSwitchOn(fixtureHass({}, all), { entity_id: "switch.garden", state: "off" });
    };
    expect(group("switch.pump", "switch.valve")).toBe(true);
    expect(group("switch.pump", "switch.garden")).toBe(false);
  });

  it.each([
    ...["valve_garden_schedule", "radiator_valve_away_mode", "radiator_valve_frost_protection"],
    ...["valve_window_detection", "valve_type", "valve_mode", "ventil_kindersicherung"],
  ])("does not ask for %s", (id) => {
    expect(asks(id)).toEqual([false, false]);
    // The device is called after its valve, and only the key names the setting.
    expect(asks("radiator_valve", { key: id })).toEqual([false, false]);
  });

  it.each(["valve_child_lock", "valve_1_child_lock", "valve_auto_lock"])(
    "does not ask before %s is switched on",
    (id) => expect(asks(id)[0]).toBe(false),
  );

  it("is not meant by ventilation", () => expect(asks("ventilation")).toEqual([false, false]));

  it("closes at once", () => {
    const hass = fixtureHass({}, [{ id: "switch.valve", state: "on" }, { id: "select.valve" }]);
    expect(asksToSwitchOn(hass, hass.states["switch.valve"]!)).toBe(false);
    expect(asksToChoose(hass, "select.valve", "closed")).toBe(false);
  });
});

describe("a switch that waters the garden", () => {
  const asks = (id: string, more: Partial<FixtureEntity> = {}): boolean => {
    const entity = { id: `switch.${id}`, state: "off", ...more };
    const hass = fixtureHass({}, [entity]);
    return asksToSwitchOn(hass, hass.states[entity.id]!);
  };

  it.each([
    ...["irrigation", "irrigation_switch", "garden_watering", "watering_2", "lawn_sprinkler"],
    ...["sprinklers", "rain_bird_sprinkler_3", "bewasserung", "bewaesserung_hochbeet"],
    ...["gartenbewasserung", "bewasserungspumpe", "rasensprenger", "beregnung_rasen"],
    ...["rasensprinkler", "sprinkleranlage", "rasenberegner", "rasensprengerpumpe"],
    ...["smart_irrigation", "bewaesserungsanlage"],
    ...["garten_bewassern", "garten_bewaessern", "rasen_sprengen", "rasen_beregnen"],
  ])("asks by its id: %s", (id) => expect(asks(id)).toBe(true));

  it("asks by its key, whatever it is called", () => {
    for (const key of ["watering", "manual_watering"]) expect(asks("lawn", { key })).toBe(true);
  });

  it.each([
    "gardena_bluetooth",
    "hydrawise",
    "melnor",
    "rachio",
    "rainbird",
    "rainmachine",
    "yardian",
  ])("asks for a zone of %s, which is called after the lawn", (platform) =>
    expect(asks("front_lawn", { platform })).toBe(true),
  );

  it("asks for a schedule that the switch starts", () =>
    expect(asks("front_lawn_schedule", { platform: "rachio" })).toBe(true));

  it("does not ask for a setting of such a controller", () => {
    for (const key of ["standby", "rain_delay"])
      expect(asks("garden", { platform: "rachio", key })).toBe(false);
    expect(asks("lawn", { platform: "melnor", key: "frequency" })).toBe(false);
    expect(asks("lawn", { platform: "hydrawise", key: "auto_watering" })).toBe(false);
    expect(asks("lawn_enabled", { platform: "rainmachine", category: "config" })).toBe(false);
  });

  it.each([
    ...["irrigation_rain_delay", "irrigation_schedule", "irrigation_pause", "irrigation_led"],
    ...["bewasserung_automatik", "bewasserungsautomatik", "bewasserungspause"],
    ...["bewasserungszeitplan", "irrigation_rain_sensor"],
    ...["automatic_irrigation", "automatische_bewasserung"],
    ...["front_lawn", "pump", "water_heater", "fountain"],
  ])("does not ask for a setting or anything else: %s", (id) => expect(asks(id)).toBe(false));

  it("lets the key of a setting decide on a device that is called after the watering", () => {
    for (const key of ["child_lock", "pause", "standby"])
      expect(asks("irrigation", { key })).toBe(false);
  });

  it("is switched off without a question", () =>
    expect(asks("irrigation", { state: "on" })).toBe(false));

  it("asks for a group that waters with the others", () => {
    const entity_id = ["switch.pump", "switch.irrigation"];
    const all = [{ id: "switch.garden", attributes: { entity_id } }, { id: "switch.irrigation" }];
    const hass = fixtureHass({}, [...all, { id: "switch.pump" }]);
    expect(asksToSwitchOn(hass, { entity_id: "switch.garden", state: "off" })).toBe(true);
  });
});
