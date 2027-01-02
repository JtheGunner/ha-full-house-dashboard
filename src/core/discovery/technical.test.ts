import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { light } from "../../../test/homes/parts";
import { device, PERCENT, RATE, sizeOf, type Value } from "../../../test/homes/topic-pages";
import { takeInventory } from "./inventory";
import { technicalOf, type Technical } from "./technical";

const CONNECTED = { device_class: "connectivity" };
const CELSIUS = { device_class: "temperature", unit_of_measurement: "°C" };
const RPM = { unit_of_measurement: "rpm" };
const SIGNAL = { device_class: "signal_strength", unit_of_measurement: "dBm" };
const GB = sizeOf("GB");

type Rest = Partial<FixtureEntity>;
const box = (values: Value[], rest: Rest = {}): FixtureEntity[] =>
  device("box", "mystery_box", values, rest);
const service = (values: Value[], rest: Rest = {}): FixtureEntity[] =>
  box(values, { service: true, ...rest });
const DIAGNOSTIC: Rest = { category: "diagnostic" };

const told = (entities: FixtureEntity[]): Technical | undefined => {
  const { things } = takeInventory(fixtureHass({}, entities));
  return technicalOf(things.find(({ id }) => id === "box")!);
};

describe("technicalOf", () => {
  it.each<[string, Technical["kind"], FixtureEntity[]]>([
    ["a network for guests", "network", box([["guest_wifi", "on", {}, "switch"]])],
    ["the line of a router", "network", box([["wan_status", "on", CONNECTED, "binary_sensor"]])],
    ["what goes through a router", "network", box([["download", 3, RATE]])],
    ["how many are in the network", "network", box([["connected_clients", 12]])],
    ["the power on a port", "network", box([["port_3_poe", "on", {}, "switch"]])],
    ["the signals of a modem", "network", box([["rsrp", -90, SIGNAL], ["rsrq", -9, SIGNAL]])], // prettier-ignore
    ["a watched address", "network", service([["reachable", "on", CONNECTED, "binary_sensor"]])],
    [
      "a monitor",
      "network",
      service([["status", "up", { device_class: "enum", options: ["up", "down", "pending"] }]]),
    ],
    [
      "a filter that tells all of it as diagnostics",
      "network",
      service([["blocked_queries", 20, { unit_of_measurement: "queries" }]], DIAGNOSTIC),
    ],
    [
      "a computer that can be started anew",
      "computer",
      box([
        ["shutdown", "unknown", {}, "button"],
        ["reboot", "unknown", { device_class: "restart" }, "button"],
      ]),
    ],
    [
      "a graphics card",
      "computer",
      box(
        [
          ["gpu_load", 4, PERCENT],
          ["gpu_temperature", 51, CELSIUS],
        ],
        DIAGNOSTIC,
      ),
    ],
    [
      "a main board",
      "computer",
      box(
        [
          ["cpu_fan", 900, RPM],
          ["case_fan", 600, RPM],
          ["board", 41, CELSIUS],
        ],
        DIAGNOSTIC,
      ),
    ],
    ["files on the internet", "files", service([["remaining_size", 2, GB]], DIAGNOSTIC)],
    [
      "the backup",
      "backup",
      service([["last_successful_backup", "unknown", { device_class: "timestamp" }]]),
    ],
  ])("recognises %s", (_, kind, entities) => {
    expect(told(entities)?.kind).toBe(kind);
  });

  it.each<[string, FixtureEntity[]]>([
    ["a lamp with its own network", [...box([["wifi", "on", {}, "switch"]]), light("box")]],
    ["a plug", box([["relay", "on", {}, "switch"]])],
    ["the signal of a plug", box([["rssi", -60, SIGNAL]], DIAGNOSTIC)],
    ["whether a device answers", box([["cloud", "on", CONNECTED, "binary_sensor"]], DIAGNOSTIC)],
    ["the pump of a heating", box([["pump_speed", 900, RPM], ["uptime", 3, {}]])], // prettier-ignore
    ["a machine that can be switched off", box([["shutdown", "unknown", {}, "button"]])],
    ["a fan that tells its speed", box([["fan_speed", 900, RPM], ["air", 21, CELSIUS]])], // prettier-ignore
    ["the size of the backup", service([["backups_size", 2, GB]], DIAGNOSTIC)],
    ["what a device keeps", box([["used_size", 2, GB]])],
    ["a printer", box([["download", 3, RATE], ["state", "idle", { options: ["printing"] }]])], // prettier-ignore
  ])("leaves %s alone", (_, entities) => {
    expect(told(entities)).toBeUndefined();
  });

  it("puts the line and what one operates first", () => {
    const entities = box([
      ["upload", 1, RATE],
      ["guest_wifi", "on", {}, "switch"],
      ["dsl_link", "on", CONNECTED, "binary_sensor"],
      ["wan_status", "on", CONNECTED, "binary_sensor"],
    ]);
    expect(told(entities)!.entities).toEqual([
      "binary_sensor.box_wan_status",
      "binary_sensor.box_dsl_link",
      "switch.box_guest_wifi",
      "sensor.box_upload",
    ]);
  });
});

describe("what a device of the network says first", () => {
  const keys = (entities: FixtureEntity[]): string[] =>
    told(entities)!.entities.map((id) => id.split(".box_")[1]!);

  it("is whether it is there, then who uses it, then how busy it is", () => {
    expect(
      keys(
        box([
          ["download", 3, RATE],
          ["cpu_load", 7, PERCENT],
          ["guest_wifi", "off", {}, "switch"],
          ["connected_clients", 12],
          ["wan_status", "on", CONNECTED, "binary_sensor"],
        ]),
      ),
    ).toEqual(["wan_status", "connected_clients", "guest_wifi", "cpu_load", "download"]);
  });

  it("is no counter, no limit and nothing that only a technician looks up", () => {
    expect(
      keys(
        box([
          ["wan_status", "on", CONNECTED, "binary_sensor"],
          ["download", 3, RATE],
          ["max_download", 100, RATE],
          ["link_speed", 1000, RATE],
          ["total_received", 900, GB],
          ["sinr", 12],
        ]),
      ),
    ).toEqual(["wan_status", "download"]);
  });

  it("is the share of what a filter blocked instead of how many there were", () => {
    const values: Value[] = [
      ["dns_queries", 900, { unit_of_measurement: "queries" }],
      ["dns_queries_blocked_ratio", 12, PERCENT],
      ["protection", "on", {}, "switch"],
    ];
    expect(keys(service(values))).toEqual(["dns_queries_blocked_ratio", "protection"]);
  });
});
