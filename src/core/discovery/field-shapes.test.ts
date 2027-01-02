import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { HOMES } from "../../../test/homes";
import { many } from "../../../test/homes/parts";
import {
  device,
  guest,
  host,
  PERCENT,
  RATE,
  repository,
  sizeOf,
  speedTest,
  type Value,
} from "../../../test/homes/topic-pages";
import { storageLines, technologyNeeds } from "../topics/technology";
import { projectFigures, projectNeeds } from "../topics/projects";
import type { TopicsConfig } from "../config";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { discoveryOf } from "./discovery";
import type { FieldItems } from "./field-topics";

const CONFIG = { type: "custom:full-house" };
const TB = sizeOf("TB");
const GB = sizeOf("GB");
const COUNTER = { ...GB, state_class: "total_increasing" };
const MS = { device_class: "duration", unit_of_measurement: "ms" };
const BATTERY = { ...PERCENT, device_class: "battery" };
const RUNNING = { device_class: "running" };
const STATES = { device_class: "enum", options: ["running", "stopped", "paused"] };

const found = (hass: HomeAssistant, topics?: TopicsConfig) => {
  const config = { ...CONFIG, topics };
  return discoveryOf(hass, config, buildHome(hass, config));
};
const pagesOf = (hass: HomeAssistant): string[] =>
  found(hass).layout.fieldTiles.map(({ topic }) => topic);
const pagesIn = (entities: FixtureEntity[]): string[] => pagesOf(fixtureHass({}, entities));
const itemsIn = (entities: FixtureEntity[], topics?: TopicsConfig): FieldItems =>
  found(fixtureHass({}, entities), topics).fieldItems;
const technologyIn = (entities: FixtureEntity[], topics?: TopicsConfig) =>
  itemsIn(entities, topics).technology;

const ROUTER: Value[] = [
  ["gb_sent", 812, GB],
  ["gb_received", 4210, GB],
  ["kb_s_sent", 40, RATE],
  ["kb_s_received", 900, RATE],
  ["external_ip", "192.0.2.7"],
  ["connected", "on", { device_class: "connectivity" }, "binary_sensor"],
];
const TORRENTS: Value[] = [
  ["alltime_download", 900, COUNTER],
  ["alltime_upload", 1400, COUNTER],
  ["download_speed", 12, RATE],
  ["upload_speed", 3, RATE],
  ["current_status", "seeding"],
];
const wifiClient = (index: number): FixtureEntity[] =>
  device(`client_${index}`, "mystery_wifi", [
    ["client_bandwidth_rx", 3, RATE],
    ["client_bandwidth_tx", 1, RATE],
    ["client_data_total", 3, GB],
  ]);

/** What speaks of data and load, but is nothing that somebody looks after as a server. */
const SHAPES: [string, FixtureEntity[]][] = [
  ["a router", device("router", "mystery_router", ROUTER)],
  ["a torrent client", device("torrents", "mystery_torrents", TORRENTS)],
  ["the clients of a wireless network", many(6, wifiClient)],
  [
    "access points that tell their load",
    many(4, (index) =>
      device(`point_${index}`, "mystery_points", [
        ["cpu_utilization", 4, PERCENT],
        ["memory_utilization", 40, PERCENT],
        ["clients", 7],
        ["uplink_rx", 3, RATE],
      ]),
    ),
  ],
  [
    "a UPS",
    device("ups", "mystery_ups", [
      ["battery_charge", 100, BATTERY],
      ["ups_load", 23, PERCENT],
      ["ups_status", "OL"],
      ["transfer_time", 20, MS],
      ["fault", "off", { device_class: "problem" }, "binary_sensor"],
    ]),
  ],
  [
    "a media server",
    device("cinema", "mystery_cinema", [
      ["watching", 2],
      ["total_bandwidth", 20, RATE],
      ["lan_bandwidth", 12, RATE],
      ["wan_bandwidth", 8, RATE],
      ["library_size", 9, TB],
      ["photos_size", 1, TB],
    ]),
  ],
  [
    "a printer",
    device("printer", "mystery_copy", [
      ["memory_used", 30, PERCENT],
      ["pages", 812],
      ["scan_size", 2, sizeOf("MB")],
      ["marker", 64, PERCENT],
    ]),
  ],
  [
    "phones that tell their storage",
    many(4, (index) =>
      device(`phone_${index}`, "mystery_phone", [
        ["battery_level", 80, BATTERY],
        ["memory_used", 60, PERCENT],
        ["storage_free", 40, GB],
        ["storage_total", 128, GB],
      ]),
    ),
  ],
  [
    "a 3D printer",
    device("maker", "mystery_maker", [
      ["print_state", "printing", { device_class: "enum", options: ["idle", "printing", "error"] }],
      ["progress", 42, PERCENT],
      ["cpu_usage", 12, PERCENT],
      ["memory_used", 30, PERCENT],
      ["disk_free", 20, GB],
    ]),
  ],
  [
    "cameras that record",
    many(4, (index) =>
      device(`camera_${index}`, "mystery_eyes", [
        ["camera", "idle", {}, "camera"],
        ["cpu_usage", 12, PERCENT],
        ["hdd_storage", 30, PERCENT],
        ["storage_free", 20, GB],
      ]),
    ),
  ],
  [
    "mobile contracts",
    many(4, (index) =>
      device(`contract_${index}`, "mystery_contract", [
        ["data_used", 3, GB],
        ["data_total", 20, GB],
        ["data_remaining", 17, GB],
        ["ping", 20, MS],
      ]),
    ),
  ],
  [
    "backups",
    device("vault", "mystery_backup", [
      ["backup_size", 20, GB],
      ["last_backup_size", 20, GB],
      ["transfer_rate", 20, RATE],
    ]),
  ],
  [
    "a computer that only tells how large its disk is",
    device("desk", "mystery_desk", [
      ["cpu_usage", 12, PERCENT],
      ["disk_total", 500, GB],
    ]),
  ],
];

describe("what gives no page", () => {
  it.each(SHAPES)("%s", (_, entities) => expect(pagesIn(entities)).toEqual([]));

  it("all of it together", () => {
    expect(pagesIn(SHAPES.flatMap(([, entities]) => entities))).toEqual([]);
  });

  it("an invented home with only a router", () => {
    const hass = HOMES.onlyRouter!();
    expect(pagesOf(hass)).toEqual([]);
    expect(found(hass).fieldItems.technology.storages).toEqual([]);
  });
});

describe("a storage", () => {
  const needsOf = (hass: HomeAssistant): string[] =>
    technologyNeeds(hass, found(hass).fieldItems.technology).map(
      ({ name, text }) => `${name}: ${text}`,
    );
  const linesOf = (values: Value[]): string[] => {
    const hass = fixtureHass({}, device("vault", "mystery_disks", values));
    return storageLines(hass, found(hass).fieldItems.technology).map(
      ({ name, level }) => `${name} ${level === undefined ? "?" : Math.round(level)}`,
    );
  };

  it.each<[string, Value[], string[]]>([
    [
      "used and total",
      [
        ["disk_used", 2, TB],
        ["disk_total", 8, TB],
      ],
      ["vault 25"],
    ],
    [
      "used and free",
      [
        ["disk_used", 2, TB],
        ["disk_free", 6, TB],
      ],
      ["vault 25"],
    ],
    [
      "free and total",
      [
        ["disk_free", 2, TB],
        ["disk_total", 8, TB],
      ],
      ["vault 75"],
    ],
    [
      "in two units",
      [
        ["disk_used", 500, GB],
        ["disk_total", 2, TB],
      ],
      ["vault 25"],
    ],
    [
      "used, total, free and percent",
      [
        ["volume_size_used", 2, TB],
        ["volume_size_total", 8, TB],
        ["volume_size_free", 6, TB],
        ["volume_percentage_used", 26, PERCENT],
      ],
      ["vault 26"],
    ],
    [
      "several with a word of their own",
      [
        ["pool_a_used", 1, TB],
        ["pool_b_used", 2, TB],
        ["pool_a_total", 4, TB],
        ["pool_b_total", 4, TB],
      ],
      ["vault pool_a_used 25", "vault pool_b_used 50"],
    ],
    [
      "never a counter of what went through it",
      [
        ["disk_read", 8, TB],
        ["disk_written", 8, TB],
        ["disk_total_bytes", 8, { ...TB, state_class: "total_increasing" }],
        ["disk_free", 1, TB],
      ],
      ["vault ?"],
    ],
  ])("is %s", (_, values, lines) => {
    // The load makes the source clear; the second device keeps the first from being a server.
    const both = [...values, ["ping", 3, MS] as Value];
    expect(linesOf(both)).toEqual(lines);
  });

  it("does not guess which size belongs to which where all have the same key", () => {
    const entities = ["tank", "backup"].flatMap((pool) =>
      device("vault", "mystery_disks", [
        ["pool_used", 7, TB],
        ["pool_total", 8, TB],
        ["ping", 3, MS],
      ]).map((entity) => ({ ...entity, id: `${entity.id}_${pool}` })),
    );
    const { storages } = technologyIn(entities);
    expect(storages.map(({ id, total }) => [id, total])).toEqual([
      ["sensor.vault_pool_used_tank", undefined],
      ["sensor.vault_pool_used_backup", undefined],
    ]);
  });

  it("needs the user from 90 % on, under the name of its device", () => {
    const at = (used: number): string[] =>
      needsOf(
        fixtureHass(
          {},
          device("box", "mystery_disks", [
            ["cpu_used", 3, PERCENT],
            ["disk_used", used, TB],
            ["disk_total", 10, TB],
          ]),
        ),
      );
    expect(at(8.9)).toEqual([]);
    expect(at(9)).toEqual(["box: 90 % full"]);
  });

  it("is one for each of twelve guests, none of which is listed", () => {
    const inside = (name: string, via?: string): FixtureEntity[] =>
      device(
        name,
        "mystery_virtual",
        [
          ["cpu_used", 3, PERCENT],
          ["disk_used", 10, GB],
          ["disk_total", 40, GB],
          ...(via ? [["status", "on", RUNNING, "binary_sensor"] as Value] : []),
        ],
        { via },
      );
    const { storages } = technologyIn([
      ...inside("main"),
      ...many(12, (index) => inside(`guest_${index}`, "main")),
    ]);
    expect(storages).toHaveLength(13);
    expect(storages.filter(({ isListed }) => isListed).map(({ thing }) => thing.id)).toEqual([
      "main",
    ]);
  });
});

describe("what runs", () => {
  const twice = (name: string): FixtureEntity[] =>
    device(
      name,
      "mystery_virtual",
      [
        ["cpu_used", 3, PERCENT],
        ["status", "on", RUNNING, "binary_sensor"],
        ["vm_state", "running", STATES],
      ],
      { via: "main" },
    );

  it("is one for each guest, also where it says so twice", () => {
    const { services } = technologyIn([...host("main"), ...twice("web"), ...twice("mail")]);
    expect(services).toEqual(["binary_sensor.web_status", "binary_sensor.mail_status"]);
  });

  it("is every app of a device that carries several, each once", () => {
    const apps = ["photos", "films", "notes"];
    const sameKey = apps.flatMap((app) =>
      device("docker", "mystery_apps", [
        ["app_running", "on", RUNNING, "binary_sensor"],
        ["app_state", "running", STATES],
      ]).map((entity) => ({ ...entity, id: `${entity.id}_${app}` })),
    );
    const ownKeys = device(
      "box",
      "mystery_box",
      apps.map((app): Value => [`${app}_running`, "on", RUNNING, "binary_sensor"]),
    );
    const load = (name: string, platform: string): FixtureEntity[] =>
      device(name, platform, [
        ["cpu_used", 3, PERCENT],
        ["disk_free", 3, TB],
      ]);
    expect(technologyIn([...sameKey, ...load("docker", "mystery_apps")]).services).toHaveLength(3);
    expect(technologyIn([...ownKeys, ...load("box", "mystery_box")]).services).toHaveLength(3);
  });

  describe("as the only app or job of a storage server", () => {
    const server = (name: string, job: Value, load: string | number = 9): FixtureEntity[] =>
      device(name, "mystery_vault", [
        ["cpu", load, PERCENT],
        ["memory", load, PERCENT],
        ["pool_free", 3, TB],
        ["pool_healthy", "off", {}, "binary_sensor"],
        ["system_alerts_critical", "on", { device_class: "problem" }, "binary_sensor"],
        job,
      ]);
    const jobs: [string, Value][] = [
      ["an app", ["app_running", "off", RUNNING, "binary_sensor"]],
      ["a service", ["service_state", "stopped", STATES]],
      ["a backup", ["backup_state", "idle", { ...STATES, options: ["idle", "running"] }]],
    ];
    const needs = (entities: FixtureEntity[]): number => {
      const hass = fixtureHass({}, entities);
      return technologyNeeds(hass, found(hass).fieldItems.technology).length;
    };

    it.each(jobs)("hides no fault of the server while %s does not run", (_, job) => {
      expect(needs(server("vault", job))).toBe(2);
      // And it is missed when it does not answer.
      expect(needs(server("vault", job, "unavailable"))).toBe(3);
    });

    it.each(jobs)("does not make servers the guests of nothing: %s", (_, job) => {
      const both = [...server("vault", job), ...server("cellar", job)];
      expect(technologyIn(both).servers).toHaveLength(2);
      expect(pagesIn(both)).toEqual(["technology"]);
    });
  });

  describe("without the load of its host", () => {
    const stopped = guest("mail", "main", { isRunning: false }).map((entity) =>
      entity.id.startsWith("sensor.") ? { ...entity, state: "unavailable" } : entity,
    );
    const guests = [...guest("web", "main"), ...guest("wiki", "main"), ...stopped];
    const silentHost = device("main", "mystery_virtual", [["disk_free", 3, TB]]);
    const needs = (entities: FixtureEntity[], topics?: TopicsConfig): string[] => {
      const hass = fixtureHass({}, entities);
      const { technology } = found(hass, topics).fieldItems;
      return technologyNeeds(hass, technology).map(({ name }) => name);
    };

    it("is still no server, and no fault when it is stopped", () => {
      const all = [...silentHost, ...guests];
      expect(technologyIn(all)).toMatchObject({ servers: [] });
      expect(technologyIn(all).services).toHaveLength(3);
      expect(needs(all)).toEqual([]);
    });

    it("stays what it is when the host is left out", () => {
      const topics = { leave_out: ["sensor.main_cpu_used", "sensor.main_memory_used_perc"] };
      const all = [...host("main"), ...guests];
      expect(technologyIn(all, topics).servers).toEqual([]);
      expect(needs(all, topics)).toEqual([]);
      // Also those that do not say whether they run.
      const silent = all.filter(({ id }) => id !== "binary_sensor.web_status");
      expect(technologyIn(silent, topics).servers).toEqual([]);
      expect(technologyIn(silent, { sources: { main: "leave_out" } }).servers).toEqual([]);
    });

    it("is a server as the only one, and says when it is stopped", () => {
      const one = (state: string, load: string) =>
        device("box", "mystery_box", [
          ["cpu_used", load, PERCENT],
          ["disk_free", 3, TB],
          ["status", state, RUNNING, "binary_sensor"],
        ]);
      expect(technologyIn(one("on", "3")).servers.map(({ thing }) => thing.id)).toEqual(["box"]);
      expect(needs(one("off", "unavailable"))).toEqual([]);
      expect(needs(one("on", "unavailable"))).toEqual(["box"]);
    });
  });
});

describe("the connection to the internet", () => {
  const linesIn = (entities: FixtureEntity[]): string[] =>
    technologyIn(entities).lines.map(({ thing }) => thing.id);

  it("is a speed test, not a router, whose speed of now would look like a slow connection", () => {
    expect(linesIn(speedTest())).toEqual(["speed"]);
    expect(linesIn(device("router", "mystery_router", ROUTER))).toEqual([]);
  });

  it("is no device that only uses it", () => {
    expect(linesIn(device("torrents", "mystery_torrents", TORRENTS))).toEqual([]);
    expect(linesIn(many(3, wifiClient))).toEqual([]);
    // Not even where each of them is asked how fast it answers.
    const asked = many(3, (index) => [
      ...wifiClient(index),
      ...device(`client_${index}`, "mystery_wifi", [["ping", 3, MS]]),
    ]);
    expect(linesIn(asked)).toEqual([]);
  });
});

describe("what a counter of a project counts over", () => {
  const withKeys = (...values: Value[]): FixtureEntity[] =>
    many(3, (index) =>
      device(`repo_${index}`, "mystery_code", [
        ["open_issues", 1],
        ["stars", 2],
        ["last_commit", "2026-03-10T10:00:00Z", { device_class: "timestamp" }],
        ...values,
      ]),
    );
  const countersOf = (...values: Value[]) => {
    const { commits, solved } = itemsIn(withKeys(...values)).development.projects[0]!;
    return [commits, solved].map((counter) => counter && `${counter.id} ${counter.period}`);
  };

  it.each<[string, string | undefined]>([
    ["commits_this_month", "month"],
    ["commits_month", "month"],
    ["commits_7d", "week"],
    ["commits_last_7_days", "week"],
    ["commits_last_month", undefined],
    ["commits_previous_month", undefined],
    ["commits_this_week", undefined],
    ["commits_last_week", undefined],
    ["commits_per_month", undefined],
    ["average_commits_month", undefined],
    ["commits_30d", undefined],
  ])("is for %s %s", (key, period) => {
    expect(countersOf([key, 5])).toEqual([period && `sensor.repo_1_${key} ${period}`, undefined]);
  });

  it("is this month also where the last one comes first", () => {
    expect(countersOf(["commits_last_month", 50], ["commits_this_month", 5])[0]).toBe(
      "sensor.repo_1_commits_this_month month",
    );
  });

  it("is no calendar week for tickets, which is not seven days", () => {
    expect(countersOf(["issues_resolved_this_week", 5], ["issues_resolved_last_week", 5])[1]).toBe(
      undefined,
    );
  });
});

describe("an account", () => {
  const person = device("octo", "mystery_code", [
    ["commits_this_month", 900],
    ["open_pull_requests", 7],
    ["followers", 12],
    ["last_updated", "2026-03-10T10:00:00Z", { device_class: "timestamp" }],
  ]);

  it("is no project, also with a time and with pull requests of its own", () => {
    const repositories = many(3, (index) => repository(`repo_${index}`, { commits: 2, pulls: 1 }));
    const hass = fixtureHass({}, [...person, ...repositories]);
    const { development } = found(hass).fieldItems;
    expect(development.projects.map(({ thing }) => thing.id)).toEqual([
      "repo_1",
      "repo_2",
      "repo_3",
    ]);
    expect(projectFigures(hass, development).figures[0]!.value).toBe("6");
    expect(projectNeeds(hass, development).map(({ name }) => name)).toEqual([
      "3 pull requests open",
    ]);
  });
});
