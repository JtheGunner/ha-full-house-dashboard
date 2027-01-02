import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import {
  outputOf,
  plainEnvironment,
  run as runCommand,
  type CommandResult,
  type Run,
} from "./command.ts";
import { BROWSERS, confine, endLeftovers, type Confine } from "./sandbox.ts";

/** Where a run takes place. All of it is new, and gone afterwards. */
export interface Place {
  /** A copy of the source, as the run begins with. */
  work: string;
  /** Empty, for everything that is to be taken from the run. */
  output: string;
}

export interface Job {
  /** Folder that is copied for the run, such as a worktree with its packages. */
  source?: string;
  /** Folders that are only read, such as the Python environment of a build. */
  readable?: string[];
  command: (place: Place) => string[];
  environment?: (place: Place) => NodeJS.ProcessEnv;
  seconds: number;
}

/** What is left of a run. Its files are those of a stranger: each is looked at before it is taken. */
export interface Finished extends CommandResult {
  place: Place;
  /** Text of a file in the output, or nothing when there is none. */
  read: (path: string) => string | undefined;
  /** Copies a file of the run, and says whether there was one. */
  take: (path: string, to: string) => boolean;
}

/** Runs a job and hands over what is left of it, as long as `use` takes. */
export type RunJob = <T>(job: Job, use: (finished: Finished) => T | Promise<T>) => Promise<T>;

const LARGEST_FILE = 50 * 1024 * 1024;

/**
 * Content of a plain file inside a folder, which has to be named as it really is. Nothing when there is
 * none; links, and files behind one, are no such thing.
 */
export function plainFileIn(folder: string, path: string): Buffer | undefined {
  const file = resolve(folder, path);
  if (!file.startsWith(folder + sep)) return undefined;
  try {
    if (!lstatSync(file).isFile() || realpathSync(file) !== file) return undefined;
  } catch (error) {
    if (["ENOENT", "ENOTDIR"].includes((error as NodeJS.ErrnoException).code ?? ""))
      return undefined;
    throw error;
  }
  const opened = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW);
  try {
    const { size, nlink } = fstatSync(opened);
    if (size > LARGEST_FILE || nlink !== 1) throw new Error(`${path} is no file to be taken`);
    return readFileSync(opened);
  } finally {
    closeSync(opened);
  }
}

/** Copies a folder. Copies share their space until one of them changes, where the disk knows how. */
export async function copyFolder(from: string, to: string, run: Run = runCommand): Promise<void> {
  const how = process.platform === "darwin" ? ["-Rc"] : ["-R", "--reflink=auto"];
  await outputOf(run, ["cp", ...how, from, to]);
}

/** Lets anything be run without limits, for what was there before a repair. */
export const unconfined: Confine = (command) => command;

/**
 * The only way in which something of a repair is run. Every run has a folder of its own that did not
 * exist before, with its own copy of the source, its own home folder and its own output, and can write
 * to nothing else. So no run changes what another one sees. When it ends, everything it started ends
 * with it, and only then its files are looked at.
 */
export function jobsWith(
  confineWith: Confine = confine,
  run: Run = runCommand,
  /** Runs in the source itself, which must be our own, instead of in a copy. */
  isInPlace = false,
): RunJob {
  if (isInPlace && confineWith !== unconfined) throw new Error("Only our own code runs in place");
  return async (job, use) => {
    // Two folders, so that there is a place beside the run that only we can write to.
    const parent = mkdtempSync(join(realpathSync(tmpdir()), "night-watch-"));
    const folder = join(parent, "run");
    const isCopied = !isInPlace || !job.source;
    const work = isCopied ? join(folder, "work") : job.source!;
    const place = { work, output: join(folder, "output") };
    const home = join(folder, "home");
    try {
      for (const one of [folder, place.output, home, join(home, "tmp")]) mkdirSync(one);
      if (!isCopied) mkdirSync(join(folder, "work"));
      else if (job.source) {
        await copyFolder(job.source, place.work, run);
        // It would only name the repository.
        rmSync(join(place.work, ".git"), { recursive: true, force: true });
      } else mkdirSync(place.work);
      const limits = { writable: folder, readable: job.readable ?? [] };
      const environment = {
        ...plainEnvironment(),
        ...job.environment?.(place),
        NO_COLOR: "1",
        HOME: home,
        TMPDIR: join(home, "tmp"),
        PLAYWRIGHT_BROWSERS_PATH: BROWSERS,
      };
      const command = confineWith(job.command(place), limits);
      let result: CommandResult;
      try {
        result = await run(command, { folder: place.work, environment, seconds: job.seconds });
      } finally {
        if (confineWith !== unconfined) endLeftovers(folder);
      }
      return await use({
        ...result,
        place,
        read: (path) => plainFileIn(place.output, path)?.toString("utf8"),
        take: (path, to) => {
          const content = plainFileIn(folder, path);
          if (!content) return false;
          mkdirSync(dirname(to), { recursive: true });
          writeFileSync(to, content);
          return true;
        },
      });
    } finally {
      rmSync(parent, { recursive: true, force: true });
    }
  };
}
