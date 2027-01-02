// @vitest-environment node
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchSource,
  installBuild,
  listBuilds,
  nightlyVersion,
  parseId,
  prune,
  pythonRequest,
  requireLastNightly,
  UnavailableError,
  unpack,
} from "../../scripts/nightwatch/builds";
import {
  answerWithNights,
  createFakeWorld,
  fixture,
  removeFakeWorld,
  write,
  type FakeWorld,
} from "./fake-commands";

const SINCE = new Date("2026-12-20T00:00:00Z");
const MORNING = new Date("2026-12-23T06:00:00Z");

// Each installation starts a dozen programs, which takes its time on a busy computer.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

let world: FakeWorld;

beforeEach(() => {
  world = createFakeWorld();
  answerWithNights(world);
  vi.stubEnv("PATH", `${join(world.root, "bin")}:${process.env.PATH}`);
  vi.stubEnv("FAKE_ROOT", world.root);
  vi.stubEnv("NIGHT_WATCH_CACHE", world.cache);
  vi.stubEnv("NIGHT_WATCH_KEEP_NIGHTLIES", "");
  vi.stubGlobal("fetch", async () => Response.json(fixture("pypi")));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  removeFakeWorld(world);
});

const ids = (entries: { id: string }[]): string[] => entries.map(({ id }) => id);
const installed = (environment: string, file: string): string =>
  readFileSync(join(environment, "lib/python3.14/site-packages/homeassistant", file), "utf8");

describe("listBuilds", () => {
  it("mixes releases, betas and nightlies by time and says why a night is missing", async () => {
    const list = await listBuilds(new Date("2026-12-21T00:00:00Z"), MORNING);
    expect(ids(list.builds)).toEqual([
      "nightly-20261221",
      "nightly-20261223",
      "2026.12.4",
      "2027.1.0b0",
    ]);
    expect(list.missing).toEqual([
      { id: "nightly-20261222", reason: expect.stringContaining('ended with "failure"') },
    ]);
    expect(requireLastNightly(list)).toBe("nightly-20261223");
  });

  it("does not fall back to an older build when last night's failed or never began", async () => {
    const failed = await listBuilds(SINCE, new Date("2026-12-22T06:00:00Z"));
    expect(() => requireLastNightly(failed)).toThrow(/nightly-20261222.*failure/);
    const absent = await listBuilds(SINCE, new Date("2026-12-24T06:00:00Z"));
    expect(() => requireLastNightly(absent)).toThrow(UnavailableError);
  });

  it("does not miss a build that is not due yet", async () => {
    const list = await listBuilds(SINCE, new Date("2026-12-24T01:00:00Z"));
    expect(requireLastNightly(list)).toBe("nightly-20261223");
  });

  it("takes the frontend of the night before when the newest was not ready", async () => {
    const pages = fixture("frontend-runs") as { workflow_runs: Record<string, string>[] }[];
    for (const run of pages[0]!.workflow_runs) {
      if (run.created_at!.startsWith("2026-12-23")) run.updated_at = "2026-12-23T02:20:00Z";
    }
    const path = "repos/home-assistant/frontend/actions/workflows/nightly.yaml/runs";
    world.answer(path, JSON.stringify(pages));
    const { builds } = await listBuilds(SINCE, MORNING);
    const night = builds.find(({ id }) => id === "nightly-20261223");
    expect(night?.frontend?.night).toBe("20261222");
  });

  it("tells an unreachable service apart", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    await expect(listBuilds(SINCE, MORNING)).rejects.toThrow(UnavailableError);
  });
});

describe("names and versions", () => {
  it("reads a core with the frontend of another night", () => {
    expect(parseId("nightly-20270101+frontend-20261230")).toEqual({
      core: { night: "20270101" },
      frontend: "20261230",
    });
    expect(parseId("nightly-20270101+frontend-20270101")).toEqual({ core: { night: "20270101" } });
    expect(parseId("nightly-20270101+frontend-20261125.5")).toEqual({
      core: { night: "20270101" },
      frontend: "20261125.5",
    });
    expect(parseId("2027.1.0b0")).toEqual({ core: { release: "2027.1.0b0" } });
  });

  it.each([
    "",
    "latest",
    "../2026.12.2",
    "nightly-20271399",
    "2026.12.2+frontend-x",
    "2026.12.2+frontend-20261125.5.1",
    "2026.12.2+frontend-20261399.0",
  ])("turns down %j", (id) => expect(() => parseId(id)).toThrow("names no build"));

  it("asks for the Python the build is made with", () => {
    expect(pythonRequest(">=3.14.2")).toBe(">=3.14.2,<3.15");
    expect(pythonRequest(">=3.14.2", "3.15.1\n")).toBe(">=3.14.2,<3.16");
  });

  it("stamps the time of the build as Home Assistant does", () => {
    expect(nightlyVersion("2027.2.0.dev0", "2027-01-01T02:14:43Z")).toBe(
      "2027.2.0.dev202701010214",
    );
    expect(() => nightlyVersion("2027.2.0", "2027-01-01T02:14:43Z")).toThrow("dev");
  });
});

describe("installBuild", () => {
  it("installs a night with the frontend of a release, which is on PyPI", async () => {
    const id = "nightly-20261223+frontend-20261125.5";
    const build = await installBuild(id);
    expect(build).toMatchObject({ id, frontend: { version: "20261125.5" } });
    expect(build.core.version).toContain("dev20261223");
  });

  it("installs a nightly with its version, frontend, translations and start packages", async () => {
    const build = await installBuild("nightly-20261223");
    expect(build).toMatchObject({
      id: "nightly-20261223",
      environment: join(world.cache, "builds/nightly-20261223/venv"),
      core: {
        version: "2027.2.0.dev202612230214",
        commit: "454105a479c32624746b2b963a4a0a572799637b",
      },
      frontend: { version: "20261223.0.dev0" },
    });
    expect(installed(build.environment, "components/http/translations/en.json")).toBe("{}");
    expect(installed(build.environment, "package_constraints.txt")).toContain("==20261223.0.dev0");
    expect(world.asked()[0]).toContain("--python >=3.14.2,<3.15");
    expect(world.asked().at(-1)).toMatch(
      / PyQRCode==1.2.1 aiohttp_cors==1.0 cronsim==2.0 infrared-protocols==10.5.0 pyotp==2.9.0$/,
    );
  });

  it("builds nothing but the core from source, and gives no token to it", async () => {
    vi.stubEnv("GH_TOKEN", "secret");
    vi.stubEnv("ANTHROPIC_API_KEY", "secret");
    await installBuild("nightly-20261223");
    await installBuild("2026.12.4");
    const installs = world.asked().filter((line) => line.startsWith("pip install"));
    const fromSource = installs.filter((line) => !line.includes("--only-binary :all:"));
    expect(fromSource).toHaveLength(1);
    expect(fromSource[0]).toMatch(/--no-deps .*\/core$/);
    expect(readFileSync(join(world.root, "uv-environment"), "utf8")).not.toContain("secret");
  });

  it("puts the frontend of one night into the core of another, or into a release", async () => {
    const mixed = await installBuild("nightly-20261223+frontend-20261221");
    expect(mixed.core.version).toBe("2027.2.0.dev202612230214");
    expect(mixed.frontend.version).toBe("20261221.0.dev0");
    const release = await installBuild("2026.12.4+frontend-20261221");
    expect(release.core.commit).toBeUndefined();
    expect(release.frontend.version).toBe("20261221.0.dev0");
  });

  it("returns an installed build without asking anyone", async () => {
    const first = await installBuild("2026.12.4");
    const asked = world.asked().length;
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    expect(await installBuild("2026.12.4")).toEqual(first);
    expect(world.asked()).toHaveLength(asked);
  });

  it("gives the same build to two that ask at once", async () => {
    const both = ["nightly-20261223", "nightly-20261223"].map((id) => installBuild(id));
    const [one, other] = await Promise.all(both);
    expect(one).toEqual(other);
    expect(readdirSync(join(world.cache, "builds"))).toEqual(["nightly-20261223"]);
  });

  it("leaves nothing behind when it fails", async () => {
    writeFileSync(join(world.root, "uv-error"), "No solution found");
    const failure = await installBuild("nightly-20261223").catch((error: unknown) => error);
    expect(failure).not.toBeInstanceOf(UnavailableError);
    expect((failure as Error).message).toContain("No solution found");
    expect(readdirSync(join(world.cache, "builds"))).toEqual([]);
  });

  it.each([
    ["Failed to fetch: `https://pypi.org/simple/aiohttp/`", true],
    ["error sending request for url (https://files.pythonhosted.org/)", true],
    ["Failed to download and build `lru-dict==1.3.0`", false],
  ])("tells a failed download from a failed installation: %s", async (complaint, isOutside) => {
    writeFileSync(join(world.root, "uv-error"), complaint);
    const failure = await installBuild("2026.12.4").catch((error: unknown) => error);
    expect(failure instanceof UnavailableError).toBe(isOutside);
  });

  it("ends as a whole when its time is up, however many programs it takes", async () => {
    const slow = '#!/bin/sh\ncase "$1" in venv) mkdir -p "$7"; sleep 1;; *) exec sleep 30;; esac\n';
    writeFileSync(join(world.root, "bin/uv"), slow);
    const start = Date.now();
    const failure = await installBuild("2026.12.4", { milliseconds: 3_000 }).catch(
      (error: unknown) => error,
    );
    expect(failure).toBeInstanceOf(UnavailableError);
    expect((failure as Error).message).toContain("stopped after too long");
    expect(Date.now() - start).toBeLessThan(20_000);
  });

  it("does not use a damaged download", async () => {
    const [{ artifacts }] = fixture("frontend-artifacts") as [{ artifacts: { id: number }[] }];
    for (const { id } of artifacts) {
      world.answer(`repos/home-assistant/frontend/actions/artifacts/${id}/zip`, "half");
    }
    await expect(installBuild("nightly-20261223")).rejects.toThrow(/damaged/);
    const kept = readdirSync(join(world.cache, "downloads"));
    expect(kept.filter((name) => name.includes("part"))).toEqual([]);
  });

  it("refuses a night without a build and a release that does not exist", async () => {
    await expect(installBuild("nightly-20261222")).rejects.toThrow(UnavailableError);
    await expect(installBuild("2026.12.9")).rejects.toThrow(UnavailableError);
  });
});

describe("fetchSource", () => {
  it("unpacks the core and runs nothing", async () => {
    const nightly = await fetchSource("nightly-20261223", join(world.root, "a"));
    expect(readFileSync(join(nightly, "const.py"), "utf8")).toContain("2027");
    world.answer(
      "repos/home-assistant/core/tarball/2026.12.4",
      readFileSync(join(world.root, "core.tar.gz")),
    );
    const release = await fetchSource("2026.12.4", join(world.root, "b"));
    expect(existsSync(join(release, "bootstrap.py"))).toBe(true);
    expect(existsSync(join(world.root, "uv.log"))).toBe(false);
  });

  it("takes no link along, which could lead to other files", async () => {
    const core = join(world.root, "core/homeassistant");
    execFileSync("ln", ["-s", "/etc/hosts", join(core, "hosts.py")]);
    execFileSync("tar", ["-czf", "core.tar.gz", "core"], { cwd: world.root });
    world.answer(
      "repos/home-assistant/core/tarball/2026.12.4",
      readFileSync(join(world.root, "core.tar.gz")),
    );
    const source = await fetchSource("2026.12.4", join(world.root, "b"));
    expect(readdirSync(source)).not.toContain("hosts.py");
    expect(existsSync(join(source, "const.py"))).toBe(true);
  });
});

describe("unpack", () => {
  it.each([
    ["zip", ["zip", "-q", "evil.zip", "../outside.txt"]],
    ["tar.gz", ["tar", "-P", "-czf", "evil.tar.gz", "../outside.txt"]],
  ])("does not write outside of its folder from a %s", async (type, [command, ...args]) => {
    const inside = join(world.root, "inside");
    mkdirSync(inside);
    write(world.root, { "outside.txt": "mine" });
    execFileSync(command!, args, { cwd: inside });
    const unpacked = unpack(join(inside, `evil.${type}`), join(inside, "result"));
    await expect(unpacked).rejects.toThrow("outside of its folder");
  });
});

describe("prune", () => {
  const DAY_MS = 24 * 60 * 60_000;
  const addBuild = (id: string, idleDays: number): string => {
    const folder = join(world.cache, "builds", id);
    write(folder, { "build.json": "{}" });
    const used = new Date(Date.now() - idleDays * DAY_MS);
    utimesSync(join(folder, "build.json"), used, used);
    return folder;
  };

  it("deletes the nightlies that were not used for longest and keeps releases", () => {
    const recent = addBuild("nightly-20261201", 2);
    const old = addBuild("nightly-20261223", 5);
    const release = addBuild("2026.1.0", 90);
    prune(world.cache, 1);
    expect([recent, old, release].map((folder) => existsSync(folder))).toEqual([true, false, true]);
  });

  it("keeps what was used today, however many there are", () => {
    const folders = [addBuild("nightly-20261201", 0), addBuild("nightly-20261202", 0.5)];
    prune(world.cache, 0);
    expect(folders.every((folder) => existsSync(folder))).toBe(true);
  });
});
