import type { FixtureEntity } from "../fixture";
import { APPLIANCES } from "./appliances";

/** Devices of invented homes; each gets its ids from `name`. */
type Rest = Partial<FixtureEntity>;

/** The features of a to-do list: with these, items can be created and deleted. */
export const EDITABLE = 1 + 2;

/** `count` things, numbered from 1. */
export const many = <T>(count: number, build: (index: number) => T | T[]): T[] =>
  Array.from({ length: count }, (_, index) => build(index + 1)).flat() as T[];

/** A device with one entity. */
export const single = (
  domain: string,
  name: string,
  area?: string,
  rest?: Rest,
): FixtureEntity => ({
  id: `${domain}.${name}`,
  device: name,
  area,
  ...rest,
});

export const light = (name: string, area?: string): FixtureEntity => single("light", name, area);

export const detector = (deviceClass: string, name: string, area?: string): FixtureEntity =>
  single("binary_sensor", name, area, { attributes: { device_class: deviceClass } });

export const contact = (name: string, area?: string): FixtureEntity[] => [
  detector("door", name, area),
  reading("battery", name, area, { category: "diagnostic" }),
];

const UNITS: Record<string, string> = {
  battery: "%",
  humidity: "%",
  temperature: "°C",
  power: "W",
  energy: "kWh",
};

/** A sensor of the device `name`. */
export const reading = (
  deviceClass: string,
  name: string,
  area?: string,
  rest?: Rest,
): FixtureEntity => ({
  id: `sensor.${name}_${deviceClass}`,
  device: name,
  area,
  attributes: { device_class: deviceClass, unit_of_measurement: UNITS[deviceClass] },
  ...rest,
});

/** What is left of a part, as the key of the integration says it. */
export const level = (key: string, name: string, area?: string, rest?: Rest): FixtureEntity => ({
  id: `sensor.${name}_${key}`,
  device: name,
  area,
  key,
  category: "diagnostic",
  attributes: { unit_of_measurement: "%" },
  ...rest,
});

/** A machine with the states and the time of one of the known makers. */
export function machine(name: string, maker: string, area?: string): FixtureEntity[] {
  const { key, options, time } = APPLIANCES.find((appliance) => appliance.maker === maker)!;
  const shared = { device: name, area, platform: maker };
  return [
    {
      ...shared,
      id: `sensor.${name}`,
      key,
      state: "unknown",
      attributes: { device_class: "enum", options },
    },
    {
      ...shared,
      id: `sensor.${name}_time`,
      key: time.key,
      attributes: { device_class: time.deviceClass },
    },
  ];
}

export const button = (key: string, name: string, area?: string): FixtureEntity => ({
  id: `button.${name}_${key}`,
  device: name,
  area,
  key,
});

/** A socket that measures what it gives. */
export const socket = (name: string, area?: string): FixtureEntity[] => [
  single("switch", name, area),
  reading("power", name, area),
  reading("energy", name, area),
];

export const vacuum = (name: string, area?: string): FixtureEntity[] => [
  single("vacuum", name, area, { state: "docked", attributes: { supported_features: 8192 + 4 } }),
  level("filter_left", name, area),
  level("main_brush_left", name, area),
  button("reset_filter", name, area),
];

/** A browser that shows the dashboard, as Browser Mod makes a device of it. */
export const browser = (area?: string, platform = "browser_mod"): FixtureEntity[] => [
  single("light", "browser", area, { platform }),
  { ...detector("motion", "browser", area), platform },
  single("media_player", "browser", area, { platform }),
];

/** A list of its own, without a device, or one of the account `device`. */
export const list = (name: string, features: number, rest?: Rest): FixtureEntity => ({
  id: `todo.${name}`,
  state: "3",
  platform: "local_todo",
  attributes: { supported_features: features },
  ...rest,
});

export const calendar = (name: string, rest?: Rest): FixtureEntity => ({
  id: `calendar.${name}`,
  platform: "local_calendar",
  ...rest,
});

/** Entities from YAML without an id of their own. */
export const unregistered = (id: string, state = "ok"): FixtureEntity => ({
  id,
  state,
  unregistered: true,
});
