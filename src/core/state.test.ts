import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import {
  brightnessPercent,
  canDim,
  formatDegrees,
  formatTime,
  hasOnOff,
  isActive,
  isUnavailable,
  lookOf,
  reportedNumber,
  reportedState,
  stateText,
  temperatureOf,
} from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

const entity = (
  entity_id: string,
  state: string,
  attributes: Record<string, unknown> = {},
): HassEntityState => ({ entity_id, state, attributes });

describe("isActive", () => {
  it.each([
    ["light.a", "on", {}, true],
    ["light.a", "off", {}, false],
    ["cover.a", "open", {}, true],
    ["cover.a", "closed", {}, false],
    ["vacuum.a", "docked", {}, false],
    ["vacuum.a", "cleaning", {}, true],
    ["lock.a", "locked", {}, false],
    ["lock.a", "unlocked", {}, true],
    ["media_player.a", "standby", {}, false],
    ["light.a", "unavailable", {}, false],
    ["light.a", "unknown", {}, false],
    ["climate.a", "heat", { hvac_action: "heating" }, true],
    ["climate.a", "heat", { hvac_action: "idle" }, false],
    ["climate.a", "heat", {}, true],
    ["climate.a", "off", {}, false],
    ["climate.a", "unavailable", {}, false],
    ["climate.a", "unknown", {}, false],
  ])("%s %s %j is %s", (id, state, attributes, expected) => {
    expect(isActive(entity(id, state, attributes))).toBe(expected);
  });

  it("is false without a state", () => {
    expect(isActive(undefined)).toBe(false);
    expect(isUnavailable(undefined)).toBe(true);
  });
});

describe("hasOnOff", () => {
  it.each([
    ["sensor.a", false],
    ["event.a", false],
    ["number.a", false],
    ["input_number.a", false],
    ["select.a", false],
    ["input_select.a", false],
    ["text.a", false],
    ["input_text.a", false],
    ["date.a", false],
    ["time.a", false],
    ["datetime.a", false],
    ["input_datetime.a", false],
    ["weather.a", false],
    ["sun.sun", false],
    ["image.a", false],
    ["counter.a", false],
    ["todo.a", false],
    ["zone.home", false],
    ["light.a", true],
    ["switch.a", true],
    ["binary_sensor.a", true],
    ["cover.a", true],
    ["climate.a", true],
    ["media_player.a", true],
    ["lock.a", true],
    ["vacuum.a", true],
    ["person.a", true],
    ["script.a", true],
    ["input_boolean.a", true],
  ])("%s: %s", (id, expected) => {
    expect(hasOnOff(id)).toBe(expected);
  });
});

describe("lookOf", () => {
  it("prefers the device class to the domain, and an own icon to both", () => {
    expect(lookOf(entity("media_player.a", "on")).icon).toBe("mdi:speaker");
    expect(lookOf(entity("media_player.a", "on", { device_class: "tv" })).icon).toBe(
      "mdi:television",
    );
    expect(lookOf(entity("light.a", "on", { icon: "mdi:lamp" }))).toEqual({
      icon: "mdi:lamp",
      kind: "light",
    });
    expect(lookOf(undefined).icon).toBe("mdi:eye-outline");
  });

  it("tells air conditioners, blinds and open locks apart", () => {
    const hvac_modes = ["off", "heat", "cool"];
    expect(lookOf(entity("climate.a", "heat")).icon).toBe("mdi:radiator");
    expect(lookOf(entity("climate.a", "heat", { hvac_modes }))).toEqual({
      icon: "mdi:air-conditioner",
      kind: "heat",
    });
    expect(lookOf(entity("climate.a", "cool", { hvac_modes })).kind).toBe("cool");
    expect(lookOf(entity("cover.a", "open", { device_class: "blind" })).icon).toBe("mdi:blinds");
    expect(lookOf(entity("lock.a", "locked")).icon).toBe("mdi:lock-outline");
    expect(lookOf(entity("lock.a", "unlocked")).icon).toBe("mdi:lock-open-variant-outline");
  });

  it("shows gates, garages and alarm systems as what they are", () => {
    const iconOf = (id: string, device_class?: string): string =>
      lookOf(entity(id, "closed", { device_class })).icon;
    expect(iconOf("cover.a", "garage")).toBe("mdi:garage");
    expect(iconOf("cover.a", "gate")).toBe("mdi:gate");
    expect(iconOf("binary_sensor.a", "garage_door")).toBe("mdi:garage");
    expect(iconOf("binary_sensor.a", "opening")).toBe("mdi:door");
    expect(iconOf("alarm_control_panel.a")).toBe("mdi:shield-home-outline");
    expect(iconOf("person.a")).toBe("mdi:account-outline");
  });

  it.each([
    ["binary_sensor.a", "window", "off", "mdi:window-closed-variant"],
    ["binary_sensor.a", "window", "on", "mdi:window-open-variant"],
    ["binary_sensor.a", "door", "on", "mdi:door-open"],
    ["binary_sensor.a", "opening", "on", "mdi:door-open"],
    ["binary_sensor.a", "garage_door", "on", "mdi:garage-open"],
    ["cover.a", "garage", "opening", "mdi:garage-open"],
    ["cover.a", "gate", "open", "mdi:gate-open"],
    ["cover.a", "door", "closed", "mdi:door"],
    ["cover.a", "gate", "unknown", "mdi:gate"],
    ["cover.a", "blind", "open", "mdi:blinds"],
  ])("shows whether %s of the class %s is open: %s", (id, device_class, state, icon) => {
    expect(lookOf(entity(id, state, { device_class })).icon).toBe(icon);
    expect(lookOf(entity(id, state, { device_class, icon: "mdi:own" })).icon).toBe("mdi:own");
  });

  it("sorts devices into kinds", () => {
    const kindOf = (id: string, attributes = {}) => lookOf(entity(id, "on", attributes)).kind;
    for (const id of ["cover.a", "vacuum.a", "fan.a", "plant.a"]) expect(kindOf(id)).toBe("cover");
    expect(kindOf("binary_sensor.a", { device_class: "occupancy" })).toBe("cover");
    for (const id of ["media_player.a", "switch.a", "camera.a", "lock.a", "sensor.a"])
      expect(kindOf(id)).toBe("media");
    expect(lookOf(undefined).kind).toBe("media");
  });
});

describe("brightness", () => {
  it("never shows a burning light as 0 %", () => {
    expect(brightnessPercent(entity("light.a", "on", { brightness: 1 }))).toBe(1);
    expect(brightnessPercent(entity("light.a", "on", { brightness: 255 }))).toBe(100);
    expect(brightnessPercent(entity("light.a", "on"))).toBeUndefined();
  });

  it("knows which lights can be dimmed", () => {
    expect(canDim(entity("light.a", "on", { supported_color_modes: ["onoff"] }))).toBe(false);
    expect(canDim(entity("light.a", "on", { supported_color_modes: ["brightness"] }))).toBe(true);
    expect(canDim(entity("light.a", "on"))).toBe(false);
  });
});

describe("stateText", () => {
  const hass = fixtureHass({}, [], "de");

  it.each([
    ["light.a", "on", { brightness: 128 }, "50 %"],
    ["light.a", "on", {}, "on"],
    ["climate.a", "heat", { current_temperature: 21.46, temperature: 23 }, "heat · 21,5°"],
    ["climate.a", "heat", { current_temperature: 0, temperature: 5 }, "heat · 0°"],
    ["climate.a", "off", { current_temperature: 19, temperature: null }, "off · 19°"],
    ["climate.a", "heat", { current_temperature: null, temperature: 23 }, "heat"],
    ["climate.a", "heat", { temperature: 23 }, "heat"],
    ["media_player.a", "playing", { media_title: "Song" }, "Song"],
    ["media_player.a", "idle", { media_title: "" }, "idle"],
    ["binary_sensor.a", "on", { device_class: "occupancy" }, "Belegt"],
    ["binary_sensor.a", "off", { device_class: "motion" }, "Leer"],
    ["light.a", "unavailable", {}, "Nicht verfügbar"],
  ])("%s %s %j reads %s", (id, state, attributes, expected) => {
    expect(stateText(hass, entity(id, state, attributes))).toBe(expected);
  });

  it("uses Home Assistant's own wording where there is one", () => {
    const formatEntityState = (): string => "Geöffnet";
    expect(stateText({ ...hass, formatEntityState }, entity("cover.a", "open"))).toBe("Geöffnet");
  });

  it("says so when the entity is gone", () => {
    expect(stateText(hass, undefined)).toBe("Nicht verfügbar");
  });
});

describe("what an entity reports", () => {
  it("is nothing while it is not known", () => {
    const hass = fixtureHass({}, [
      { id: "sensor.zero", state: "0" },
      { id: "sensor.word", state: "low" },
      { id: "sensor.empty", state: " " },
      { id: "sensor.unknown", state: "unknown" },
      { id: "sensor.offline", state: "unavailable" },
    ]);
    expect(reportedState(hass, "sensor.zero")).toBe("0");
    expect(reportedNumber(hass, "sensor.zero")).toBe(0);
    expect(reportedState(hass, "sensor.word")).toBe("low");
    expect(reportedNumber(hass, "sensor.word")).toBeUndefined();
    expect(reportedNumber(hass, undefined)).toBeUndefined();
    for (const id of ["sensor.empty", "sensor.unknown", "sensor.offline", "sensor.gone"]) {
      expect(reportedState(hass, id)).toBeUndefined();
      expect(reportedNumber(hass, id)).toBeUndefined();
    }
  });
});

describe("formatTime", () => {
  const midnight = new Date("2026-12-29T23:05:00Z");
  const time = (locale: HomeAssistant["locale"], time_zone = "Europe/Zurich"): string =>
    formatTime({ ...fixtureHass({}, []), locale, config: { time_zone } }, midnight).replace(
      /\s/g,
      " ",
    );

  it("is that of the home, in the format of the user", () => {
    expect(time({ language: "de" })).toBe("00:05");
    expect(time({ language: "de" }, "Asia/Tokyo")).toBe("08:05");
    expect(time({ language: "en" })).toBe("12:05 AM");
    expect(time({ language: "en", time_format: "24" })).toBe("00:05");
    expect(time({ language: "de", time_format: "12" })).toMatch(/^12:05/);
    expect(time({ language: "en", time_format: "language" })).toBe("12:05 AM");
  });
});

describe("temperatures", () => {
  it("reads sensors and thermostats, and nothing else", () => {
    const hass = fixtureHass({}, [
      { id: "sensor.a", state: "21.4" },
      { id: "sensor.gone", state: "unavailable" },
      { id: "sensor.empty", state: "" },
      { id: "climate.a", state: "heat", attributes: { current_temperature: 19 } },
      { id: "climate.b", state: "heat", attributes: { current_temperature: null } },
    ]);
    expect(temperatureOf(hass, "sensor.a")).toBe(21.4);
    expect(temperatureOf(hass, "climate.a")).toBe(19);
    for (const id of ["sensor.gone", "sensor.empty", "climate.b", "sensor.none", undefined])
      expect(temperatureOf(hass, id)).toBeUndefined();
  });

  it("writes numbers the way the language does, English without one", () => {
    expect(formatDegrees(fixtureHass({}, [], "de"), 21.46)).toBe("21,5°");
    expect(formatDegrees(fixtureHass({}, [], "en"), 21.46)).toBe("21.5°");
    expect(formatDegrees({ ...fixtureHass({}, []), locale: undefined }, 21.46)).toBe("21.5°");
  });
});

describe("devices that are only run", () => {
  it.each(["scene.a", "button.a", "input_button.a"])(
    "%s never looks switched on, although its state is a time",
    (id) => {
      expect(isActive(entity(id, "2026-01-01T12:00:00+00:00"))).toBe(false);
    },
  );

  it.each([
    ["scene.a", "mdi:palette-outline"],
    ["script.a", "mdi:script-text-outline"],
    ["button.a", "mdi:gesture-tap-button"],
    ["input_button.a", "mdi:gesture-tap-button"],
  ])("%s has the icon %s", (id, icon) => {
    expect(lookOf(entity(id, "off")).icon).toBe(icon);
  });
});

describe("looks of further kinds", () => {
  const look = (id: string, state: string, device_class?: string) => {
    const hass = fixtureHass({}, [{ id, state, attributes: { device_class } }]);
    return lookOf(hass.states[id]).icon;
  };

  it.each([
    ["valve.main", "open", undefined, "mdi:pipe-valve"],
    ["sensor.air", "800", "carbon_dioxide", "mdi:molecule-co2"],
    ["sensor.storage", "80", "battery", "mdi:battery-outline"],
    ["sensor.odd", "1", undefined, "mdi:gauge"],
  ])("%s that is %s has a fitting icon", (id, state, deviceClass, icon) => {
    expect(look(id, state, deviceClass)).toBe(icon);
  });
});
