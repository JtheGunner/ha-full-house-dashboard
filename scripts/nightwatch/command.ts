import { spawn } from "node:child_process";
import { stopWithUs } from "./stopping.ts";

export interface CommandOptions {
  folder?: string;
  environment?: NodeJS.ProcessEnv;
  input?: string;
  seconds?: number;
}

export interface CommandResult {
  code: number;
  stdout: string;
  stderr: string;
  isTimedOut: boolean;
  /** What it was ended by, if it did not end itself. */
  signal?: NodeJS.Signals;
}

/** From here on a shell or a sandbox says with its code that a signal ended the program. */
const ENDED_BY_SIGNAL = 128;

/**
 * Why a run of tests does not fit what its report says. The report is written where the tests run, so a
 * test could write one and end the program before that writes its own.
 */
export function contradictionOf(
  { code, signal, isTimedOut }: Pick<CommandResult, "code" | "signal" | "isTimedOut">,
  hasFailures: boolean,
): string | undefined {
  if (isTimedOut) return "It took too long";
  if (signal) return `It was ended by ${signal}`;
  if (code >= ENDED_BY_SIGNAL) return `It was ended with the code ${code}`;
  if (code !== 0 && !hasFailures) return `It ended with the code ${code}, but names no failure`;
  return code === 0 && hasFailures
    ? "It names failures, but ended as if there were none"
    : undefined;
}

export type Run = (command: string[], options?: CommandOptions) => Promise<CommandResult>;

/** What programs need to work. Everything else, above all tokens, stays with the night watch. */
const PASSED_ON = /^(PATH|HOME|USER|SHELL|LANG|LC_\w+|TMPDIR|TERM|TZ|CI|PLAYWRIGHT_BROWSERS_PATH)$/;
const TIME_TO_END_MS = 10_000;
/** How long the output is read after the program ended, should something it started keep it open. */
const TIME_TO_READ_MS = 2_000;

/** An environment without secrets, for everything that runs code which somebody else wrote. */
export function plainEnvironment(more: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  const passedOn = Object.entries(process.env).filter(([name]) => PASSED_ON.test(name));
  return { ...Object.fromEntries(passedOn), ...more };
}

/** Runs a program to its end. It fails only when the program cannot be started. */
export const run: Run = ([program, ...args], options = {}) =>
  new Promise((resolve, reject) => {
    const { folder, environment = process.env, input = "", seconds } = options;
    // A group of its own, so that nothing it started is left behind when the time is up.
    const child = spawn(program!, args, { cwd: folder, env: environment, detached: true });
    const end = (signal: NodeJS.Signals): void => {
      try {
        process.kill(-child.pid!, signal);
      } catch (error) {
        // A Mac says EPERM when all that is left of the group has ended already.
        if (!["ESRCH", "EPERM"].includes((error as NodeJS.ErrnoException).code ?? "")) throw error;
      }
    };
    let isTimedOut = false;
    let killer: NodeJS.Timeout | undefined;
    const timer = seconds
      ? setTimeout(() => {
          isTimedOut = true;
          end("SIGTERM");
          killer = setTimeout(() => end("SIGKILL"), TIME_TO_END_MS);
        }, seconds * 1000)
      : undefined;
    const takeBack = stopWithUs(() => end("SIGKILL"));

    const output = { stdout: "", stderr: "" };
    child.stdout.setEncoding("utf8").on("data", (text: string) => (output.stdout += text));
    child.stderr.setEncoding("utf8").on("data", (text: string) => (output.stderr += text));
    child.once("error", (error) => {
      // One that never began does not end either.
      if (child.pid === undefined) {
        clearTimeout(timer);
        takeBack();
      }
      reject(error);
    });
    child.once("exit", () => {
      end("SIGKILL");
      setTimeout(() => {
        child.stdout.destroy();
        child.stderr.destroy();
      }, TIME_TO_READ_MS).unref();
    });
    child.once("close", (code, signal) => {
      clearTimeout(timer);
      clearTimeout(killer);
      takeBack();
      resolve({ code: code ?? 1, ...output, isTimedOut, ...(signal && { signal }) });
    });
    // It may end without reading what it gets.
    child.stdin.on("error", () => child.stdin.destroy());
    child.stdin.end(input);
  });

/** The output of a program that has to work. */
export async function outputOf(
  runCommand: Run,
  command: string[],
  options?: CommandOptions,
): Promise<string> {
  const { code, stdout, stderr } = await runCommand(command, options);
  if (code !== 0) throw new Error(`\`${command.join(" ")}\` failed: ${stderr.trim().slice(-2000)}`);
  return stdout;
}
