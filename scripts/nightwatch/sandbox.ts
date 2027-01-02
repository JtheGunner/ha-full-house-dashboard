import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readlinkSync, realpathSync } from "node:fs";
import { homedir, tmpdir, userInfo } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";

/** What a program may reach besides the system itself. Everything else of the home folder is hidden. */
export interface Limits {
  /** The only folder it may write to. */
  writable: string;
  /** Folders and files it may read, such as the Python environment of a build. */
  readable: string[];
}

/** Turns a command into one that runs within the limits. */
export type Confine = (command: string[], limits: Limits) => string[];

export const BROWSERS =
  process.env.PLAYWRIGHT_BROWSERS_PATH ??
  join(homedir(), process.platform === "darwin" ? "Library/Caches" : ".cache", "ms-playwright");

/**
 * What belongs to the person or to other programs, by its real name: the sandbox goes by that, so that
 * a rule for a link such as `/tmp` on a Mac would hide nothing.
 */
export const hiddenFolders = (): string[] => {
  const shared = ["/tmp", "/var/tmp", "/private/var/folders", "/Users/Shared", "/Volumes", "/run"];
  const folders = [homedir(), tmpdir(), ...shared].filter((folder) => existsSync(folder));
  return [...new Set(folders.map((folder) => realpathSync(folder)))];
};

/** A folder by its real name. One behind a link is turned down: the link could lead anywhere. */
function checkedFolder(path: string): string {
  const isReal = realpathSync(path) === resolve(path);
  if (!isReal || lstatSync(path).isSymbolicLink()) throw new Error(`${path} is behind a link`);
  return path;
}

const isWithin = (path: string, folder: string): boolean =>
  path === folder || path.startsWith(folder.endsWith(sep) ? folder : folder + sep);

const MOST_LINKS = 40;

/** Every link on the way to a file, by its real place, with what it names. */
function linksTo(path: string): { place: string; target: string }[] {
  const links: { place: string; target: string }[] = [];
  let place = "/";
  let left = resolve(path).split(sep).filter(Boolean);
  while (left.length) {
    const [name, ...rest] = left;
    const next = join(place, name!);
    left = rest;
    if (!lstatSync(next).isSymbolicLink()) {
      place = next;
      continue;
    }
    if (links.length === MOST_LINKS) throw new Error(`${path} leads in circles`);
    const target = readlinkSync(next);
    links.push({ place: next, target });
    const names = relative("/", resolve(place, target)).split(sep).filter(Boolean);
    place = "/";
    left = [...names, ...rest];
  }
  return links;
}

/** Programs that may be installed in the home folder. Never a folder that also holds a sign-in. */
function programs(readable: string[]): string[] {
  const pythons = readable
    .map((folder) => join(folder, "bin/python"))
    .filter((python) => existsSync(python))
    .map((python) => dirname(dirname(realpathSync(python))));
  const own = [dirname(dirname(realpathSync(process.execPath))), ...pythons];
  return existsSync(BROWSERS) ? [...own, realpathSync(BROWSERS)] : own;
}

/**
 * Everything is forbidden that is not named. Other programs are not reached either, such as the one
 * that opens apps or the one that keeps passwords; Chromium talks to its own parts alone.
 */
const PROFILE = `(version 1)
(deny default)
(import "system.sb")
(allow process-fork process-exec process-info* sysctl-read iokit-open iokit-get-properties)
(allow signal (target same-sandbox))
(allow ipc-posix* ipc-sysv* system-socket pseudo-tty)
(allow mach-register mach-lookup (global-name-prefix "org.chromium."))
(allow file-read*)
HIDDEN
(allow file-read-metadata)
(allow file-write* (literal "/dev/null") (literal "/dev/tty") (regex #"^/dev/fd/"))
(allow network-bind network-inbound (local ip "localhost:*"))
(allow network-outbound (remote ip "localhost:*"))
(allow file-read* file-write* network* (subpath (param "WRITABLE")))
`;

function confineOnMac(command: string[], writable: string, readable: string[]): string[] {
  const parameters = ["-D", `WRITABLE=${writable}`];
  const hidden = hiddenFolders().map((folder, index) => {
    parameters.push("-D", `HIDDEN_${index}=${folder}`);
    return `(deny file-read* (subpath (param "HIDDEN_${index}")))`;
  });
  const rules = readable.map((folder, index) => {
    parameters.push("-D", `READABLE_${index}=${folder}`);
    return `(allow file-read* (subpath (param "READABLE_${index}")))`;
  });
  return [
    "sandbox-exec",
    ...parameters,
    "-p",
    PROFILE.replace("HIDDEN", hidden.join("\n")) + rules.join("\n"),
    ...command,
  ];
}

/**
 * The links that lead to the Python of an environment and lie in a hidden folder, such as the one that uv
 * keeps for each minor version. They are made anew, so nothing else of their folder is seen.
 */
function hiddenLinks(readable: string[]): { place: string; target: string }[] {
  const hidden = hiddenFolders();
  const links = readable
    .map((folder) => join(folder, "bin/python"))
    .filter((python) => existsSync(python))
    .flatMap(linksTo)
    .filter(({ place }) => hidden.some((folder) => isWithin(place, folder)))
    .filter(({ place }) => !readable.some((folder) => isWithin(place, folder)));
  return [...new Map(links.map((link) => [link.place, link])).values()];
}

function confineOnLinux(command: string[], writable: string, readable: string[]): string[] {
  return [
    "bwrap",
    ...["--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc"],
    // Sockets of other programs, such as the one of Docker, are in /run.
    ...hiddenFolders().flatMap((folder) => ["--tmpfs", folder]),
    ...readable.flatMap((folder) => ["--ro-bind", folder, folder]),
    ...hiddenLinks(readable).flatMap(({ place, target }) => ["--symlink", target, place]),
    ...["--bind", writable, writable],
    // Nobody but itself in its network and among its processes, which all end with it.
    ...["--unshare-all", "--die-with-parent", "--new-session", "--"],
    ...command,
  ];
}

/** Confines a command with what the system brings along. It never runs one without limits. */
export const confine: Confine = (command, limits) => {
  const writable = checkedFolder(limits.writable);
  const readable = [...limits.readable.map(checkedFolder), ...programs(limits.readable)];
  const folders = [...new Set(readable)];
  if (process.platform === "darwin") return confineOnMac(command, writable, folders);
  if (process.platform === "linux") return confineOnLinux(command, writable, folders);
  throw new Error(`There is no sandbox for ${process.platform}, and nothing is run without one`);
};

/** Whether the sandbox works on this computer. */
export function canConfine(): boolean {
  if (!["darwin", "linux"].includes(process.platform)) return false;
  const folder = join(realpathSync(tmpdir()), "night-watch-try");
  mkdirSync(folder, { recursive: true });
  const limits = { writable: folder, readable: [] };
  const [program, ...args] = confine([process.execPath, "--version"], limits);
  return spawnSync(program!, args, { cwd: "/" }).status === 0;
}

/**
 * Processes that may write to the folder and nowhere beside it, and may not read the home folder. The
 * limits of a process cannot be taken off, so these are all that a confined run has left behind,
 * whatever they call themselves. `sandbox_check` takes the path behind eight other values.
 */
const FIND_LEFTOVERS = `
import ctypes, sys
sandbox_check = ctypes.CDLL(None).sandbox_check
def may(pid, what, path):
    rest = [ctypes.c_long(0)] * 5 + [ctypes.c_char_p(path.encode())]
    return sandbox_check(ctypes.c_int(pid), what, ctypes.c_int(1 | 0x40000000), *rest) == 0
hidden, writable, beside, *pids = sys.argv[1:]
for pid in map(int, pids):
    if not may(pid, b"file-read-data", hidden) and may(pid, b"file-write-data", writable) and not may(pid, b"file-write-data", beside):
        print(pid)
`;
/** The one of the system: a folder that a run could change has no say here. */
const PYTHON = "/usr/bin/python3";
const ROUNDS = 20;

/**
 * Ends everything that a confined run left behind, also what has a session of its own. On Linux there
 * is nothing to do: its processes ended together with it.
 */
export function endLeftovers(writable: string): void {
  if (process.platform !== "darwin") return;
  const query = (command: string, args: string[]): string => {
    const { status, stdout, stderr } = spawnSync(command, args, {
      encoding: "utf8",
      timeout: 60_000,
    });
    if (status !== 0) throw new Error(`What a run left behind is not known: ${stderr}`);
    return stdout;
  };
  for (let round = 0; round < ROUNDS; round += 1) {
    const all = query("ps", ["-U", String(userInfo().uid), "-o", "pid="]).split(/\s+/);
    const places = [realpathSync(homedir()), writable, dirname(writable)];
    const script = ["-I", "-c", FIND_LEFTOVERS, ...places, ...all.filter(Boolean)];
    const left = query(PYTHON, script).trim().split(/\s+/).filter(Boolean).map(Number);
    if (!left.length) return;
    for (const pid of left)
      try {
        process.kill(pid, "SIGKILL");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
      }
  }
  throw new Error("A run goes on and cannot be ended");
}
