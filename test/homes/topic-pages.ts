/** Invented integrations about software and machines, with the keys that real ones have. */
import type { FixtureEntity } from "../fixture";
import { many } from "./parts";

type State = string | number;

const DAY = 86_400_000;
/** So many days before now, as Home Assistant writes a time. */
export const daysAgo = (days: number): string => new Date(Date.now() - days * DAY).toISOString();

const entity = (
  device: string,
  platform: string,
  domain: string,
  key: string,
  state: State,
  attributes: Record<string, unknown> = {},
  rest: Partial<FixtureEntity> = {},
): FixtureEntity => ({
  id: `${domain}.${device}_${key}`,
  state: String(state),
  device,
  deviceName: device,
  platform,
  key,
  attributes: { friendly_name: `${device} ${key}`, ...attributes },
  ...rest,
});

export const RATE = { device_class: "data_rate", unit_of_measurement: "MB/s" };
/** Key, state, attributes, and the kind where it is no sensor. */
export type Value = [key: string, state: State, attributes?: object, domain?: string];

/** Any device of an integration that no other builder here describes. */
export const device = (
  name: string,
  platform: string,
  values: Value[],
  rest: Partial<FixtureEntity> = {},
): FixtureEntity[] =>
  values.map(([key, state, attributes, domain = "sensor"]) =>
    entity(name, platform, domain, key, state, { ...attributes }, rest),
  );

export interface RepositoryValues {
  commits?: State;
  pulls?: State;
  issues?: State;
  ci?: State;
  run?: State;
  days?: State;
  changed?: string;
}

const CODE = "mystery_code";

/** A repository, as an integration of a code host makes a service of it. */
export function repository(name: string, values: RepositoryValues = {}): FixtureEntity[] {
  const { commits = 0, pulls = 0, issues = 0, ci = "success", run = "success" } = values;
  const { days = 20, changed } = values;
  const own = (key: string, state: State, attributes = {}, rest = {}): FixtureEntity =>
    entity(name, CODE, "sensor", key, state, attributes, { service: true, ...rest });
  return [
    own("commits_this_month", commits),
    own("open_pull_requests", pulls),
    own("open_issues", issues),
    own(
      "ci_state",
      ci,
      { device_class: "enum", options: ["success", "failure", "pending"] },
      { changed },
    ),
    own("actions_last_result", run, {}, { changed }),
    own("actions_failure_rate_7d", 12, { unit_of_measurement: "%" }),
    own("days_since_last_commit", days, { device_class: "duration", unit_of_measurement: "d" }),
    own("stars", 7),
    own("closed_issues", 90),
    own("merged_pull_requests_this_month", 4),
  ];
}

/** The account of the code host: its totals hold those of the repositories. */
export const account = (commits: State = 900): FixtureEntity[] =>
  (
    [
      ["commits_this_month", commits],
      ["pull_requests_this_month", 30],
      ["contributions_this_month", 950],
      ["followers", 12],
    ] as const
  ).map(([key, state]) =>
    entity("octo", CODE, "sensor", key, state, {}, { service: true, deviceName: "Octo account" }),
  );

const TRACKER = "mystery_tracker";

/** A project of an issue tracker. */
export function trackerProject(
  name: string,
  { open = 0, critical = 0, solved = 0 }: { open?: State; critical?: State; solved?: State } = {},
): FixtureEntity[] {
  const own = (key: string, state: State): FixtureEntity =>
    entity(name, TRACKER, "sensor", key, state, {}, { service: true });
  return [
    own("issues_open", open),
    own("issues_critical_open", critical),
    own("issues_resolved_7d", solved),
    own("issues_created_7d", 1),
    own("issues_total", 200),
    entity(
      name,
      TRACKER,
      "binary_sensor",
      "has_critical_open",
      critical === "unavailable" ? critical : Number(critical) > 0 ? "on" : "off",
      { device_class: "problem" },
      { service: true },
    ),
    entity(name, TRACKER, "todo", "open_issues", open, {}, { service: true }),
  ];
}

export const PERCENT = { unit_of_measurement: "%" };
export const sizeOf = (unit: string): Record<string, unknown> => ({
  device_class: "data_size",
  unit_of_measurement: unit,
});
const VIRTUAL = "mystery_virtual";

export interface LoadValues {
  cpu?: State;
  memory?: State;
  disk?: State;
}

/** A server that runs virtual machines. */
export const host = (
  name: string,
  { cpu = 18, memory = 62, disk = 40 }: LoadValues = {},
): FixtureEntity[] => [
  entity(name, VIRTUAL, "sensor", "cpu_used", cpu, PERCENT),
  entity(name, VIRTUAL, "sensor", "memory_used_perc", memory, PERCENT),
  entity(name, VIRTUAL, "sensor", "disk_used_perc", disk, PERCENT),
  entity(name, VIRTUAL, "sensor", "disk_total", 500, sizeOf("GB")),
  entity(name, VIRTUAL, "sensor", "node_status", "online"),
  entity(name, VIRTUAL, "button", "reboot", "unknown"),
];

/** A virtual machine on `via`. */
export const guest = (
  name: string,
  via: string,
  { isRunning = true, disk = 20 }: { isRunning?: boolean; disk?: State } = {},
): FixtureEntity[] => {
  const rest = { via };
  return [
    entity(name, VIRTUAL, "sensor", "cpu_used", isRunning ? 3 : 0, PERCENT, rest),
    entity(name, VIRTUAL, "sensor", "memory_used_perc", isRunning ? 50 : 0, PERCENT, rest),
    entity(name, VIRTUAL, "sensor", "disk_used_perc", disk, PERCENT, rest),
    entity(
      name,
      VIRTUAL,
      "binary_sensor",
      "status",
      isRunning ? "on" : "off",
      { device_class: "running" },
      rest,
    ),
    entity(
      name,
      VIRTUAL,
      "binary_sensor",
      "health",
      // A guest that is stopped is not healthy, which is nothing to look after.
      isRunning ? "off" : "on",
      { device_class: "problem" },
      { ...rest, category: "diagnostic" },
    ),
    entity(name, VIRTUAL, "button", "stop", "unknown", {}, rest),
  ];
};

/** A storage of a server, and a disk in it. */
export const storage = (
  name: string,
  via: string,
  used: State,
  free: State = "3.7",
): FixtureEntity[] => [
  entity(name, VIRTUAL, "sensor", "disk_used_perc", used, PERCENT, { via }),
  entity(name, VIRTUAL, "sensor", "disk_total", 8, sizeOf("TB"), { via }),
  entity(name, VIRTUAL, "sensor", "disk_free", free, sizeOf("TB"), { via }),
];
export const disk = (name: string, via: string): FixtureEntity[] => [
  entity(name, VIRTUAL, "sensor", "disk_wearout", 97, PERCENT, { via }),
];

const NAS = "mystery_nas";

/** A storage server: one device with everything, and its services beside it. */
export function storageServer({
  healthy = "on",
  critical = "off",
  free = ["1.2", "0.8"],
  datasets = 182,
}: { healthy?: State; critical?: State; free?: State[]; datasets?: number } = {}): FixtureEntity[] {
  const diagnostic = { category: "diagnostic" } as const;
  const own = (
    domain: string,
    key: string,
    state: State,
    attributes: object,
    rest: Partial<FixtureEntity> = {},
  ): FixtureEntity => entity("vault", NAS, domain, key, state, { ...attributes }, rest);
  const pools = ["tank", "backup"];
  return [
    own("sensor", "cpu", 9, PERCENT, diagnostic),
    own("sensor", "memory", 71, PERCENT, diagnostic),
    ...free.map((state, index) => ({
      ...own("sensor", "pool_free", state, {
        ...sizeOf("TB"),
        friendly_name: `vault ${pools[index]} free`,
      }),
      id: `sensor.vault_${pools[index]}_free`,
      name: `${pools[index]} free`,
    })),
    ...pools.map((pool) => ({
      ...own(
        "binary_sensor",
        "pool_healthy",
        healthy,
        { friendly_name: `vault ${pool} healthy` },
        diagnostic,
      ),
      id: `binary_sensor.vault_${pool}_healthy`,
    })),
    own("binary_sensor", "system_alerts_critical", critical, { device_class: "problem" }),
    ...many(datasets, (index) => ({
      ...own("sensor", "dataset", index, sizeOf("GB")),
      id: `sensor.vault_dataset_${index}`,
    })),
    ...many(4, (index) =>
      entity(
        `app_${index}`,
        NAS,
        "binary_sensor",
        "app_running",
        index === 4 ? "off" : "on",
        { device_class: "running" },
        { service: true },
      ),
    ),
  ];
}

/** A speed test; `hasKeys` where its integration says which value is which. */
export const speedTest = ({
  hasKeys = false,
  down = "912.4",
  up = "486",
}: { hasKeys?: boolean; down?: State; up?: State } = {}): FixtureEntity[] =>
  (
    [
      ["download", down, "Mbit/s", "data_rate"],
      ["upload", up, "Mbit/s", "data_rate"],
      ["ping", 6, "ms", "duration"],
    ] as const
  ).map(([key, state, unit, deviceClass]) => ({
    ...entity(
      "speed",
      "speedtestdotnet",
      "sensor",
      key,
      state,
      { device_class: deviceClass, unit_of_measurement: unit },
      { service: true, deviceName: "Speed test", name: key },
    ),
    ...(!hasKeys && { key: undefined }),
  }));
