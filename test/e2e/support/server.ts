import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import {
  closeSync,
  cpSync,
  mkdirSync,
  openSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import { basename, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const REPOSITORY = fileURLToPath(new URL("../../../", import.meta.url));
const BUILT_FILE = "ha-full-house-dashboard.js";
const PYTHON = "3.14";
const HOST = "127.0.0.1";
const START_TIMEOUT_MS = 180_000;
const STOP_TIMEOUT_MS = 20_000;

/**
 * Finishing the first setup starts integrations that ask services on the internet. Without their
 * packages they do not start, and the tests see nothing but the invented home.
 */
const ONLINE_PACKAGES = "gTTS,PyMetno,radios";

/** What Home Assistant shows instead of our dashboard; the night watch also looks at other cards. */
export interface Shown {
  /** JavaScript file that is loaded as a resource. */
  bundle?: string;
  /** YAML that is added to `configuration.yaml`. */
  configuration?: string;
}

export interface Server {
  url: string;
  stop: () => Promise<void>;
}

function uv(args: string[], input = ""): string {
  try {
    const stdio: ["pipe", "pipe", "inherit"] = ["pipe", "pipe", "inherit"];
    return execFileSync("uv", args, { encoding: "utf8", input, stdio }).trim();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    throw new Error("The browser tests need uv: https://docs.astral.sh/uv/", { cause: error });
  }
}

/**
 * The newest version on PyPI, pre-releases included. It is looked up for a Python version that does
 * not exist yet: once Home Assistant needs a newer one than `PYTHON`, the installation fails instead
 * of quietly testing an old release.
 */
function newestVersion(): string {
  const what = ["--no-deps", "--prerelease=allow", "--python-version=3.99"];
  const how = ["--refresh-package=homeassistant", "--no-header", "--no-annotate", "--quiet"];
  const found = uv(["pip", "compile", "-", ...what, ...how], "homeassistant");
  return found.replace("homeassistant==", "");
}

/** An environment in which Home Assistant is installed already, such as one with a build of last night. */
function readyEnvironment(): string | undefined {
  const { HOME_ASSISTANT_ENVIRONMENT: folder } = process.env;
  return folder && resolve(folder);
}

/**
 * The version to test: the one that is installed already, `beta`, a certain one, or the one all pull
 * requests are tested with.
 */
export function resolveVersion(requested: string | undefined): string {
  const ready = readyEnvironment();
  if (ready)
    return execFileSync(join(ready, "bin/hass"), ["--version"], { encoding: "utf8" }).trim();
  if (requested === "beta") return newestVersion();
  const pinned = join(REPOSITORY, "test/e2e/home-assistant-version.txt");
  return requested || readFileSync(pinned, "utf8").trim();
}

/**
 * Installs Home Assistant, unless there is an environment that is ready; it fetches the frontend its
 * version needs by itself when it starts.
 */
export function install(version: string, root: string, ready = readyEnvironment()): void {
  const environment = join(root, "venv");
  if (ready) return symlinkSync(ready, environment);
  uv(["venv", "--quiet", "--python", PYTHON, environment]);
  uv(["pip", "install", "--quiet", "--python", environment, `homeassistant==${version}`]);
}

/**
 * Address and port, where Home Assistant keeps them itself: from 2027.2 on it does not read them from
 * YAML. In this oldest format every version fills in the rest and brings it up to date, and there is
 * nothing to confirm.
 */
function writeHttpSettings(config: string, port: number): void {
  const data = { server_host: [HOST], server_port: port };
  const stored = { version: 1, minor_version: 1, key: "http", data };
  mkdirSync(join(config, ".storage"), { recursive: true });
  writeFileSync(join(config, ".storage/http"), JSON.stringify(stored), { mode: 0o600 });
}

function prepareConfig(root: string, port: number, shown: Shown): string {
  const { bundle = join(REPOSITORY, "dist", BUILT_FILE), configuration = "" } = shown;
  const file = basename(bundle);
  const config = join(root, "config");
  mkdirSync(join(config, "www"), { recursive: true });
  const yaml = readFileSync(join(REPOSITORY, "test/e2e/configuration.yaml"), "utf8");
  const adapted = `${yaml.replace(BUILT_FILE, file)}${configuration}\n`;
  writeFileSync(join(config, "configuration.yaml"), adapted);
  cpSync(join(REPOSITORY, "dev/custom_components"), join(config, "custom_components"), {
    recursive: true,
  });
  cpSync(bundle, join(config, "www", file));
  writeHttpSettings(config, port);
  return config;
}

const freePort = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const probe = createServer();
    probe.on("error", reject);
    probe.listen(0, HOST, () => {
      const { port } = probe.address() as AddressInfo;
      probe.close(() => resolve(port));
    });
  });

const hasEnded = (child: ChildProcess): boolean =>
  child.exitCode !== null || child.signalCode !== null;

async function stop(child: ChildProcess): Promise<void> {
  if (hasEnded(child)) return;
  const ended = new Promise((resolve) => child.once("exit", resolve));
  const timer = setTimeout(() => child.kill("SIGKILL"), STOP_TIMEOUT_MS);
  child.kill("SIGTERM");
  await ended;
  clearTimeout(timer);
}

async function waitUntilReachable(url: string, child: ChildProcess): Promise<void> {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (hasEnded(child)) throw new Error("Home Assistant ended while it was starting");
    const response = await fetch(`${url}/api/onboarding`).catch(() => undefined);
    if (response?.ok) return;
    await sleep(250);
  }
  throw new Error(`Home Assistant did not answer at ${url} in time`);
}

/** Starts Home Assistant, reachable from this computer only, and resolves once it answers. */
export async function start(root: string, logFile: string, shown: Shown = {}): Promise<Server> {
  const port = await freePort();
  const config = prepareConfig(root, port, shown);
  const url = `http://${HOST}:${port}`;
  const log = openSync(logFile, "w");
  const child = spawn(
    join(root, "venv/bin/hass"),
    ["--config", config, "--log-no-color", "--skip-pip-packages", ONLINE_PACKAGES],
    { stdio: ["ignore", log, log] },
  );
  closeSync(log);
  // Whatever ends the tests, no Home Assistant stays behind.
  const kill = (): boolean => child.kill("SIGKILL");
  process.once("exit", kill);
  child.once("exit", () => process.off("exit", kill));
  await new Promise((resolve, reject) => child.once("spawn", resolve).once("error", reject));
  try {
    await waitUntilReachable(url, child);
  } catch (error) {
    await stop(child);
    throw new Error(`Home Assistant did not start, see ${logFile}`, { cause: error });
  }
  return { url, stop: () => stop(child) };
}
