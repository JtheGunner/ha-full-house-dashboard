/** Storages that fall silent, that several entities or servers tell of, and percentages that are no level. */
import { afterEach, describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import {
  device,
  guest,
  host,
  PERCENT,
  sizeOf,
  speedTest,
  storage,
  storageServer,
  type Value,
} from "../../../test/homes/topic-pages";
import { findAll, mount, textOf } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import type { FieldPageCard } from "../../cards/field-page-card";
import type { FullHouseConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { fieldNeeds, fieldSummary, watchedOfField } from "./field-summary";
import { storageLines } from "./technology";

const CONFIG = { type: "custom:full-house" };
const TB = sizeOf("TB");
const MS = { device_class: "duration", unit_of_measurement: "ms" };

const tileOf = (hass: HomeAssistant, config: FullHouseConfig = CONFIG) => {
  const { technology } = discoveryOf(hass, config, buildHome(hass, config)).fieldItems;
  return { topic: "technology" as const, technology };
};
const needsOf = (home: FixtureEntity[] | HomeAssistant, config?: FullHouseConfig): string[] => {
  const hass = Array.isArray(home) ? topicHass(home) : home;
  return fieldNeeds(hass, tileOf(hass, config)).map(({ name, text }) => `${name}: ${text}`);
};
const listOf = (entities: FixtureEntity[]): string[] => {
  const hass = topicHass(entities);
  return storageLines(hass, tileOf(hass).technology).map(({ name, text }) => `${name}: ${text}`);
};
/** What the devices of these names tell falls silent. */
const without = (
  names: string[],
  entities: FixtureEntity[],
  attributes: Record<string, unknown> = {},
): FixtureEntity[] =>
  entities.map((entity) =>
    names.includes(entity.device!)
      ? { ...entity, state: "unavailable", attributes: { ...entity.attributes, ...attributes } }
      : entity,
  );

const HOME = [
  ...host("main"),
  ...host("second"),
  ...storage("archive", "main", 54),
  ...storage("media", "main", 40),
  ...guest("web", "main"),
];

afterEach(() => document.body.replaceChildren());

describe("a storage that stops answering", () => {
  it("needs the user while the rest of its integration answers", () => {
    const silent = without(["archive"], HOME);
    expect(needsOf(HOME)).toEqual([]);
    expect(needsOf(silent)).toEqual(["archive: Not reachable"]);
    expect(listOf(silent)).toEqual(["media: 40 % full, 3.7 TB free"]);
    const hass = topicHass(silent);
    const { figure, line } = fieldSummary(hass, tileOf(hass), new Date());
    expect(`${figure} | ${line}`).toBe("1 needs you | Not reachable: archive");
  });

  it("does so on the device of a server that answers, too", () => {
    const pools = storageServer().map((entity) =>
      entity.id === "sensor.vault_tank_free" ? { ...entity, state: "unavailable" } : entity,
    );
    expect(needsOf(pools)).toEqual(["tank free: Not reachable"]);
  });

  it("is not out while only its value is not known", () => {
    const unknown = HOME.map((entity) =>
      entity.device === "archive" ? { ...entity, state: "unknown" } : entity,
    );
    expect(needsOf(unknown)).toEqual([]);
  });

  it("is not listed beside its server that is out, nor beside its integration", () => {
    expect(needsOf(without(["main", "archive", "media"], HOME))).toEqual(["main: Not reachable"]);
    expect(needsOf(without(["main", "second", "archive", "media", "web"], HOME))).toEqual([
      "mystery_virtual: Not reachable",
    ]);
    const offline = HOME.map((entity) =>
      entity.id === "sensor.main_node_status"
        ? { ...entity, state: "offline" }
        : /main_(cpu|memory)/.test(entity.id)
          ? { ...entity, state: "0" }
          : entity,
    );
    expect(needsOf(without(["archive", "media"], offline))).toEqual(["main: Not reachable"]);
  });

  it("is not listed beside a node that only tells whether it is there, which is one line", () => {
    const node = (status: string): FixtureEntity[] => [
      ...host("second"),
      ...device("main", "mystery_virtual", [["node_status", status]]),
      ...storage("archive", "main", 54),
      ...storage("media", "main", 40),
    ];
    const silent = (status: string): string[] =>
      needsOf(without(["archive", "media"], node(status)));
    expect(needsOf(node("online"))).toEqual([]);
    expect(silent("online")).toEqual(["archive: Not reachable", "media: Not reachable"]);
    expect(silent("offline")).toEqual(["main: Not reachable"]);
    expect(silent("unavailable")).toEqual(["main: Not reachable"]);
  });

  it("is not listed where its server was stopped on purpose", () => {
    const own = (isRunning: boolean): FixtureEntity[] => [
      ...host("second"),
      ...speedTest(),
      ...device("box", "mystery_box", [
        ["cpu_used", isRunning ? 4 : "unavailable", PERCENT],
        ["memory_used_perc", isRunning ? 40 : "unavailable", PERCENT],
        ["status", isRunning ? "on" : "off", { device_class: "running" }, "binary_sensor"],
        ["disk_used_perc", "unavailable", PERCENT],
      ]),
    ];
    const config = { ...CONFIG, topics: { sources: { mystery_box: "technology" as const } } };
    // By its own name, because the server itself answers.
    expect(needsOf(own(true), config)).toEqual(["box disk_used_perc: Not reachable"]);
    expect(needsOf(own(false), config)).toEqual([]);
  });

  it("is not listed for the disk of a guest that was stopped, or that is gone as a whole", () => {
    const stopped = [
      ...HOME.filter((entity) => entity.device !== "web"),
      ...guest("web", "main", { isRunning: false, disk: "unavailable" }),
    ];
    expect(needsOf(stopped)).toEqual([]);
    expect(needsOf(without(["web"], HOME))).toEqual([]);
  });

  it("is gone and not out once it was removed from Home Assistant", () => {
    expect(needsOf(HOME.filter((entity) => entity.device !== "archive"))).toEqual([]);
    // What its integration no longer has stays in the registry of Home Assistant.
    expect(needsOf(without(["archive"], HOME, { restored: true }))).toEqual([]);
  });

  it("is not out while Home Assistant starts, and neither is anything else", () => {
    const all = ["main", "second", "archive", "media", "web"];
    for (const names of [["archive"], ["main", "archive", "media"], all]) {
      const hass = topicHass(without(names, HOME));
      const at = (state: string): string[] =>
        needsOf({ ...hass, config: { ...hass.config, state } });
      expect(at("NOT_RUNNING")).toEqual([]);
      expect(at("STARTING")).toEqual([]);
      expect(at("RUNNING")).toHaveLength(1);
    }
  });

  it("is watched together with the server that it is on", () => {
    const { needs } = watchedOfField(tileOf(topicHass(HOME)));
    expect(needs).toEqual(
      expect.arrayContaining(["sensor.archive_disk_used_perc", "binary_sensor.web_status"]),
    );
  });
});

describe("several mount points of a disk", () => {
  const mounts = (...values: [name: string, used: number, total: number][]): FixtureEntity[] =>
    device("box", "mystery_disks", [
      ["ping", 3, MS],
      ...values.flatMap(([name, used, total]): Value[] => [
        [`disk_${name}_used`, used, TB],
        [`disk_${name}_total`, total, TB],
        [`disk_${name}_used_percent`, (used / total) * 100, PERCENT],
      ]),
    ]);

  it("are one storage where size and use are the same", () => {
    expect(needsOf(mounts(["root", 3.8, 4], ["home", 3.8, 4]))).toHaveLength(1);
    expect(listOf(mounts(["root", 2, 4], ["home", 2, 4], ["backup", 1, 8]))).toHaveLength(2);
  });

  it("stay apart where only the percentage is the same, or what is free", () => {
    expect(needsOf(mounts(["root", 3.8, 4], ["backup", 7.6, 8]))).toHaveLength(2);
    expect(listOf(storageServer({ free: ["1.2", "1.2"] }))).toHaveLength(2);
  });
});

/** As integrations do that read a system: the path is only in the name, and every path has the same keys. */
describe.each(["used and free", "used, free and size"])(
  "paths with the same keys that tell %s",
  (told) => {
    interface Path {
      path: string;
      used: number | string;
      size: number;
      /** What the system keeps for itself, which is neither used nor free. */
      kept?: number;
      level?: number | string;
    }
    const GB = sizeOf("GB");
    const paths = (...all: Path[]): FixtureEntity[] => [
      ...device("box", "mystery_system", [["ping", 3, MS]]),
      ...all.flatMap(({ path, used, size, kept = 0, level }) => {
        const free = typeof used === "string" ? used : size - kept - used;
        const percent =
          level ??
          (typeof used === "string" ? used : Math.round((used / (size - kept)) * 1000) / 10);
        const values: Value[] =
          told === "used and free"
            ? [
                ["disk_use_percent", percent, PERCENT],
                ["disk_use", used, GB],
                ["disk_free", free, GB],
              ]
            : [
                ["disk_usage", percent, PERCENT],
                ["disk_used", used, GB],
                ["disk_size", typeof used === "string" ? used : size, GB],
                ["disk_free", free, GB],
              ];
        return device("box", "mystery_system", values).map((entity) => ({
          ...entity,
          id: `${entity.id}_${path}`,
          attributes: { ...entity.attributes, friendly_name: `box ${path} ${entity.key}` },
        }));
      }),
    ];
    const full = (path: string): Path => ({ path, used: 950, size: 1000 });

    it("are one storage where all three are of one disk", () => {
      const disk = paths(full("root"), full("home"), full("var"));
      expect(needsOf(disk)).toHaveLength(1);
      expect(needsOf(disk)[0]).toMatch(/^box root .*95 % full$/);
      const calm = ["root", "home", "var"].map((path) => ({ path, used: 400, size: 1000 }));
      expect(listOf(paths(...calm))).toHaveLength(1);
    });

    it("are one where a part of the disk is kept for the system", () => {
      const kept = ["root", "home"].map((path) => ({ path, used: 902, size: 1000, kept: 50 }));
      expect(needsOf(paths(...kept))).toHaveLength(1);
    });

    it("are two where two disks are as full, but not as large", () => {
      const two = paths(full("root"), { path: "backup", used: 1900, size: 2000 });
      expect(needsOf(two)).toHaveLength(2);
    });

    it("keep another disk that is as full and does not tell its sizes", () => {
      const other: Path = { path: "backup", used: "unavailable", size: 0, level: 95 };
      expect(needsOf(paths(full("root"), other))).toHaveLength(2);
      expect(needsOf(paths(full("root"), full("home"), other))).toHaveLength(3);
    });

    it("name the one that stops answering beside the disk of the others", () => {
      const silent: Path = { path: "var", used: "unavailable", size: 0 };
      const needs = needsOf(paths(full("root"), full("home"), silent));
      expect(needs).toHaveLength(2);
      expect(needs[0]).toMatch(/^box var .*: Not reachable$/);
      expect(needs[1]).toMatch(/^box root .*: 95 % full$/);
    });

    it("stay apart where they tell percentages only", () => {
      const percentages = paths(full("root"), full("home")).filter(
        ({ key }) => key === "ping" || /percent|usage/.test(key!),
      );
      expect(needsOf(percentages)).toHaveLength(2);
    });

    it("are watched with their sizes, which decide whether they are one", () => {
      const hass = topicHass(paths(full("root"), full("home")));
      const sizes = Object.keys(hass.states).filter((id) => /disk/.test(id));
      expect(watchedOfField(tileOf(hass)).needs).toEqual(expect.arrayContaining(sizes));
    });
  },
);

describe("used and free per cent of a disk", () => {
  const disk = (used: string | number, free: string | number): FixtureEntity[] =>
    device("box", "mystery_disks", [
      ["ping", 3, MS],
      ["disk_free_percent", free, PERCENT],
      ["disk_used_percent", used, PERCENT],
    ]);

  it("are one storage", () => {
    expect(listOf(disk(40, 60))).toEqual(["box: 40 % full"]);
    expect(needsOf(disk(95, 5))).toEqual(["box: 95 % full"]);
  });

  it("stand in for each other", () => {
    expect(needsOf(disk("unavailable", 5))).toEqual(["box: 95 % full"]);
  });

  it("are one for each disk where several have the same keys", () => {
    const disks = ["a", "b"].flatMap((name) =>
      disk(40, 60).map((entity) => ({ ...entity, id: `${entity.id}_${name}` })),
    );
    expect(listOf(disks)).toHaveLength(2);
  });
});

describe("a percentage that is no level of a storage", () => {
  it.each([
    ...["pool_fragmentation", "raid_sync_progress", "raid_rebuild", "pool_scrub_progress"],
    ...["pool_resilver_percent", "raid_recovery", "pool_compression", "disk_health"],
    ...["disk_wear", "ssd_available_spare", "volume_deduplication", "filesystem_check_progress"],
    ...["pool_cache_hit_ratio", "disk_cache_hit", "disk_cache_ratio"],
  ])("is %s", (key) => {
    const entities = device("box", "mystery_disks", [
      ["ping", 3, MS],
      ["disk_used_percent", 40, PERCENT],
      [key, 97, PERCENT],
    ]);
    expect(needsOf(entities)).toEqual([]);
    expect(listOf(entities)).toEqual(["box: 40 % full"]);
  });

  it("is not the one of a pool that is a cache", () => {
    const pool = device("box", "mystery_disks", [
      ["ping", 3, MS],
      ["disk_used_percent", 40, PERCENT],
      ["cache_pool_usage", 97, PERCENT],
    ]);
    expect(needsOf(pool)).toEqual(["box cache_pool_usage: 97 % full"]);
  });
});

describe("a storage that two servers share and tell at different times", () => {
  const shared = (server: string, used: number): FixtureEntity[] =>
    device(
      `${server}_ceph`,
      "mystery_virtual",
      [
        ["storage_used", used, TB],
        ["storage_total", 10, TB],
        ["storage_used_percentage", used * 10, PERCENT],
      ],
      { via: server, deviceName: "ceph" },
    );
  const at = (north: number, south: number): HomeAssistant => ({
    ...topicHass([
      ...host("north"),
      ...host("south"),
      ...shared("north", north),
      ...shared("south", south),
    ]),
    user: { is_admin: true },
  });

  it("is one line, also right at the limit", () => {
    expect(needsOf(at(9.5, 9.52))).toEqual(["ceph: 95 % full"]);
    const limit = at(8.94, 8.96);
    expect(needsOf(limit)).toEqual(["ceph: 90 % full"]);
    expect(storageLines(limit, tileOf(limit).technology)).toEqual([]);
  });

  it("is not out while one of them still tells it, and the other server is named if it is", () => {
    const silent = (...names: string[]): string[] =>
      needsOf(
        without(names, [
          ...host("north"),
          ...host("south"),
          ...shared("north", 5),
          ...shared("south", 5),
        ]),
      );
    expect(silent("north_ceph")).toEqual([]);
    expect(silent("north_ceph", "south_ceph")).toEqual(["ceph: Not reachable"]);
    expect(silent("north", "north_ceph")).toEqual(["north: Not reachable"]);
  });

  it("names a node that only tells whether it is there, also while the other tells the storage", () => {
    const entities = [
      ...device("north", "mystery_virtual", [["node_status", "offline"]]),
      ...host("south"),
      ...shared("north", 5),
      ...shared("south", 5),
    ];
    expect(needsOf(without(["north_ceph"], entities))).toEqual(["north: Not reachable"]);
  });

  it("is never done while it is still full, whatever comes in between", async () => {
    const element = await mount<FieldPageCard>("fh-field-page-card", {
      hass: at(9.5, 9.5),
      config: { type: "", topic: "technology", dashboard: CONFIG },
    });
    const needsAt = async (north: number, south: number): Promise<string[]> => {
      element.hass = at(north, south);
      await element.updateComplete;
      return [...findAll(element, ".column")[0]!.querySelectorAll(".line")].map(textOf);
    };
    expect(await needsAt(9.5, 9.5)).toEqual(["ceph 95 % full"]);
    // A lot was written, which one of them tells first.
    expect(await needsAt(9.5, 9.9)).toEqual(["ceph 95 % full", "ceph 99 % full"]);
    expect(await needsAt(9.9, 9.9)).toEqual(["ceph 99 % full"]);
    expect(await needsAt(9.9, 5)).toEqual(["ceph 99 % full"]);
    expect(await needsAt(5, 5)).toEqual(["ceph Done"]);
  });
});
