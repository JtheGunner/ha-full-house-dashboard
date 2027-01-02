import { execFile, spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
  closeSync,
  createReadStream,
  existsSync,
  mkdirSync,
  openSync,
  renameSync,
  rmSync,
  utimesSync,
} from "node:fs";
import { dirname } from "node:path";
import { promisify } from "node:util";
import { timeLeft } from "./deadline.ts";
import { UnavailableError } from "./unavailable.ts";

/** Where Home Assistant publishes its versions and the builds of each night. */

const PYPI = "https://pypi.org/simple/homeassistant/";
const CORE = "home-assistant/core";
const FRONTEND = "home-assistant/frontend";
const ANSWER_TIMEOUT_MS = 60_000;
const DOWNLOAD_TIMEOUT_MS = 20 * 60_000;
const MAX_ANSWER_BYTES = 64 * 1024 * 1024;

export interface Release {
  version: string;
  published: string;
  requiresPython: string;
}

export interface Run {
  id: number;
  commit: string;
  status: string;
  conclusion: string | null;
  page: string;
  created: string;
  /** Start of the last attempt; the same as `created` unless the run was repeated. */
  started: string;
  /** When it ended, if it has. */
  updated: string;
}

/** A file that a run left behind for about 90 days. */
export interface Artifact {
  id: number;
  repository: string;
  /** SHA-256 of the archive. */
  digest: string;
}

export interface NightlyRuns {
  core: Run[];
  frontend: Run[];
  /** By the id of the run that made them; expired ones are left out. */
  translations: Map<number, Artifact>;
  wheels: Map<number, Artifact>;
}

type Fields = Record<string, unknown>;

const isFields = (value: unknown): value is Fields => typeof value === "object" && value !== null;

function unexpected(source: string, what: string): UnavailableError {
  return new UnavailableError(`${source} answered something unexpected: ${what}`);
}

function list(answer: unknown, key: string, source: string): Fields[] {
  const entries = isFields(answer) ? answer[key] : undefined;
  if (!Array.isArray(entries) || !entries.every(isFields)) {
    throw unexpected(source, `no list "${key}"`);
  }
  return entries;
}

function text(entry: Fields, key: string, source: string, pattern = /./): string {
  const value = entry[key];
  if (typeof value !== "string" || !pattern.test(value)) {
    throw unexpected(source, `"${key}" is ${JSON.stringify(value)}`);
  }
  return value;
}

function id(entry: Fields, source: string): number {
  if (!Number.isSafeInteger(entry.id)) {
    throw unexpected(source, `"id" is ${JSON.stringify(entry.id)}`);
  }
  return entry.id as number;
}

const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/;
const COMMIT = /^[0-9a-f]{40}$/;
const DIGEST = /^sha256:[0-9a-f]{64}$/;

/** Releases and betas in the answer of PyPI, without those that were withdrawn, the oldest first. */
export function parseReleases(answer: unknown): Release[] {
  const wheel = /^homeassistant-(\d{4}\.\d{1,2}\.\d+(?:b\d+)?)-py3-none-any\.whl$/;
  return list(answer, "files", "PyPI")
    .flatMap((file) => {
      const version = wheel.exec(text(file, "filename", "PyPI"))?.[1];
      if (!version || (file.yanked !== false && file.yanked !== undefined)) return [];
      const published = text(file, "upload-time", "PyPI", TIME);
      return [{ version, published, requiresPython: text(file, "requires-python", "PyPI") }];
    })
    .sort((a, b) => Date.parse(a.published) - Date.parse(b.published));
}

/**
 * Whether a run built the branch `dev` of the repository itself. What it made is run on this
 * computer, and a fork may call its branch `dev` as well: a pull request must never get in here.
 */
function isOwnBuild(run: Fields, repository: string): boolean {
  const origin = isFields(run.head_repository) ? run.head_repository.full_name : undefined;
  const isTrustedEvent = run.event === "schedule" || run.event === "workflow_dispatch";
  return isTrustedEvent && origin === repository && run.head_branch === "dev";
}

/** The own builds of a repository in the pages GitHub answers with, the oldest first. */
export function parseRuns(pages: unknown, repository: string): Run[] {
  if (!Array.isArray(pages)) throw unexpected("GitHub", "no pages");
  return pages
    .flatMap((page) => list(page, "workflow_runs", "GitHub"))
    .filter((run) => isOwnBuild(run, repository))
    .map((run) => ({
      id: id(run, "GitHub"),
      commit: text(run, "head_sha", "GitHub", COMMIT),
      status: text(run, "status", "GitHub"),
      conclusion: run.conclusion === null ? null : text(run, "conclusion", "GitHub"),
      page: text(run, "html_url", "GitHub"),
      created: text(run, "created_at", "GitHub", TIME),
      started: text(run, "run_started_at", "GitHub", TIME),
      updated: text(run, "updated_at", "GitHub", TIME),
    }))
    .sort((a, b) => Date.parse(a.created) - Date.parse(b.created));
}

/** Files of own runs that can still be downloaded and checked, by the id of the run. */
export function parseArtifacts(pages: unknown, repository: string): Map<number, Artifact> {
  if (!Array.isArray(pages)) throw unexpected("GitHub", "no pages");
  // The newest comes first, and a repeated run leaves one behind for each attempt.
  const newestLast = pages.flatMap((page) => list(page, "artifacts", "GitHub")).reverse();
  return new Map(
    newestLast.flatMap((artifact): [number, Artifact][] => {
      const { expired, workflow_run: run } = artifact;
      if (expired !== false || !isFields(run)) return [];
      if (!Number.isSafeInteger(run.repository_id)) throw unexpected("GitHub", "no repository");
      if (run.head_repository_id !== run.repository_id) return [];
      const digest = text(artifact, "digest", "GitHub", DIGEST).replace("sha256:", "");
      const found = { id: id(artifact, "GitHub"), repository, digest };
      return [[id(run, "GitHub"), found]];
    }),
  );
}

export async function fetchReleases(): Promise<Release[]> {
  const headers = { Accept: "application/vnd.pypi.simple.v1+json" };
  const signal = AbortSignal.timeout(timeLeft(ANSWER_TIMEOUT_MS));
  let answer: unknown;
  try {
    const response = await fetch(PYPI, { headers, signal });
    if (!response.ok) throw new Error(`status ${response.status}`);
    answer = await response.json();
  } catch (error) {
    throw new UnavailableError(`PyPI did not answer: ${(error as Error).message}`, {
      cause: error,
    });
  }
  return parseReleases(answer);
}

/** Everything that fails in `gh` is a service out of reach, except that it is not installed. */
function ghError(path: string, reason: string, cause?: unknown): Error {
  if ((cause as NodeJS.ErrnoException | undefined)?.code === "ENOENT") {
    return new Error("The night watch needs the GitHub CLI: https://cli.github.com/", { cause });
  }
  return new UnavailableError(`GitHub did not deliver ${path}: ${reason}`, { cause });
}

async function github(path: string): Promise<unknown> {
  try {
    const { stdout } = await promisify(execFile)("gh", ["api", "--paginate", "--slurp", path], {
      maxBuffer: MAX_ANSWER_BYTES,
      timeout: timeLeft(ANSWER_TIMEOUT_MS),
    });
    return JSON.parse(stdout);
  } catch (error) {
    const { stderr, message } = error as Error & { stderr?: string };
    throw ghError(path, stderr?.trim() || message, error);
  }
}

/** The builds of the nights from a day (`2027-01-01`) on, with what is left of them. */
export async function fetchNightlyRuns(since: string): Promise<NightlyRuns> {
  const runs = async (repository: string, workflow: string, filter: string): Promise<Run[]> => {
    const query = `per_page=100&created=${encodeURIComponent(`>=${since}`)}${filter}`;
    const path = `repos/${repository}/actions/workflows/${workflow}/runs?${query}`;
    return parseRuns(await github(path), repository);
  };
  const artifacts = async (repository: string, name: string): Promise<Map<number, Artifact>> =>
    parseArtifacts(
      await github(`repos/${repository}/actions/artifacts?per_page=100&name=${name}`),
      repository,
    );
  const [core, frontend, translations, wheels] = await Promise.all([
    runs(CORE, "builder.yml", "&event=schedule"),
    runs(FRONTEND, "nightly.yaml", ""),
    artifacts(CORE, "translations"),
    artifacts(FRONTEND, "wheels"),
  ]);
  return { core, frontend, translations, wheels };
}

async function sha256(file: string): Promise<string> {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk as Buffer);
  return hash.digest("hex");
}

function save(path: string, file: string): Promise<void> {
  const output = openSync(file, "w");
  return new Promise<void>((resolve, reject) => {
    const child = spawn("gh", ["api", path], {
      stdio: ["ignore", output, "pipe"],
      timeout: timeLeft(DOWNLOAD_TIMEOUT_MS),
    });
    let complaint = "";
    child.stderr?.on("data", (chunk: Buffer) => (complaint += chunk.toString()));
    child.once("error", (error) => reject(ghError(path, error.message, error)));
    child.once("close", (code, signal) => {
      if (code === 0) return resolve();
      reject(ghError(path, complaint.trim() || `ended with ${signal ?? code}`));
    });
  }).finally(() => closeSync(output));
}

/** Downloads to `file` unless it is there; it appears there only once it is complete. */
async function download(path: string, file: string, digest?: string): Promise<string> {
  if (existsSync(file)) {
    utimesSync(file, new Date(), new Date());
    return file;
  }
  mkdirSync(dirname(file), { recursive: true });
  const part = `${file}.${randomUUID()}.part`;
  try {
    await save(path, part);
    if (digest && (await sha256(part)) !== digest) {
      throw new UnavailableError(`The download of ${path} is damaged`);
    }
    renameSync(part, file);
  } finally {
    rmSync(part, { force: true });
  }
  return file;
}

export const downloadCore = (commit: string, folder: string): Promise<string> =>
  download(`repos/${CORE}/tarball/${commit}`, `${folder}/core-${commit}.tar.gz`);

export const downloadArtifact = (artifact: Artifact, folder: string): Promise<string> =>
  download(
    `repos/${artifact.repository}/actions/artifacts/${artifact.id}/zip`,
    `${folder}/artifact-${artifact.id}.zip`,
    artifact.digest,
  );
