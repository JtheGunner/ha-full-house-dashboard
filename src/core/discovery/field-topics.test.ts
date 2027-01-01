import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { many } from "../../../test/homes/parts";
import {
  account,
  disk,
  guest,
  host,
  repository,
  speedTest,
  storage,
  storageServer,
  trackerProject,
} from "../../../test/homes/topic-pages";
import type { TopicsConfig } from "../config";
import { buildHome } from "../home-model";
import { discoveryOf } from "./discovery";
import type { FieldTile } from "./field-topics";

const CONFIG = { type: "custom:full-house" };

function tilesIn(entities: FixtureEntity[], topics?: TopicsConfig): FieldTile[] {
  const hass = fixtureHass({}, entities);
  const config = { ...CONFIG, topics };
  return discoveryOf(hass, config, buildHome(hass, config)).layout.fieldTiles;
}
const topicsIn = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  tilesIn(entities, topics).map(({ topic }) => topic);

const repositories = (count: number): FixtureEntity[] =>
  many(count, (index) => repository(`repo_${index}`));
const projects = (count: number): FixtureEntity[] =>
  many(count, (index) => trackerProject(`plan_${index}`));
const virtualHome = [
  ...host("main"),
  ...host("second"),
  ...guest("web", "main"),
  ...guest("mail", "main", { isRunning: false }),
  ...storage("archive", "main", 91),
  ...disk("disk_a", "main"),
];

describe("which pages a home gets", () => {
  it.each<[string, FixtureEntity[], string[]]>([
    ["nothing", [], []],
    [
      "a code host and a tracker, without a word in the settings",
      [...repository("notes"), ...trackerProject("plan")],
      ["projects"],
    ],
    ["many repositories", [...repositories(5), ...account()], ["projects"]],
    ["servers, a storage and a speed test", [...virtualHome, ...speedTest()], ["technology"]],
    ["only a storage server", storageServer(), ["technology"]],
    ["both", [...repositories(3), ...projects(2), ...virtualHome], ["projects", "technology"]],
    ["a little of both", [...repositories(2), ...speedTest()], ["projects_technology"]],
    ["one project and a speed test", [...repository("notes"), ...speedTest()], []],
    ["a speed test alone", speedTest(), []],
    ["two repositories", repositories(2), []],
    ["an account alone", account(), []],
  ])("%s", (_, entities, topics) => {
    expect(topicsIn(entities)).toEqual(topics);
  });

  it("goes by the values, not by the integration", () => {
    const renamed = [...repositories(2), ...projects(1)].map((entity) => ({
      ...entity,
      platform: entity.platform === "mystery_code" ? "forge_of_tomorrow" : "errands",
    }));
    expect(topicsIn(renamed)).toEqual(["projects"]);
  });

  it("is hidden, left out and changed by the user", () => {
    const home = [...repositories(3), ...virtualHome];
    expect(topicsIn(home, { hide: ["development"] })).toEqual(["technology"]);
    expect(topicsIn(home, { fields: { technology: "leave_out" } })).toEqual(["projects"]);
    expect(topicsIn(home, { sources: { mystery_code: "leave_out" } })).toEqual(["technology"]);
  });

  it("does not take what a hidden topic has into the shared page", () => {
    const home = [...repositories(2), ...speedTest()];
    expect(topicsIn(home, { hide: ["development"] })).toEqual([]);
  });
});

describe("the projects", () => {
  it("are the repositories and the projects, not the account with their total", () => {
    const [tile] = tilesIn([...repositories(3), ...trackerProject("plan"), ...account()]);
    const { projects: found, accounts } = tile!.development!;
    expect(found.map(({ thing }) => thing.id)).toEqual(["repo_1", "repo_2", "repo_3", "plan"]);
    expect(accounts.map(({ commits }) => commits?.id)).toEqual(["sensor.octo_commits_this_month"]);
  });

  it("say what each value is", () => {
    const [tile] = tilesIn([...repositories(3), ...trackerProject("plan")]);
    const [repo, , , plan] = tile!.development!.projects;
    expect(repo).toMatchObject({
      commits: { id: "sensor.repo_1_commits_this_month", period: "month" },
      pulls: "sensor.repo_1_open_pull_requests",
      open: "sensor.repo_1_open_issues",
      builds: ["sensor.repo_1_ci_state", "sensor.repo_1_actions_last_result"],
      active: "sensor.repo_1_days_since_last_commit",
      faults: [],
    });
    expect(plan).toMatchObject({
      open: "sensor.plan_issues_open",
      critical: "sensor.plan_issues_critical_open",
      solved: { id: "sensor.plan_issues_resolved_7d", period: "week" },
      // The count tells it already.
      faults: [],
      builds: [],
    });
  });

  it("leaves out what the user left out", () => {
    const entities = [...repositories(3), ...trackerProject("plan")];
    const leave_out = ["sensor.repo_1_ci_state"];
    const [tile] = tilesIn(entities, { leave_out, sources: { repo_2: "leave_out" } });
    const found = tile!.development!.projects;
    expect(found.map(({ thing }) => thing.id)).toEqual(["repo_1", "repo_3", "plan"]);
    expect(found[0]!.builds).toEqual(["sensor.repo_1_actions_last_result"]);
  });
});

describe("the technology", () => {
  it("tells servers, what runs on them and their storage apart", () => {
    const [tile] = tilesIn([...virtualHome, ...speedTest({ hasKeys: true })]);
    const { servers, services, storages, lines } = tile!.technology!;
    expect(servers.map(({ thing }) => thing.id)).toEqual(["main", "second"]);
    expect(servers[0]).toMatchObject({
      cpu: "sensor.main_cpu_used",
      memory: "sensor.main_memory_used_perc",
    });
    expect(services).toEqual(["binary_sensor.web_status", "binary_sensor.mail_status"]);
    // The disks inside are on the lines of the storages; only one that is full is told.
    expect(storages.filter(({ isListed }) => isListed).map(({ id }) => id)).toEqual([
      "sensor.archive_disk_used_perc",
    ]);
    expect(storages).not.toContainEqual(
      expect.objectContaining({ id: "sensor.disk_a_disk_wearout" }),
    );
    expect(lines).toEqual([
      expect.objectContaining({
        down: "sensor.speed_download",
        up: "sensor.speed_upload",
        latency: "sensor.speed_ping",
        others: [],
      }),
    ]);
  });

  it("does not guess which value of a speed test is which", () => {
    const [tile] = tilesIn([...virtualHome, ...speedTest()]);
    expect(tile!.technology!.lines[0]).toMatchObject({
      down: undefined,
      up: undefined,
      latency: "sensor.speed_ping",
      others: ["sensor.speed_download", "sensor.speed_upload"],
    });
  });

  it("has the pools of a storage server, never its datasets", () => {
    const [tile] = tilesIn(storageServer());
    const { servers, services, storages, faults } = tile!.technology!;
    expect(servers.map(({ thing }) => thing.id)).toEqual(["vault"]);
    expect(storages.map(({ free }) => free)).toEqual([
      "sensor.vault_tank_free",
      "sensor.vault_backup_free",
    ]);
    expect(services).toHaveLength(4);
    expect(faults).toEqual([
      { id: "binary_sensor.vault_tank_healthy", fault: "off" },
      { id: "binary_sensor.vault_backup_healthy", fault: "off" },
      { id: "binary_sensor.vault_system_alerts_critical", fault: "on" },
    ]);
  });

  it("lists what the user put there without a word for it", () => {
    const odd: FixtureEntity = {
      id: "sensor.printer_pages",
      device: "printer",
      platform: "mystery_copy",
      key: "pages",
      state: "12",
    };
    const [tile] = tilesIn([...virtualHome, odd], { sources: { printer: "technology" } });
    expect(tile!.technology!.others).toEqual(["sensor.printer_pages"]);
  });
});
