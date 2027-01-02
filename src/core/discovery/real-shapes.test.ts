/**
 * What integrations of Home Assistant 2026.12 register by default, with their keys, classes and
 * categories, under invented names: nothing may depend on which one it is.
 */
import { describe, expect, it } from "vitest";
import { withState } from "../../../test/mount";
import type { FixtureEntity } from "../../../test/fixture";
import { many } from "../../../test/homes/parts";
import { device, PERCENT, RATE, sizeOf, type Value } from "../../../test/homes/topic-pages";
import { topicHass } from "../../../test/topics";
import type { TopicsConfig } from "../config";
import { buildHome } from "../home-model";
import { fieldNeeds } from "../topics/field-summary";
import { projectLine } from "../topics/projects";
import { connectionFigures, serverLines, serviceLines, storageLines } from "../topics/technology";
import type { HomeAssistant } from "../types";
import { discoveryOf } from "./discovery";

const NOW = new Date("2026-03-12T17:00:00Z");
const GB = sizeOf("GB");
const TB = sizeOf("TB");
const MS = { device_class: "duration", unit_of_measurement: "ms" };
const COUNTER = { ...GB, state_class: "total_increasing" };
const RUNNING = { device_class: "running" };
const PROBLEM = { device_class: "problem" };
const SAFETY = { device_class: "safety" };
const CONNECTED = { device_class: "connectivity" };
const BATTERY = { ...PERCENT, device_class: "battery" };
const enumOf = (...options: string[]) => ({ device_class: "enum", options });
const GUEST_STATES = enumOf("running", "stopped", "suspended");

const diagnostic = (
  name: string,
  platform: string,
  values: Value[],
  rest: Partial<FixtureEntity> = {},
): FixtureEntity[] => device(name, platform, values, { category: "diagnostic", ...rest });

/** A host of virtual machines: nearly everything that it tells is a diagnostic. */
const VIRTUAL = "mystery_hypervisor";
const node = (name: string, { cpu = 12, status = "online", running = "on" } = {}) => [
  ...diagnostic(name, VIRTUAL, [
    ["status", running, RUNNING, "binary_sensor"],
    ["node_cpu", cpu, PERCENT],
    ["node_max_memory", 64, GB],
    ["node_memory_percentage", cpu && 48, PERCENT],
  ]),
  ...device(name, VIRTUAL, [["node_status", status, enumOf("online", "offline", "unknown")]]),
];
const machine = (name: string, kind: "vm" | "container", via: string, state = "running") => [
  ...diagnostic(
    name,
    VIRTUAL,
    [
      ["status", state === "running" ? "on" : "off", RUNNING, "binary_sensor"],
      [`${kind}_cpu`, 3, PERCENT],
      [`${kind}_max_memory`, 4, GB],
      [`${kind}_memory_percentage`, 50, PERCENT],
    ],
    { via, service: true },
  ),
  ...device(name, VIRTUAL, [[`${kind}_status`, state, GUEST_STATES]], { via, service: true }),
];
const pool = (name: string, via: string, used = 40) =>
  diagnostic(
    name,
    VIRTUAL,
    [
      ["storage_active", "on", {}, "binary_sensor"],
      ["storage_enabled", "on", {}, "binary_sensor"],
      ["storage_shared", "off", {}, "binary_sensor"],
      ["storage_used", used / 25, TB],
      ["storage_total", 4, TB],
      ["storage_available", 4 - used / 25, TB],
      ["storage_used_percentage", used, PERCENT],
    ],
    { via, service: true },
  );
const hypervisor = [
  ...node("north"),
  ...node("south"),
  ...machine("web", "vm", "north"),
  ...machine("mail", "container", "north", "stopped"),
  ...pool("local", "north"),
];

/** A storage server whose one device has everything, all of it diagnostics. */
const nas = (volumes: number[]): FixtureEntity[] => [
  ...diagnostic("cellar", "mystery_cellar", [
    ["status", "Good"],
    ["cpu_usage", 7, PERCENT],
    ["memory_percent_used", 31, PERCENT],
    ["network_link_status", "Up"],
  ]),
  ...volumes.flatMap((used, index) =>
    diagnostic("cellar", "mystery_cellar", [["volume_percentage_used", used, PERCENT]]).map(
      (entity) => ({ ...entity, id: `${entity.id}_${index + 1}` }),
    ),
  ),
];

/** A storage server whose volumes and disks are devices of their own. */
const station = ({ used = 60, badSectors = "off" } = {}): FixtureEntity[] => [
  ...device("loft", "mystery_station", [
    ["status", "on", SAFETY, "binary_sensor"],
    ["cpu_user_load", 4, PERCENT],
    ["cpu_total_load", 11, PERCENT],
    ["cpu_5min_load", 0.4, { unit_of_measurement: "load" }],
    ["memory_real_usage", 35, PERCENT],
    ["memory_available_swap", 2, GB],
    ["memory_available_real", 3, GB],
    ["memory_total_swap", 4, GB],
    ["memory_total_real", 8, GB],
    ["network_up", 1, RATE],
    ["network_down", 2, RATE],
  ]),
  ...device(
    "loft_volume_1",
    "mystery_station",
    [
      ["volume_status", "normal"],
      ["volume_size_used", used / 12.5, TB],
      ["volume_percentage_used", used, PERCENT],
    ],
    { via: "loft" },
  ),
  ...many(2, (index) =>
    diagnostic(
      `loft_drive_${index}`,
      "mystery_station",
      [
        ["disk_status", "normal"],
        ["disk_exceed_bad_sector_thr", badSectors, SAFETY, "binary_sensor"],
        ["disk_below_remain_life_thr", "off", SAFETY, "binary_sensor"],
      ],
      { via: "loft" },
    ),
  ),
];

/** A monitor on a computer, with the containers and the graphics card on the same device. */
const monitored = (name: string, rest: Value[] = []): FixtureEntity[] =>
  device(name, "mystery_glance", [
    ["container_active", 6],
    ["container_cpu_usage", 91, PERCENT],
    ["container_memory_used", 812, sizeOf("MiB")],
    ["gpu_memory_usage", 92, PERCENT],
    ["gpu_processor_usage", 93, PERCENT],
    ["cpu_usage", 14, PERCENT],
    ["memory_usage", 44, PERCENT],
    ["memory_use", 3000, sizeOf("MiB")],
    ["memory_free", 5000, sizeOf("MiB")],
    ["swap_usage", 5, PERCENT],
    ["process_running", 2],
    ["disk_usage", 55, PERCENT],
    ["disk_used", 55, sizeOf("GiB")],
    ["disk_size", 100, sizeOf("GiB")],
    ["disk_free", 45, sizeOf("GiB")],
    ["diskio_read", 1, RATE],
    ["network_rx", 1, RATE],
    ["network_tx", 1, RATE],
    ...rest,
  ]);

const endpoint = [
  ...diagnostic(
    "harbour",
    "mystery_harbour",
    [
      ["status", "on", RUNNING, "binary_sensor"],
      ["containers_count", 2],
      ["containers_running", 2],
      ["container_disk_usage_reclaimable", 1, GB],
      ["container_disk_usage_total_size", 2, GB],
      ["image_disk_usage_reclaimable", 3, GB],
      ["image_disk_usage_total_size", 9, GB],
      ["volume_disk_usage_total_size", 4, GB],
    ],
    { service: true },
  ),
  ...many(3, (index) => [
    ...diagnostic(
      `ship_${index}`,
      "mystery_harbour",
      [
        ["status", "on", RUNNING, "binary_sensor"],
        ["container_out_of_memory", "off", PROBLEM, "binary_sensor"],
        ["cpu_usage_total", 1, PERCENT],
        ["memory_usage_percentage", 2, PERCENT],
      ],
      { via: "harbour", service: true },
    ),
    ...device(
      `ship_${index}`,
      "mystery_harbour",
      [["container_state", "running", enumOf("created", "running", "paused", "exited", "dead")]],
      { via: "harbour", service: true },
    ),
  ]),
];

const speedTest = device("speed", "mystery_speed", [
  ["ping", 6, MS],
  ["download", 912, RATE],
  ["upload", 48, RATE],
]);

const mesh = [
  ...diagnostic("gateway", "mystery_mesh", [
    ["cpu_load", 9, PERCENT],
    ["memory_usage", 30, PERCENT],
    ["disk_usage", 95, PERCENT],
  ]),
  ...many(3, (index) =>
    diagnostic(`port_${index}`, "mystery_mesh", [["", "on", CONNECTED, "binary_sensor"]], {
      via: "gateway",
    }),
  ),
];
const tracker = { id: "device_tracker.somebody", state: "home", device: "somebody" };

const repositories = many(3, (index) => [
  ...diagnostic(`code_${index}`, "mystery_forge", [
    ["stargazers_count", 7],
    ["forks_count", 1],
    ["issues_count", 4],
    ["pulls_count", 0],
    ["merged_pulls_count", 90],
    ["latest_release_downloads", 12],
  ]),
  ...device(`code_${index}`, "mystery_forge", [
    ["latest_commit", "Fix the roof"],
    ["latest_release", "v2"],
    ["latest_issue", "Roof leaks"],
    ["latest_pull_request", "Mend the roof"],
    ["latest_tag", "v2"],
  ]),
]);

const open = (entities: FixtureEntity[] | HomeAssistant, topics?: TopicsConfig) => {
  const hass = Array.isArray(entities) ? topicHass(entities) : entities;
  const config = { type: "custom:full-house", topics };
  return { hass, ...discoveryOf(hass, config, buildHome(hass, config)) };
};
const pagesIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  open(entities, topics).layout.fieldTiles.map(({ topic }) => topic);
const needsIn = (entities: FixtureEntity[] | HomeAssistant): string[] => {
  const { hass, fieldItems } = open(entities);
  return fieldNeeds(hass, { topic: "projects_technology", ...fieldItems }).map(
    ({ name, text }) => `${name}: ${text}`,
  );
};
const linesIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[] => {
  const { hass, fieldItems } = open(entities, topics);
  const { technology, development } = fieldItems;
  return [
    ...serverLines(hass, technology).map(({ name, text }) => `server ${name}: ${text}`),
    ...serviceLines(hass, technology).lines.map(({ name, text }) => `service ${name}: ${text}`),
    ...storageLines(hass, technology).map(({ name, text }) => `storage ${name}: ${text}`),
    ...technology.lines.map(
      (line) =>
        `internet ${connectionFigures(hass, line)
          .map(({ value, label }) => `${value} ${label}`)
          .join(", ")}`,
    ),
    ...development.projects.map((project) => {
      const { name, text } = projectLine(hass, project, NOW);
      return `project ${name}: ${text}`;
    }),
  ];
};

describe("what has a page alone", () => {
  it.each<[string, FixtureEntity[], string[], string[]]>([
    [
      "a host of virtual machines",
      hypervisor,
      ["technology"],
      [
        "server north: CPU 12 % · Memory 48 %",
        "server south: CPU 12 % · Memory 48 %",
        "service web: Open",
        "service mail: Closed",
        "storage local: 40 % full, 2.4 TB free",
      ],
    ],
    [
      "a storage server with everything on one device",
      nas([40]),
      ["technology"],
      ["server cellar: CPU 7 % · Memory 31 %", "storage cellar: 40 % full"],
    ],
    [
      "a storage server with two volumes",
      nas([40, 50]),
      ["technology"],
      [
        "server cellar: CPU 7 % · Memory 31 %",
        "storage cellar volume_percentage_used: 40 % full",
        "storage cellar volume_percentage_used: 50 % full",
      ],
    ],
    [
      "a storage server whose volume is a device of its own",
      station(),
      ["technology"],
      ["server loft: CPU 11 % · Memory 35 %", "storage loft_volume_1: 60 % full"],
    ],
    [
      "a monitored computer",
      monitored("attic"),
      ["technology"],
      ["server attic: CPU 14 % · Memory 44 %", "storage attic: 55 % full, 45 GiB free"],
    ],
    [
      "three repositories of a code host",
      repositories,
      ["projects"],
      many(3, (index) => [`project code_${index}: 4 tickets open`]),
    ],
  ])("%s", (_, entities, pages, lines) => {
    expect(pagesIn(entities)).toEqual(pages);
    expect(linesIn(entities)).toEqual(lines);
    expect(needsIn(entities)).toEqual([]);
  });
});

/** Somebody asks for films and series here, and says what is wrong with one. */
const wishes = device("wishes", "mystery_wishes", [
  ["total_requests", 90],
  ["movie_requests", 50],
  ["tv_requests", 40],
  ["pending_requests", 2],
  ["declined_requests", 1],
  ["processing_requests", 3],
  ["available_requests", 84],
  ["total_issues", 12],
  ["open_issues", 2],
  ["closed_issues", 10],
  ["video_issues", 5],
  ["audio_issues", 4],
  ["subtitle_issues", 3],
]);

/** Quiet where a page would say little or something wrong; some have a line beside others. */
const QUIET: [string, FixtureEntity[], string[]][] = [
  [
    "a dish for the internet, which tells what goes through it now",
    [
      ...device("dish", "mystery_dish", [
        ["ping", 30, MS],
        ["downlink_throughput", 2, RATE],
        ["uplink_throughput", 1, RATE],
        ["ping_drop_rate", 0, PERCENT],
        ["download", 800, COUNTER],
        ["upload", 90, COUNTER],
      ]),
      ...diagnostic("dish", "mystery_dish", [["signal_quality", 99, PERCENT]]),
    ],
    [],
  ],
  ["wishes for films, whose issues are about these", wishes, []],
  ["a speed test", speedTest, ["internet 912 MB/s down, 48 MB/s up, 6 ms latency"]],
  ["a speed test without latency", device("fast", "mystery_fast", [["download", 90, RATE]]), []],
  ["containers without a server", endpoint, many(3, (index) => [`service ship_${index}: Open`])],
  [
    "a router that counts its traffic, whose speed of now is not that of the connection",
    [
      ...device("box", "mystery_box", [
        ["external_ip", "192.0.2.7"],
        ["external_ipv6", "2001:db8::7"],
        ["kb_s_sent", 40, RATE],
        ["kb_s_received", 900, RATE],
        ["max_kb_s_sent", 5000, RATE],
        ["max_kb_s_received", 9000, RATE],
        ["gb_sent", 812, COUNTER],
        ["gb_received", 4210, COUNTER],
      ]),
      ...diagnostic("box", "mystery_box", [["is_connected", "on", CONNECTED, "binary_sensor"]]),
    ],
    [],
  ],
  [
    "a router behind a standard",
    [
      ...device("igd", "mystery_igd", [
        ["download_speed", 40, RATE],
        ["upload_speed", 4, RATE],
      ]),
      ...diagnostic("igd", "mystery_igd", [
        ["external_ip", "192.0.2.7"],
        ["wan_status", "on", CONNECTED, "binary_sensor"],
      ]),
    ],
    [],
  ],
  ["a router with load and disk as diagnostics", mesh, []],
  [
    "access points and what is connected to them",
    [
      ...many(4, (index) =>
        diagnostic(`point_${index}`, "mystery_points", [
          ["device_cpu_utilization", 4, PERCENT],
          ["device_memory_utilization", 40, PERCENT],
          ["device_state", "connected", enumOf("connected", "disconnected")],
        ]),
      ),
      { ...tracker, platform: "mystery_points" },
    ],
    [],
  ],
  [
    "a router with a disk in it",
    [
      ...diagnostic("hub", "mystery_hub", [["partition_free_space", 20, PERCENT]]),
      { ...tracker, platform: "mystery_hub" },
    ],
    [],
  ],
  [
    "a recorder of cameras, which is always full",
    [
      ...diagnostic("recorder", "mystery_recorder", [
        ["cpu_utilization", 20, PERCENT],
        ["memory_utilization", 20, PERCENT],
        ["storage_utilization", 99, PERCENT],
      ]),
      ...device("gate", "mystery_recorder", [["camera", "idle", {}, "camera"]], {
        via: "recorder",
      }),
    ],
    [],
  ],
  [
    "a tablet on the wall",
    [
      ...diagnostic("tablet", "mystery_kiosk", [
        ["internal_storage_free_space", 9, GB],
        ["internal_storage_total_space", 32, GB],
      ]),
      ...device("tablet", "mystery_kiosk", [["", 80, BATTERY]]),
    ],
    [],
  ],
  [
    "displays that tell what is free in them",
    many(4, (index) =>
      diagnostic(`display_${index}`, "mystery_display", [["storage_free_space", 2, GB]]),
    ),
    [],
  ],
  [
    "microcontrollers",
    many(4, (index) =>
      diagnostic(`chip_${index}`, "esphome", [
        ["cpu_usage", 9, PERCENT],
        ["memory_usage", 40, PERCENT],
        ["disk_usage", 40, PERCENT],
      ]),
    ),
    [],
  ],
  [
    "a torrent client",
    device("torrents", "mystery_torrents", [
      ["current_status", "idle", enumOf("idle", "up_down", "seeding", "downloading")],
      ["connection_status", "connected", enumOf("connected", "firewalled", "disconnected")],
      ["download_speed", 12, RATE],
      ["upload_speed", 3, RATE],
      ["alltime_download", 900, COUNTER],
      ["alltime_upload", 1400, COUNTER],
    ]),
    [],
  ],
  [
    "a torrent client that knows the space for its downloads",
    device("sharing", "mystery_sharing", [
      ["download_speed", 12, RATE],
      ["upload_speed", 3, RATE],
      ["download_dir_free_space", 300, GB],
      ["session_download", 9, COUNTER],
    ]),
    [],
  ],
  [
    "a downloader that knows how full its disk is",
    device("loader", "mystery_loader", [
      ["status", "Idle"],
      ["speed", 0, RATE],
      ["queue", 0, sizeOf("MB")],
      ["left", 0, sizeOf("MB")],
      ["total_disk_space", 1000, GB],
      ["free_disk_space", 400, GB],
      ["overall_total", 9000, COUNTER],
    ]),
    ["storage loader: 60 % full, 400 GB free"],
  ],
  [
    "a collector of films that does not say whether its space is free or used",
    [
      ...device("films", "mystery_films", [["disk_space", 500, GB]]),
      ...diagnostic("films", "mystery_films", [["health", "off", PROBLEM, "binary_sensor"]]),
    ],
    [],
  ],
  [
    "a collector of photos, which tells the disk below it",
    diagnostic("photos", "mystery_photos", [
      ["disk_size", 1000, GB],
      ["disk_available", 400, GB],
      ["photos_count", 40_000],
    ]),
    ["storage photos: 60 % full, 400 GB free"],
  ],
  [
    "storage in the cloud",
    diagnostic("cloud", "mystery_cloud", [
      ["storage_total", 100, GB],
      ["storage_used", 20, GB],
    ]),
    ["storage cloud: 20 % full"],
  ],
  [
    "a UPS",
    device("ups", "mystery_ups", [
      ["battery_charge", 100, BATTERY],
      ["ups_load", 23, PERCENT],
      ["ups_status_display", "Online"],
    ]),
    [],
  ],
  [
    "filters for names on the network",
    [
      ...device("filter", "mystery_filter", [
        ["status", "on", {}, "binary_sensor"],
        ["ads_blocked_today", 90],
        ["ads_percentage_today", 9, PERCENT],
        ["dns_queries_today", 900],
      ]),
      ...device("guard", "mystery_guard", [
        ["dns_queries", 90],
        ["dns_queries_blocked_ratio", 9, PERCENT],
        ["average_processing_speed", 9, MS],
      ]),
    ],
    [],
  ],
  [
    "watched pages",
    many(4, (index) => [
      ...device(`site_${index}`, "mystery_watch", [["", "on", CONNECTED, "binary_sensor"]]),
      ...diagnostic(`site_${index}`, "mystery_watch", [
        ["monitor_status", "up", enumOf("down", "pause", "up")],
      ]),
      ...device(`probe_${index}`, "mystery_probe", [
        ["response_time", 90, MS],
        ["status", "up", enumOf("down", "up", "pending", "maintenance")],
      ]),
    ]),
    [],
  ],
  [
    "a build server",
    device("builds", "mystery_builds", [
      ["latest_build", "7"],
      ["build_id", 7],
      ["result", "succeeded"],
      ["source_version", "abc"],
      ["work_item_count", 3],
    ]),
    [],
  ],
  [
    "a dishwasher with a level of powder",
    [
      ...device("dishes", "mystery_kitchen", [
        ["status", "running", enumOf("idle", "running", "paused", "finished")],
      ]),
      ...diagnostic("dishes", "mystery_kitchen", [["power_disk_level", 95, PERCENT]]),
    ],
    [],
  ],
];

describe("what has no page alone", () => {
  it.each(QUIET)("%s", (_, entities, lines) => {
    expect(pagesIn(entities)).toEqual([]);
    expect(linesIn(entities)).toEqual(lines);
    expect(needsIn(entities)).toEqual([]);
  });
});

describe("issues that are no software", () => {
  const fieldsOf = (entities: FixtureEntity[]): string[] =>
    open(entities).fields.fields.map(({ name }) => name);

  it("make no field, and add nothing to the projects beside them", () => {
    expect(fieldsOf(wishes)).toEqual([]);
    const { development } = open([...wishes, ...repositories]).fieldItems;
    expect(development.projects.map(({ platform }) => platform)).toEqual(
      many(3, () => ["mystery_forge"]),
    );
  });

  it("are no project either when the user puts them there", () => {
    const { development } = open(wishes, { sources: { mystery_wishes: "development" } }).fieldItems;
    expect(development.projects).toEqual([]);
  });

  it("are not those of a tracker that only knows open and solved ones", () => {
    const tracker = device("plan", "mystery_plan", [
      ["open_issues", 4],
      ["total_issues", 90],
      ["closed_issues", 86],
    ]);
    expect(fieldsOf(tracker)).toEqual(["development"]);
    expect(open(tracker).fieldItems.development.projects).toHaveLength(1);
  });
});

describe("a storage that several hosts of a cluster share", () => {
  const shared = (host: string, name: string, used: number, free: number): FixtureEntity[] =>
    device(
      `${host}_${name}`,
      VIRTUAL,
      [
        ["storage_used", used, TB],
        ["storage_available", free, TB],
      ],
      { via: host, deviceName: name },
    );
  const needs = (...pools: FixtureEntity[][]): string[] =>
    needsIn([...node("north"), ...node("south"), ...pools.flat()]);

  it("is told once where name and sizes are the same", () => {
    expect(needs(shared("north", "ceph", 9.5, 0.5), shared("south", "ceph", 9.5, 0.5))).toEqual([
      "ceph: 95 % full, 0.5 TB free",
    ]);
  });

  it("is told for each that differs in name or size", () => {
    expect(needs(shared("north", "local", 9.5, 0.5), shared("south", "local", 19, 1))).toHaveLength(
      2,
    );
    expect(
      needs(shared("north", "local", 9.5, 0.5), shared("south", "other", 9.5, 0.5)),
    ).toHaveLength(2);
  });

  it("is told for each where only the percentage is the same, which can be chance", () => {
    const level = (host: string): FixtureEntity[] =>
      device(`${host}_local`, VIRTUAL, [["storage_used_percentage", 95, PERCENT]], {
        via: host,
        deviceName: "local",
      });
    // Sizes of something else, so that the integration is recognised.
    expect(needs(level("north"), level("south"), shared("north", "big", 1, 9))).toHaveLength(2);
  });
});

describe("diagnostics that form a server", () => {
  const fieldsIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
    open(entities, topics).fields.fields.map(({ name, status }) => `${name} ${status}`);

  it("are recognised without a question", () => {
    expect(fieldsIn(hypervisor)).toEqual(["technology clear"]);
    expect(fieldsIn(nas([40]))).toEqual(["technology clear"]);
    expect(open(nas([40])).fields.candidates).toEqual([]);
  });

  it("are left out and brought back by the user", () => {
    const sources = { mystery_cellar: "leave_out" } as const;
    expect(pagesIn(nas([40]), { sources })).toEqual([]);
    expect(open(nas([40]), { sources }).fields.leftOut.map(({ id }) => id)).toEqual([
      "mystery_cellar",
    ]);
    expect(pagesIn(nas([40]), { sources: { mystery_cellar: "technology" } })).toEqual([
      "technology",
    ]);
    expect(pagesIn(nas([40]), { sources: { cellar: "technology" } })).toEqual(["technology"]);
  });

  it("stay when the user decides about one of its devices alone", () => {
    for (const choice of ["technology", "leave_out", "energy"] as const)
      expect(linesIn(hypervisor, { sources: { web: choice } }), choice).toContain(
        "server north: CPU 12 % · Memory 48 %",
      );
  });

  it("are no reason to take a router, also by hand", () => {
    expect(fieldsIn(mesh)).toEqual([]);
    expect(pagesIn(mesh, { sources: { mystery_mesh: "technology" } })).toEqual([]);
  });

  it("change nothing for what the same integration says to another field", () => {
    const meter = device("cellar", "mystery_cellar", [
      ["grid_import", 4, { device_class: "energy", unit_of_measurement: "kWh" }],
    ]);
    expect(fieldsIn([...nas([40]), ...meter])).toEqual(["energy clear"]);
  });
});

describe("what is wrong", () => {
  const health = (name: string, state: string, via: string): FixtureEntity[] =>
    diagnostic(name, VIRTUAL, [["health", state, PROBLEM, "binary_sensor"]], { via });

  it("is a fault of a guest only while it runs", () => {
    const stopped = topicHass([...hypervisor, ...health("mail", "on", "north")]);
    expect(needsIn(stopped)).toEqual([]);
    const started = withState(
      withState(stopped, "binary_sensor.mail_status", "on"),
      "sensor.mail_container_status",
      "running",
    );
    expect(needsIn(started)).toEqual(["mail health: Fault"]);
  });

  it("is a host that is offline, whatever it says about running and load", () => {
    const off = { cpu: 0, status: "offline", running: "off" };
    const home = [
      ...node("north", off),
      ...machine("web", "vm", "north"),
      ...pool("local", "north"),
      ...node("south"),
    ];
    expect(needsIn(home)).toEqual(["north: Not reachable"]);
    // Also without the sensor that says so in words.
    expect(needsIn(home.filter(({ key }) => key !== "node_status"))).toEqual([
      "north: Not reachable",
    ]);
  });

  it("is not the connection of something else, nor any while load arrives", () => {
    const withLink = (key: string, cpu: number | string): string[] =>
      needsIn([
        ...monitored("attic").map((entity) =>
          ["cpu_usage", "memory_usage"].includes(entity.key!)
            ? { ...entity, state: String(cpu) }
            : entity,
        ),
        ...device("attic", "mystery_glance", [[key, "off", CONNECTED, "binary_sensor"]]),
      ]);
    for (const key of ["vpn_connected", "ups_connected"]) {
      expect(withLink(key, 14), key).toEqual([]);
      expect(withLink(key, "unknown"), key).toEqual([]);
    }
    expect(withLink("connected", 14)).toEqual([]);
    expect(withLink("connected", "unknown")).toEqual(["attic: Not reachable"]);
  });

  it("is a full volume and a disk that fails", () => {
    expect(needsIn(station({ used: 92 }))).toEqual(["loft_volume_1: 92 % full"]);
    expect(needsIn(station({ badSectors: "on" }))).toEqual([
      "loft_drive_1 disk_exceed_bad_sector_thr: Fault",
      "loft_drive_2 disk_exceed_bad_sector_thr: Fault",
    ]);
  });

  it("is one line for a silent integration, whose servers are not repeated", () => {
    const silent = nas([40]).map((entity) => ({ ...entity, state: "unavailable" }));
    expect(needsIn(silent)).toEqual(["cellar: Not reachable"]);
    expect(linesIn(silent)).toEqual([]);
  });
});

describe("the values of a server", () => {
  const cpuOf = (...keys: string[]): string | undefined => {
    const values = keys.map((key, index): Value => [key, index, PERCENT]);
    const entities = device("box", "mystery_parts", [
      ...values,
      ["disk_usage", 9, PERCENT],
      ["network_rx", 1, RATE],
    ]);
    return open(entities).fieldItems.technology.servers[0]?.cpu?.replace("sensor.box_", "");
  };

  it.each<[string[], string | undefined]>([
    [["cpu_user_load", "cpu_total_load"], "cpu_total_load"],
    [["cpu_idle", "cpu_system", "cpu_usage"], "cpu_usage"],
    [["container_cpu_usage", "cpu_usage"], "cpu_usage"],
    // Only as a substitute, and what is idle never.
    [["cpu_idle", "cpu_user_load"], "cpu_user_load"],
    [["cpu_idle", "memory_usage"], undefined],
  ])("have of %j the load %s", (keys, cpu) => expect(cpuOf(...keys)).toBe(cpu));

  it("have the memory in use, not what is cached or swapped", () => {
    const entities = device("box", "mystery_parts", [
      ["memory_cached", 70, PERCENT],
      ["swap_memory_usage", 80, PERCENT],
      ["memory_real_usage", 35, PERCENT],
      ["disk_usage", 9, PERCENT],
      ["network_rx", 1, RATE],
    ]);
    expect(linesIn(entities)[0]).toBe("server box: Memory 35 %");
  });

  it("do not take how worn a disk is for how full it is", () => {
    const entities = device("box", "mystery_parts", [
      ["cpu_usage", 9, PERCENT],
      ["network_rx", 1, RATE],
      ["ssd_endurance_used", 97, PERCENT],
      ["disk_life_time", 95, PERCENT],
      ["volume_percentage_used", 20, PERCENT],
    ]);
    expect(linesIn(entities)).toEqual(["server box: CPU 9 %", "storage box: 20 % full"]);
    expect(needsIn(entities)).toEqual([]);
  });

  it("have one storage where the largest size is called the most", () => {
    const entities = device("box", "mystery_parts", [
      ["cpu_usage", 9, PERCENT],
      ["vm_disk", 30, GB],
      ["vm_max_disk", 40, GB],
    ]);
    expect(linesIn(entities)).toEqual(["server box: CPU 9 %", "storage box: 75 % full"]);
  });

  it("count apps and services of one device, each once", () => {
    const several = (key: string, count: number, domain: string, attributes: object) =>
      many(count, (index) =>
        device("box", "mystery_parts", [[key, "on", attributes, domain]]).map((entity) => ({
          ...entity,
          id: `${entity.id}_${index}`,
        })),
      );
    const entities = [
      ...device("box", "mystery_parts", [
        ["cpu_usage", 9, PERCENT],
        ["disk_usage", 9, PERCENT],
        ["network_rx", 1, RATE],
        ["status", "on", RUNNING, "binary_sensor"],
      ]),
      ...several("app_running", 3, "binary_sensor", RUNNING),
      ...several("app_state", 3, "sensor", GUEST_STATES),
      ...several("service_running", 2, "binary_sensor", RUNNING),
    ];
    expect(open(entities).fieldItems.technology.services).toHaveLength(5);
  });
});
