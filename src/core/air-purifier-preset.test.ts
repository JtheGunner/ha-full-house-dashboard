import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { airPurifierPreset } from "./air-purifier-preset";

const base = { device: "purifier", platform: "xiaomi_miio", state: "20" };
const fan: FixtureEntity = { ...base, id: "fan.a", state: "on" };
const keyed = (id: string, key: string): FixtureEntity => ({ ...base, id, key });
/** A reading the integration gives no key. */
const classed = (id: string, deviceClass: string): FixtureEntity => ({
  ...base,
  id,
  attributes: { device_class: deviceClass },
});
const filter = keyed("sensor.filter", "filter_life_remaining");
const preset = (entities: FixtureEntity[], hide: string[] = []) =>
  airPurifierPreset(fixtureHass({}, [fan, ...entities]), "fan.a", hide);

describe("airPurifierPreset", () => {
  it("knows a regular purifier", () => {
    expect(
      preset([
        classed("sensor.humidity", "humidity"),
        classed("sensor.temperature", "temperature"),
        classed("sensor.pm10", "pm10"),
        { ...classed("sensor.pm25", "pm25"), key: "aqi" },
        filter,
        keyed("sensor.filter_days", "filter_left_time"),
        keyed("sensor.filter_used", "filter_hours_used"),
        keyed("sensor.motor", "motor_speed"),
        keyed("switch.child_lock", "child_lock"),
      ]),
    ).toEqual({
      parts: [{ sensor: "sensor.filter", reset: undefined }],
      readings: ["sensor.pm25", "sensor.pm10", "sensor.temperature", "sensor.humidity"],
    });
  });

  it("knows an Airfresh with two filters, their buttons and CO2", () => {
    expect(
      preset([
        classed("sensor.co2", "carbon_dioxide"),
        keyed("sensor.dust", "dust_filter_life_remaining"),
        keyed("sensor.dust_days", "dust_filter_life_remaining_days"),
        keyed("sensor.upper", "upper_filter_life_remaining"),
        keyed("sensor.upper_days", "upper_filter_life_remaining_days"),
        classed("sensor.pm25", "pm25"),
        classed("sensor.temperature", "temperature"),
        keyed("button.upper", "reset_upper_filter"),
        keyed("button.dust", "reset_dust_filter"),
      ]),
    ).toEqual({
      parts: [
        { sensor: "sensor.dust", reset: "button.dust" },
        { sensor: "sensor.upper", reset: "button.upper" },
      ],
      readings: ["sensor.pm25", "sensor.temperature", "sensor.co2"],
    });
  });

  it("does not take a reading of another integration or device by its class", () => {
    const temperature = classed("sensor.temperature", "temperature");
    expect(preset([filter, { ...temperature, platform: "other" }])?.readings).toEqual([]);
    expect(preset([filter, { ...temperature, device: "other" }])?.readings).toEqual([]);
    expect(preset([filter, temperature])?.readings).toEqual(["sensor.temperature"]);
  });

  it("does not take a reading by its class when the integration is not known", () => {
    const hass = fixtureHass({}, [
      { ...fan, platform: undefined },
      { ...classed("sensor.temperature", "temperature"), platform: undefined },
      filter,
    ]);
    expect(airPurifierPreset(hass, "fan.a")?.readings).toEqual([]);
  });

  it("does not take a reading with a key it does not know, nor another class or kind", () => {
    expect(
      preset([
        filter,
        { ...classed("sensor.motor_temperature", "temperature"), key: "motor_temperature" },
        classed("sensor.pressure", "atmospheric_pressure"),
        classed("number.humidity", "humidity"),
      ])?.readings,
    ).toEqual([]);
  });

  it("does not put another reading in the place of a hidden one", () => {
    const pm25 = classed("sensor.pm25", "pm25");
    const aqi = { ...classed("sensor.aqi", "pm25"), key: "aqi" };
    const temperature = classed("sensor.temp", "temperature");
    const second = classed("sensor.temp_2", "temperature");
    const readings = (entities: FixtureEntity[], hide?: string[]) =>
      preset([filter, ...entities], hide)?.readings;
    expect(readings([pm25, aqi])).toEqual(["sensor.aqi"]);
    expect(readings([pm25, aqi], ["sensor.aqi"])).toEqual([]);
    expect(readings([temperature, second], ["sensor.temp"])).toEqual([]);
    expect(readings([{ ...temperature, hidden: true }, second])).toEqual([]);
  });

  it("offers no button the user has hidden", () => {
    const dust = keyed("sensor.dust", "dust_filter_life_remaining");
    const reset = keyed("button.dust", "reset_dust_filter");
    expect(preset([dust, reset], ["button.dust"])?.parts).toEqual([
      { sensor: "sensor.dust", reset: undefined },
    ]);
  });

  it("knows nothing about a fan without a filter, or about other devices", () => {
    const readings = [classed("sensor.t", "temperature"), classed("sensor.h", "humidity")];
    expect(preset(readings)).toBeUndefined();
    expect(preset([filter, ...readings], ["sensor.filter"])).toBeUndefined();
    expect(airPurifierPreset(fixtureHass({}, [fan, filter]), "sensor.filter")).toBeUndefined();
    expect(airPurifierPreset(fixtureHass({}, [{ id: "fan.a" }]), "fan.a")).toBeUndefined();
  });
});
