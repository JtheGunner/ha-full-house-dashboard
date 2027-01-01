import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, realpathSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { plainEnvironment, type Run } from "./command.ts";

/** What a program may reach besides the system itself. Everything else of the home folder is hidden. */
export interface Limits {
  /** Folders it may write to. */
  writable: string[];
  /** Folders it may read, such as the Python environment of a build. */
  readable: string[];
  /** Folder for everything that a program would keep in the home folder. Has to be writable. */
  home: string;
}

/** Turns a command into one that runs within the limits. */
export type Confine = (command: string[], limits: Limits) => string[];

const BROWSERS =
  process.env.PLAYWRIGHT_BROWSERS_PATH ??
  join(homedir(), process.platform === "darwin" ? "Library/Caches" : ".cache", "ms-playwright");

const real = (path: string): string => (existsSync(path) ? realpathSync(path) : path);

/** Programs that may be installed in the home folder. Never a folder that also holds a sign-in. */
function programs(readable: string[]): string[] {
  const pythons = readable
    .map((folder) => join(folder, "bin/python"))
    .filter((python) => existsSync(python))
    .map((python) => dirname(dirname(realpathSync(python))));
  return [dirname(dirname(realpathSync(process.execPath))), BROWSERS, ...pythons];
}

/**
 * Everything is forbidden that is not named. Other programs are not reached either, such as the one
 * that opens apps or the one that keeps passwords; Chromium talks to its own parts alone.
 */
const PROFILE = `(version 1)
(deny default)
(import "system.sb")
(allow process-fork process-exec process-info* signal sysctl-read iokit-open iokit-get-properties)
(allow ipc-posix* ipc-sysv* system-socket pseudo-tty)
(allow mach-register mach-lookup (global-name-prefix "org.chromium."))
(allow file-read*)
(deny file-read* (subpath (param "HIDDEN_HOME")) (subpath "/Volumes"))
(deny file-read* (subpath "/private/tmp") (subpath "/private/var/folders"))
(allow file-read-metadata)
(allow file-write* (literal "/dev/null") (literal "/dev/tty") (regex #"^/dev/fd/"))
(allow network-bind network-inbound (local ip "localhost:*"))
(allow network-outbound (remote ip "localhost:*"))
`;

function confineOnMac(command: string[], { writable, readable }: Limits): string[] {
  const rules: string[] = [];
  const parameters = ["-D", `HIDDEN_HOME=${real(homedir())}`];
  const allow = (what: string, folders: string[]): void => {
    for (const folder of new Set(folders.map(real))) {
      const name = `FOLDER_${parameters.length}`;
      parameters.push("-D", `${name}=${folder}`);
      rules.push(`(allow ${what} (subpath (param "${name}")))`);
    }
  };
  allow("file-read*", [...readable, ...programs(readable)]);
  // Sockets between the processes of a program are files, too.
  allow("file-read* file-write* network*", writable);
  return ["sandbox-exec", ...parameters, "-p", PROFILE + rules.join("\n"), ...command];
}

function confineOnLinux(command: string[], { writable, readable }: Limits): string[] {
  const bind = (how: string, folders: string[]): string[] =>
    folders
      .map(real)
      .filter((folder) => existsSync(folder))
      .flatMap((folder) => [how, folder, folder]);
  return [
    "bwrap",
    ...["--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc"],
    // Sockets of other programs, such as the one of Docker, are in /run.
    ...[
      "--tmpfs",
      real(homedir()),
      "--tmpfs",
      "/tmp",
      "--tmpfs",
      "/run",
      "--tmpfs",
      real(tmpdir()),
    ],
    ...bind("--ro-bind", [...readable, ...programs(readable)]),
    ...bind("--bind", writable),
    // A network of its own has nothing but this computer in it.
    ...["--unshare-all", "--die-with-parent", "--new-session", "--"],
    ...command,
  ];
}

/** Confines a command with what the system brings along. It never runs one without limits. */
export const confine: Confine = (command, limits) => {
  if (process.platform === "darwin") return confineOnMac(command, limits);
  if (process.platform === "linux") return confineOnLinux(command, limits);
  throw new Error(`There is no sandbox for ${process.platform}, and nothing is run without one`);
};

/** Whether the sandbox works on this computer. */
export function canConfine(): boolean {
  if (!["darwin", "linux"].includes(process.platform)) return false;
  const limits = { writable: [], readable: [], home: tmpdir() };
  const [program, ...args] = confine([process.execPath, "--version"], limits);
  return spawnSync(program!, args, { cwd: "/" }).status === 0;
}

/** The environment of a confined program: no secrets, and a home folder that is empty. */
export function confinedEnvironment(
  { home }: Limits,
  environment: NodeJS.ProcessEnv = {},
): NodeJS.ProcessEnv {
  const temporary = join(home, "tmp");
  mkdirSync(temporary, { recursive: true });
  return {
    ...plainEnvironment(),
    ...environment,
    HOME: real(home),
    TMPDIR: real(temporary),
    PLAYWRIGHT_BROWSERS_PATH: BROWSERS,
  };
}

/** Runs every command within the limits. */
export const confinedRun =
  (run: Run, limits: Limits, confineWith: Confine = confine): Run =>
  (command, options = {}) =>
    run(confineWith(command, limits), {
      ...options,
      environment: confinedEnvironment(limits, options.environment),
    });
