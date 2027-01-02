import { execFile } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  lstatSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { plainEnvironment } from "./command.ts";
import { endsWithin, timeLeft } from "./deadline.ts";
import {
  dayOf,
  findNight,
  findNights,
  frontendOf,
  lastNight,
  nightOf,
  type MissingNight,
  type NightlyFrontend,
} from "./nights.ts";
import { downloadArtifact, downloadCore, fetchNightlyRuns, fetchReleases } from "./sources.ts";
import type { Build } from "./types.ts";
import { UnavailableError } from "./unavailable.ts";

export { UnavailableError };

const REPOSITORY = fileURLToPath(new URL("../../", import.meta.url));
const DAY_MS = 24 * 60 * 60_000;
/** GitHub deletes the files of a run after this time. */
const KEPT_BY_GITHUB_DAYS = 90;
/** So far back the newest frontend is looked for when those of the last nights failed. */
const FRONTEND_SEARCH_DAYS = 7;
const DEFAULT_KEPT_NIGHTLIES = 10;
/** For everything that one build needs, downloads included. Five were measured on a very busy Mac. */
export const INSTALL_MINUTES = 10;
const INSTALL_MS = INSTALL_MINUTES * 60_000;
const BUILD_FILE = "build.json";
const TEMPORARY = ".new-";

/** A build that can be installed. */
export interface AvailableBuild {
  /** For `installBuild`. */
  id: string;
  kind: "release" | "beta" | "nightly";
  published: string;
  /** Commit of the core, for a nightly. */
  commit?: string;
  /** Frontend of a nightly: of an earlier night when the one of its own failed. */
  frontend?: { night: string; commit: string };
}

export interface BuildList {
  /** The oldest first. */
  builds: AvailableBuild[];
  /** The id the newest nightly should have; it is among `builds` or among `missing`. */
  lastNightly: string;
  /** Nights without a build that can be used, and why. */
  missing: { id: string; reason: string }[];
}

interface Parts {
  core: { release: string } | { night: string };
  /** Night of the frontend, when it is not the one that belongs to the core, or a release as `20261125.5`. */
  frontend?: string;
}

const isReleased = (frontend: string): boolean => frontend.includes(".");

const nightlyId = (night: string): string => `nightly-${night}`;

const cacheFolder = (): string =>
  process.env.NIGHT_WATCH_CACHE || join(homedir(), ".cache/full-house-night-watch");

function keptNightlies(): number {
  const { NIGHT_WATCH_KEEP_NIGHTLIES: kept } = process.env;
  if (!kept) return DEFAULT_KEPT_NIGHTLIES;
  if (!/^\d+$/.test(kept)) throw new Error(`NIGHT_WATCH_KEEP_NIGHTLIES is no number: ${kept}`);
  return Number(kept);
}

/** Releases, betas and every nightly there still is, published since `since`. */
export async function listBuilds(since: Date, now = new Date()): Promise<BuildList> {
  const oldest = new Date(now.getTime() - KEPT_BY_GITHUB_DAYS * DAY_MS);
  const firstNight = nightOf(since > oldest ? since : oldest);
  const [releases, runs] = await Promise.all([
    fetchReleases(),
    fetchNightlyRuns(dayOf(firstNight, -FRONTEND_SEARCH_DAYS)),
  ]);
  const { nights, missing } = findNights(runs, firstNight, now);
  const builds: AvailableBuild[] = [
    ...releases
      .filter(({ published }) => new Date(published) >= since)
      .map(({ version, published }): AvailableBuild => {
        return { id: version, kind: version.includes("b") ? "beta" : "release", published };
      }),
    ...nights.map(({ night, started, commit, frontend }): AvailableBuild => {
      const { night: madeIn, commit: frontendCommit } = frontend;
      return {
        id: nightlyId(night),
        kind: "nightly",
        published: started,
        commit,
        frontend: { night: madeIn, commit: frontendCommit },
      };
    }),
  ];
  return {
    builds: builds.sort((a, b) => Date.parse(a.published) - Date.parse(b.published)),
    lastNightly: nightlyId(lastNight(runs, now)),
    missing: missing.map(({ night, reason }) => ({ id: nightlyId(night), reason })),
  };
}

/** The id of last night's build. Throws instead of falling back to an older one. */
export function requireLastNightly({ builds, lastNightly, missing }: BuildList): string {
  if (builds.some(({ id }) => id === lastNightly)) return lastNightly;
  const reason = missing.find(({ id }) => id === lastNightly)?.reason ?? "it is not in the list";
  throw new UnavailableError(`There is no build of last night (${lastNightly}): ${reason}`);
}

/**
 * `2026.12.2`, `2027.1.0b0`, `nightly-20270101`, each also with the frontend of a night as in
 * `+frontend-20261230`, or with a released one as in `+frontend-20261125.5`.
 */
export function parseId(id: string): Parts {
  const [, release, night, frontend] =
    /^(?:(\d{4}\.\d{1,2}\.\d+(?:b\d+)?)|nightly-(\d{8}))(?:\+frontend-(\d{8}(?:\.\d+)?))?$/.exec(
      id,
    ) ?? [];
  const isNight = (text?: string): boolean =>
    !text || !Number.isNaN(Date.parse(text.replace(/^(\d{4})(\d\d)(\d\d)(\.\d+)?$/, "$1-$2-$3")));
  if (!(release || night) || !isNight(night) || !isNight(frontend)) {
    throw new Error(`"${id}" names no build, such as 2026.12.2 or nightly-20270101`);
  }
  const core = release ? { release } : { night: night! };
  return frontend && frontend !== night ? { core, frontend } : { core };
}

function idOf({ core, frontend }: Parts): string {
  const id = "release" in core ? core.release : nightlyId(core.night);
  return frontend ? `${id}+frontend-${frontend}` : id;
}

/**
 * The Python to ask uv for: new enough, and of the minor version Home Assistant is made with, as
 * packages may not be ready for a newer one.
 */
export function pythonRequest(requiresPython: string, preferred = requiresPython): string {
  const minor = /3\.(\d+)/.exec(preferred)?.[1];
  if (!minor) throw new Error(`Home Assistant asks for an unknown Python: ${preferred}`);
  return `${requiresPython},<3.${Number(minor) + 1}`;
}

/** The version `script/version_bump.py nightly` of Home Assistant gives a build of this time. */
export function nightlyVersion(version: string, started: string): string {
  if (!/\.dev\d+$/.test(version)) throw new Error(`${version} is no version of the branch dev`);
  const minute = new Date(started).toISOString().replace(/\D/g, "").slice(0, 12);
  return version.replace(/\d+$/, minute);
}

/** What tells a failed download from a package that does not exist or cannot be built. */
const DOWNLOAD_FAILED =
  /failed to fetch|failed to download(?! and build)|error sending request|dns error|connection (?:reset|refused|closed)|timed? ?out|request failed after|HTTP status (?:client|server) error/i;

async function run(command: string, args: string[]): Promise<string> {
  try {
    const options = {
      maxBuffer: 64 * 1024 * 1024,
      timeout: timeLeft(INSTALL_MS),
      // Packages can run code while they are installed: no token for them.
      env: plainEnvironment(),
    };
    return (await promisify(execFile)(command, args, options)).stdout.trim();
  } catch (error) {
    const {
      code,
      killed,
      stderr = "",
    } = error as Error & {
      code?: string | number;
      killed?: boolean;
      stderr?: string;
    };
    if (code === "ENOENT") throw new Error(`The night watch needs ${command}`, { cause: error });
    const message = `${command} ${args.slice(0, 2).join(" ")} failed: ${stderr.trim().slice(-2000)}`;
    if (killed) throw new UnavailableError(`${message} (stopped after too long)`, { cause: error });
    if (command === "uv" && DOWNLOAD_FAILED.test(stderr)) {
      throw new UnavailableError(message, { cause: error });
    }
    throw new Error(message, { cause: error });
  }
}

/** What Home Assistant needs and nobody publishes ready to use. Nothing else runs while it is installed. */
const BUILT_FROM_SOURCE = [
  ...["pyric", "pyqrcode", "pyturbojpeg", "cached-ipaddress", "pymicro-vad", "pyspeex-noise"],
];
const READY_MADE = [
  ...["--only-binary", ":all:"],
  ...BUILT_FROM_SOURCE.flatMap((name) => ["--no-binary", name]),
];

/** Unpacks an archive, unless one of its files would end up outside of the folder. */
export async function unpack(
  archive: string,
  folder: string,
  options: string[] = [],
): Promise<void> {
  const isZip = archive.endsWith(".zip");
  const names = await (isZip ? run("unzip", ["-Z1", archive]) : run("tar", ["-tzf", archive]));
  const outside = names
    .split("\n")
    .find((name) => /^([/\\]|[a-z]:)/i.test(name) || name.split(/[/\\]/).includes(".."));
  if (outside) throw new Error(`${archive} wants to write outside of its folder: ${outside}`);
  mkdirSync(folder, { recursive: true });
  if (isZip) await run("unzip", ["-q", archive, "-d", folder]);
  else await run("tar", ["-xzf", archive, "-C", folder, ...options]);
}

/** uv links installed files to its cache: a changed file has to be a new one. */
function replaceText(file: string, change: (text: string) => string): void {
  const before = readFileSync(file, "utf8");
  const after = change(before);
  if (after === before) return;
  writeFileSync(`${file}.new`, after);
  renameSync(`${file}.new`, file);
}

function read(file: string, pattern: RegExp): string {
  const found = pattern.exec(readFileSync(file, "utf8"))?.[1];
  if (!found) throw new Error(`Home Assistant changed: ${pattern} is not in ${file}`);
  return found;
}

/** Folder of the Python package `homeassistant` in an environment. */
function packageOf(environment: string): string {
  const library = join(environment, "lib");
  const python = readdirSync(library).find((name) => name.startsWith("python3."));
  return join(library, python ?? "python3", "site-packages/homeassistant");
}

function coreVersion(folder: string): string {
  const constants = join(folder, "const.py");
  const part = (name: string): string =>
    read(constants, new RegExp(`^${name}_VERSION(?:: Final)? = "?([\\w.]+)"?$`, "m"));
  return `${part("MAJOR")}.${part("MINOR")}.${part("PATCH")}`;
}

const frontendManifest = (folder: string): string =>
  join(folder, "components/frontend/manifest.json");

const frontendVersion = (folder: string): string =>
  read(frontendManifest(folder), /"home-assistant-frontend==([^"]+)"/);

/** Lets the core ask for another frontend, as the build of Home Assistant does each night. */
function setFrontendVersion(folder: string, version: string): void {
  const change = (text: string): string =>
    text.replace(/(home-assistant-frontend==)[^"\s]+/, `$1${version}`);
  replaceText(frontendManifest(folder), change);
  replaceText(join(folder, "package_constraints.txt"), change);
}

function setCoreVersion(source: string, version: string): void {
  const [major, minor, ...patch] = version.split(".");
  replaceText(join(source, "homeassistant/const.py"), (text) =>
    text
      .replace(/^(MAJOR_VERSION: Final = ).*$/m, `$1${major}`)
      .replace(/^(MINOR_VERSION: Final = ).*$/m, `$1${minor}`)
      .replace(/^(PATCH_VERSION: Final = ).*$/m, `$1"${patch.join(".")}"`),
  );
  replaceText(join(source, "pyproject.toml"), (text) =>
    text.replace(/^(version\s*=\s*).*$/m, `$1"${version}"`),
  );
  const stamped = coreVersion(join(source, "homeassistant"));
  if (stamped !== version) throw new Error(`Could not set the version of the core to ${version}`);
}

/**
 * What starts is named in the configuration, in `bootstrap.py` and, for what every kind of entity
 * brings along, in the list of entity platforms.
 */
function startedIntegrations(folder: string): string[] {
  const configuration = readFileSync(join(REPOSITORY, "test/e2e/configuration.yaml"), "utf8");
  const code = ["bootstrap.py", "generated/entity_platforms.py"]
    .map((name) => join(folder, name))
    .filter((file) => existsSync(file))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  return [
    ...[...configuration.matchAll(/^(\w+):/gm)].map(([, domain]) => domain!),
    ...[...code.matchAll(/"([a-z_]+)"/g)].map(([, domain]) => domain!),
    "zeroconf",
  ];
}

/** The second factor of the login is set up with every user and names its packages in its code. */
function loginPackages(folder: string): string[] {
  const file = join(folder, "auth/mfa_modules/totp.py");
  if (!existsSync(file)) return [];
  const named = /^REQUIREMENTS = \[([^\]]*)\]/m.exec(readFileSync(file, "utf8"))?.[1] ?? "";
  return [...named.matchAll(/"([^"]+)"/g)].map(([, name]) => name!);
}

/**
 * Packages Home Assistant would otherwise fetch while it starts, where a failed download looks like
 * a break. One that is overlooked here is still fetched then.
 */
export function startPackages(folder: string, domains = startedIntegrations(folder)): string[] {
  const packages = new Set(loginPackages(folder));
  const seen = new Set<string>();
  const open = [...domains];
  for (let domain = open.pop(); domain; domain = open.pop()) {
    const file = join(folder, "components", domain, "manifest.json");
    if (seen.has(domain) || !existsSync(file)) continue;
    seen.add(domain);
    const manifest = JSON.parse(readFileSync(file, "utf8")) as Record<string, string[] | undefined>;
    for (const name of manifest.requirements ?? []) {
      if (!name.startsWith("home-assistant-frontend==")) packages.add(name);
    }
    open.push(...(manifest.dependencies ?? []), ...(manifest.after_dependencies ?? []));
  }
  return [...packages].sort();
}

async function installStartPackages(environment: string): Promise<void> {
  const folder = packageOf(environment);
  const constraints = ["--constraint", join(folder, "package_constraints.txt")];
  const install = (packages: string[]): Promise<string> =>
    run("uv", [
      ...["pip", "install", "--quiet", ...READY_MADE, "--python", environment],
      ...[...constraints, ...packages],
    ]);
  const packages = startPackages(folder);
  try {
    await install(packages);
  } catch (error) {
    if (error instanceof UnavailableError) throw error;
    // One of them does not install on this computer. Home Assistant starts without it.
    for (const name of packages) {
      await install([name]).catch((reason: unknown) => {
        if (reason instanceof UnavailableError) throw reason;
        console.warn(`Without ${name}: ${(reason as Error).message}`);
      });
    }
  }
}

/** A working folder for one installation, with the folder the downloads are kept in. */
interface Workshop {
  folder: string;
  environment: string;
  downloads: string;
}

const createEnvironment = ({ environment }: Workshop, python: string): Promise<string> =>
  // It is moved when it is complete, and its programs have to find their Python afterwards.
  run("uv", ["venv", "--quiet", "--relocatable", "--python", python, environment]);

async function unpackFrontend(workshop: Workshop, frontend: NightlyFrontend): Promise<string> {
  const archive = await downloadArtifact(frontend.wheels, workshop.downloads);
  const folder = join(workshop.folder, "frontend");
  await unpack(archive, folder);
  const wheel = readdirSync(folder).find((name) =>
    /^home_assistant_frontend-.+-py3-none-any\.whl$/.test(name),
  );
  if (!wheel) throw new Error(`The frontend of ${frontend.night} has no wheel`);
  return join(folder, wheel);
}

/** Installs a file of a single night without leaving it in the cache of uv for ever. */
async function installOnce(
  { environment }: Workshop,
  file: string,
  { isSource = false } = {},
): Promise<void> {
  const how = ["--quiet", "--no-cache", "--no-deps", "--python", environment];
  await run("uv", ["pip", "install", ...how, ...(isSource ? [] : READY_MADE), file]);
}

async function installFrontend(workshop: Workshop, frontend: NightlyFrontend): Promise<void> {
  const wheel = await unpackFrontend(workshop, frontend);
  await installOnce(workshop, wheel);
  const version = /home_assistant_frontend-(.+)-py3-none-any\.whl$/.exec(wheel)![1]!;
  setFrontendVersion(packageOf(workshop.environment), version);
}

/** The one that the core asks for, or another release. */
async function installReleasedFrontend({ environment }: Workshop, version?: string): Promise<void> {
  if (version) setFrontendVersion(packageOf(environment), version);
  const wanted = `home-assistant-frontend==${frontendVersion(packageOf(environment))}`;
  await run("uv", ["pip", "install", "--quiet", ...READY_MADE, "--python", environment, wanted]);
}

async function installRelease(workshop: Workshop, version: string): Promise<void> {
  const release = (await fetchReleases()).find((candidate) => candidate.version === version);
  if (!release) throw new UnavailableError(`PyPI has no Home Assistant ${version}`);
  const { environment } = workshop;
  await createEnvironment(workshop, pythonRequest(release.requiresPython));
  const wanted = `homeassistant==${version}`;
  await run("uv", ["pip", "install", "--quiet", ...READY_MADE, "--python", environment, wanted]);
}

async function installNightlyCore(
  workshop: Workshop,
  night: { commit: string; started: string; translations: NightlyFrontend["wheels"] },
): Promise<void> {
  const { environment, folder, downloads } = workshop;
  const source = join(folder, "core");
  const core = await downloadCore(night.commit, downloads);
  await unpack(core, source, ["--strip-components=1", "--exclude=*/tests/*"]);
  const translations = await downloadArtifact(night.translations, downloads);
  await unpack(translations, join(folder, "translations"));
  await unpack(join(folder, "translations/translations.tar.gz"), source);

  const version = coreVersion(join(source, "homeassistant"));
  setCoreVersion(source, nightlyVersion(version, night.started));

  const project = join(source, "pyproject.toml");
  const preferred = join(source, ".python-version");
  const python = pythonRequest(
    read(project, /^requires-python\s*=\s*"([^"]+)"/m),
    existsSync(preferred) ? readFileSync(preferred, "utf8") : undefined,
  );
  await createEnvironment(workshop, python);
  await run("uv", [
    ...["pip", "install", "--quiet", ...READY_MADE, "--python", environment, "-r", project],
  ]);
  await installOnce(workshop, source, { isSource: true });
}

function requireNight<T extends object>(found: T | MissingNight): T {
  if (!("reason" in found)) return found;
  throw new UnavailableError(`There is no ${nightlyId(found.night)}: ${found.reason}`);
}

async function assemble({ core, frontend }: Parts, workshop: Workshop): Promise<Build["core"]> {
  const released = frontend && isReleased(frontend) ? frontend : undefined;
  const nightOfFrontend = released ? undefined : frontend;
  const nights = ["night" in core ? core.night : undefined, nightOfFrontend].filter(Boolean);
  const since = nights.sort()[0];
  const runs = since && (await fetchNightlyRuns(dayOf(since, -FRONTEND_SEARCH_DAYS)));
  const night = runs && "night" in core ? requireNight(findNight(runs, core.night)) : undefined;
  const other = runs && nightOfFrontend ? frontendOf(runs, nightOfFrontend) : undefined;
  if (typeof other === "string") {
    throw new UnavailableError(`There is no frontend of ${frontend}: ${other}`);
  }

  if (night) await installNightlyCore(workshop, night);
  else if ("release" in core) await installRelease(workshop, core.release);
  const nightly = other ?? night?.frontend;
  if (nightly && !released) await installFrontend(workshop, nightly);
  else await installReleasedFrontend(workshop, released);
  await installStartPackages(workshop.environment);

  const version = coreVersion(packageOf(workshop.environment));
  return { version, ...(night && { commit: night.commit }) };
}

/** Links are no source, and could lead to other files of the computer. */
function removeLinks(folder: string): void {
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    const found = lstatSync(path);
    if (found.isDirectory()) removeLinks(path);
    else if (!found.isFile()) rmSync(path);
  }
}

/**
 * The Python source of a build, for reading. Nothing is installed and nothing of it runs, so this can be
 * done where a build must not be started. Gives back the folder of the package `homeassistant`.
 */
export async function fetchSource(id: string, folder: string): Promise<string> {
  const { core } = parseId(id);
  const commit =
    "release" in core
      ? core.release
      : requireNight(
          findNight(await fetchNightlyRuns(dayOf(core.night, -FRONTEND_SEARCH_DAYS)), core.night),
        ).commit;
  const source = join(folder, "core");
  const archive = await downloadCore(commit, join(folder, "downloads"));
  await unpack(archive, source, ["--strip-components=1", "--exclude=*/tests/*"]);
  removeLinks(source);
  return join(source, "homeassistant");
}

/** The build in a folder, if it is complete. Notes that it is used, so that it is kept. */
function readBuild(folder: string): Build | undefined {
  const file = join(folder, BUILD_FILE);
  if (!existsSync(file)) return undefined;
  utimesSync(file, new Date(), new Date());
  const build = JSON.parse(readFileSync(file, "utf8")) as Omit<Build, "environment">;
  return { ...build, environment: join(folder, "venv") };
}

/**
 * Deletes what has not been used for a day: nightlies beyond the newest used ones, downloads, and
 * what an installation that was cut off left behind. Releases stay.
 */
export function prune(cache = cacheFolder(), kept = keptNightlies(), now = Date.now()): void {
  const entries = (folder: string): string[] =>
    existsSync(folder) ? readdirSync(folder).map((name) => join(folder, name)) : [];
  const used = (path: string): number => statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? now;
  const isIdle = (path: string): boolean => now - used(path) > DAY_MS;

  const builds = join(cache, "builds");
  const marker = (folder: string): string => join(folder, BUILD_FILE);
  const surplus = entries(builds)
    .filter((folder) => folder.startsWith(join(builds, "nightly-")) && existsSync(marker(folder)))
    .sort((a, b) => used(marker(b)) - used(marker(a)))
    .slice(kept)
    .filter((folder) => isIdle(marker(folder)));
  for (const folder of surplus) {
    // Moved away first: nobody finds a build that is half deleted.
    const doomed = mkdtempSync(join(builds, TEMPORARY));
    renameSync(folder, join(doomed, "old"));
    rmSync(doomed, { recursive: true, force: true });
  }
  const leftovers = entries(builds).filter((path) => path.startsWith(join(builds, TEMPORARY)));
  for (const path of [...leftovers, ...entries(join(cache, "downloads"))].filter(isIdle)) {
    rmSync(path, { recursive: true, force: true });
  }
}

/** Puts a complete installation in its place, unless another process was faster. */
function settle(folder: string, target: string): Build {
  try {
    renameSync(folder, target);
  } catch (error) {
    if (!existsSync(join(target, BUILD_FILE))) throw error;
  }
  return readBuild(target)!;
}

/**
 * Installs a build, or returns it when it is there. Ready to start: also the packages Home Assistant
 * fetches at its first start are in it. Throws `UnavailableError` when something cannot be
 * downloaded or does not exist, and another error when it does not install.
 */
export const installBuild = (
  id: string,
  { milliseconds = INSTALL_MS }: { milliseconds?: number } = {},
): Promise<Build> => endsWithin(milliseconds, () => install(id));

async function install(id: string): Promise<Build> {
  const parts = parseId(id);
  const cache = cacheFolder();
  const builds = join(cache, "builds");
  const target = join(builds, idOf(parts));
  const ready = readBuild(target);
  if (ready) return ready;

  mkdirSync(builds, { recursive: true });
  prune(cache);
  const folder = mkdtempSync(join(builds, TEMPORARY));
  try {
    const result = join(folder, "result");
    const environment = join(result, "venv");
    mkdirSync(result);
    const core = await assemble(parts, {
      folder,
      environment,
      downloads: join(cache, "downloads"),
    });
    const frontend = { version: frontendVersion(packageOf(environment)) };
    writeFileSync(join(result, BUILD_FILE), JSON.stringify({ id: idOf(parts), core, frontend }));
    return settle(result, target);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function describe(list: BuildList): string {
  const lines = list.builds.map(({ id, kind, published, commit, frontend }) => {
    const made = commit ? ` core ${commit.slice(0, 10)}` : "";
    const shown = frontend
      ? ` frontend ${frontend.commit.slice(0, 10)} of ${frontend.night}`
      : ` ${kind}`;
    return `${published.slice(0, 16)}  ${id}${made}${shown}`;
  });
  const missing = list.missing.map(({ id, reason }) => `MISSING  ${id}: ${reason}`);
  return [...lines, ...missing].join("\n");
}

async function main([command, argument]: string[]): Promise<void> {
  if (command === "list") {
    const since = new Date(argument ?? Date.now() - 30 * DAY_MS);
    if (Number.isNaN(since.getTime())) throw new Error(`"${argument}" is no date`);
    const list = await listBuilds(since);
    console.log(describe(list));
    console.log(`Last night: ${requireLastNightly(list)}`);
  } else if (command === "install" && argument) {
    console.log(JSON.stringify(await installBuild(argument), null, 2));
  } else {
    throw new Error("Usage: node scripts/nightwatch/builds.ts list [since] | install <id>");
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).catch((error: Error) => {
    console.error(`${error.name}: ${error.message}`);
    process.exitCode = 1;
  });
}
