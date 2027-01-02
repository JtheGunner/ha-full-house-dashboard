import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { many } from "../../../test/homes/parts";
import {
  device,
  guest,
  host,
  PERCENT,
  RATE,
  repository,
  sizeOf,
  storage,
  type Value,
} from "../../../test/homes/topic-pages";
import { withState } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import { buildHome } from "../home-model";
import { discoveryOf } from "../discovery/discovery";
import { fieldTileFor, type FieldTile } from "../discovery/field-topics";
import type { HomeAssistant } from "../types";
import { fieldNeeds, fieldSummary } from "./field-summary";
import { keeperLines, storageLines } from "./technology";

const NOW = new Date("2026-03-12T17:00:00Z");
const CONFIG = { type: "custom:full-house" };
const TB = sizeOf("TB");
const CONNECTED = { device_class: "connectivity" };

const discover = (hass: HomeAssistant) => discoveryOf(hass, CONFIG, buildHome(hass, CONFIG));
const tileOf = (hass: HomeAssistant): FieldTile =>
  fieldTileFor(discover(hass), "technology") ?? { topic: "technology" };
const at = (entities: FixtureEntity[]): HomeAssistant => topicHass(entities);
const needs = (hass: HomeAssistant): string[] =>
  fieldNeeds(hass, tileOf(hass)).map(({ name, text }) => `${name}: ${text}`);
const storages = (hass: HomeAssistant): string[] =>
  storageLines(hass, tileOf(hass).technology!).map(({ name, text }) => `${name}: ${text}`);

const VOLUMES = [
  ...host("main"),
  ...storage("archive", "main", 40),
  ...storage("photos", "main", 30),
];
const silent = (hass: HomeAssistant, name: string): HomeAssistant =>
  Object.keys(hass.states)
    .filter((id) => id.includes(`.${name}_`))
    .reduce((all, id) => withState(all, id, "unavailable"), hass);

describe("a storage that says nothing", () => {
  it("needs the user while the rest answers", () => {
    expect(needs(at(VOLUMES))).toEqual([]);
    expect(needs(silent(at(VOLUMES), "archive"))).toEqual(["archive: Not reachable"]);
  });

  it("is not told beside its silent server", () => {
    const all = at([...VOLUMES, ...host("second")]);
    const gone = silent(silent(all, "main"), "archive");
    expect(needs(gone)).toEqual(["main: Not reachable"]);
  });

  it("is only silent when it is unavailable", () => {
    const hass = ["used_perc", "total", "free"].reduce(
      (all, key) => withState(all, `sensor.archive_disk_${key}`, "unknown"),
      at(VOLUMES),
    );
    expect(needs(hass)).toEqual([]);
  });
});

describe("the same storage told twice", () => {
  const shared = (via: string, used: number, free: number): FixtureEntity[] =>
    device(
      `${via}_pool`,
      "mystery_virtual",
      [
        ["storage_used", used, TB],
        ["storage_available", free, TB],
      ],
      { via, deviceName: "pool" },
    );
  const cluster = [...host("main"), ...host("second")];

  it("is one where two hosts asked at different times", () => {
    const hass = at([...cluster, ...shared("main", 9.5, 0.5), ...shared("second", 9.52, 0.48)]);
    expect(needs(hass)).toHaveLength(1);
  });

  it("are two where the level differs", () => {
    const hass = at([...cluster, ...shared("main", 9.5, 0.5), ...shared("second", 9.2, 0.8)]);
    expect(needs(hass)).toHaveLength(2);
  });

  const mounts = (...disks: [level: number, used: number, size: number][]): FixtureEntity[] =>
    many(disks.length, (index) => {
      const [level, used, size] = disks[index - 1]!;
      const values: Value[] = [
        ["disk_usage", level, PERCENT],
        ["disk_used", used, sizeOf("GB")],
        ["disk_size", size, sizeOf("GB")],
      ];
      return device("attic", "mystery_glance", values).map((entity) => ({
        ...entity,
        id: `${entity.id}_${index}`,
      }));
    });
  const load: FixtureEntity[] = device("attic", "mystery_glance", [
    ["cpu_usage", 14, PERCENT],
    ["memory_usage", 44, PERCENT],
    ["memory_free", 5, sizeOf("GB")],
  ]);

  it("is one disk that is mounted in several places", () => {
    expect(storages(at([...load, ...mounts([30, 30, 100], [30, 30, 100])]))).toHaveLength(1);
    expect(storages(at([...load, ...mounts([30, 30, 100], [30, 60, 200])]))).toHaveLength(2);
  });

  it("is one where a pool tells what is used and what is free in percent", () => {
    const pool = device("attic", "mystery_glance", [
      ["disk_used", 96, PERCENT],
      ["disk_free", 4, PERCENT],
    ]).map((entity) => ({
      ...entity,
      attributes: { ...entity.attributes, friendly_name: "tank" },
    }));
    expect(needs(at([...load, ...pool]))).toHaveLength(1);
  });
});

it.each(["disk_fragmentation", "raid_sync_progress", "disk_errors", "disk_compression_ratio"])(
  "takes %s for no level of a storage",
  (key) => {
    const odd = device("odd", "mystery_virtual", [[key, 97, PERCENT]], { via: "main" });
    const hass = at([...VOLUMES, ...odd]);
    expect(needs(hass)).toEqual([]);
    expect(storages(hass)).toHaveLength(storages(at(VOLUMES)).length);
  },
);

describe("the tile", () => {
  const figure = (hass: HomeAssistant): string => fieldSummary(hass, tileOf(hass), NOW).figure;

  it("does not call a server running that was stopped", () => {
    const running = [...host("main"), ...guest("web", "main")];
    expect(figure(at(running))).toBe("Running");
    const values: Value[] = [
      ["status", "off", { device_class: "running" }, "binary_sensor"],
      ["cpu_used", 0, PERCENT],
      ["memory_used_perc", 0, PERCENT],
    ];
    expect(figure(at(device("main", "mystery_virtual", values)))).not.toBe("Running");
  });

  it("is the same object while nothing changes, because its work is kept by it", () => {
    const discovery = discover(at([...repository("notes"), ...VOLUMES]));
    expect(fieldTileFor(discovery, "projects")).toBe(fieldTileFor(discovery, "projects"));
  });

  it("names the first thing where nothing can be counted", () => {
    const router = device("gate", "mystery_gate", [
      ["wan_status", "on", CONNECTED, "binary_sensor"],
    ]);
    expect(fieldSummary(at(router), tileOf(at(router)), NOW).line).toMatch(/^gate: ./);
  });
});

describe("what keeps the rest going", () => {
  const ROUTER = device("gate", "mystery_gate", [["guest_wifi", "off", {}, "switch"]], {
    name: "Guests",
  });
  const linesAt = (entities: FixtureEntity[]) =>
    keeperLines(at(entities), tileOf(at(entities)).technology!);

  it("says which switch is off", () => {
    expect(linesAt([...host("main"), ...ROUTER])).toMatchObject([
      { name: "gate", text: "Guests: Closed", opens: "switch.gate_guest_wifi" },
    ]);
  });

  it("gives no page alone, nor with the backup", () => {
    const backup = device("copy", "mystery_copy", [
      ["last_successful_backup", "unknown", { device_class: "timestamp" }],
    ]).map((entity) => ({ ...entity, service: true }));
    expect(discover(at([...ROUTER, ...backup])).layout.fieldTiles).toEqual([]);
    expect(
      discover(at([...host("main"), ...host("second"), ...ROUTER])).layout.fieldTiles,
    ).toHaveLength(1);
  });

  it("is no line of its own for the ports of a router", () => {
    const port = device("port", "mystery_gate", [["download", 3, RATE]], { via: "gate" });
    expect(linesAt([...host("main"), ...ROUTER, ...port]).map(({ name }) => name)).toEqual([
      "gate",
    ]);
  });
});
