/** The little that has to be known about integrations, because their values cannot tell it. */
import type { FieldName } from "./meanings";

/** They only carry devices of others, so each device is a source of its own. */
export const CARRIERS: ReadonlySet<string> = new Set([
  "",
  "mqtt",
  "esphome",
  "template",
  "rest",
  "sql",
  "group",
  "min_max",
  "statistics",
  "history_stats",
  "derivative",
  "integration",
  "utility_meter",
  "command_line",
  "modbus",
  "zha",
  "zwave_js",
  "matter",
  "homekit_controller",
  "mobile_app",
]);

/** The field of an integration whatever its values say, or that it has none. */
export const KNOWN_FIELDS: Readonly<Record<string, FieldName | "none">> = {
  browser_mod: "none",
  spook: "none",
  sun: "none",
  backup: "none",
  uptime: "none",
  systemmonitor: "none",
  speedtestdotnet: "technology",
  ookla_speedtest: "technology",
};

/** They turn a browser that shows the dashboard into a device. */
export const BROWSERS: ReadonlySet<string> = new Set(["browser_mod"]);
