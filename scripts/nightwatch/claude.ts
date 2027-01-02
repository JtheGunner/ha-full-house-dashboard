import { existsSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { plainEnvironment, run as runCommand, type CommandResult, type Run } from "./command.ts";
import { hiddenFolders } from "./sandbox.ts";
import type { Closing } from "./take.ts";

export interface Request {
  prompt: string;
  /** The only folder that can be written to. */
  folder: string;
  /** Folders that can be read besides it, such as the source of Home Assistant. */
  readable: string[];
  /** Folders that the programs need, but that are not offered for reading. */
  needed?: string[];
  environment?: NodeJS.ProcessEnv;
  limits: { seconds: number; dollars: number };
  model?: string;
}

export interface Answer {
  /** What was done, in the words of Claude: never a proof of anything. */
  description?: { title: string; explanation: string };
  seconds: number;
  dollars: number;
  models?: string[];
  /** Why it ended early. What it changed until then is there nevertheless. */
  problem?: string;
}

const COMMANDS = [
  ...["npm run *", "npm test", "npx vitest *", "npx playwright test *", "npx tsc *"],
  ...["npx eslint *", "npx prettier *", "node *", "git status *", "git diff *", "git log *"],
  ...["git show *", "ls *", "cat *", "head *", "tail *", "grep *", "rg *", "find *", "sed -n *"],
  ...["wc *", "sort *"],
];
const FORBIDDEN = [
  "git push *",
  "git commit *",
  "git remote *",
  "gh *",
  "curl *",
  "wget *",
  "claude *",
];
/** A key of Claude. It is never handed on: whoever has one runs `key-proxy.ts` and names its address. */
const SECRETS = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN"];

const SCHEMA = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "What now works, in the imperative, at most 60 characters, without a prefix",
    },
    explanation: {
      type: "string",
      description:
        "What Home Assistant changed, what was done about it and why, in a few sentences",
    },
  },
  required: ["title", "explanation"],
};

/**
 * Commands run in a sandbox: they write to the folder alone, read nothing else of the home folder, and
 * reach this computer but no other one. So nothing can be pushed, whatever a text from outside says.
 */
function settingsFor({ folder, readable, needed = [] }: Request, temporary: string): object {
  const node = dirname(dirname(process.execPath));
  return {
    permissions: {
      // What other programs were started with, and what is in their memory.
      deny: ["Read(//proc/**)", ...readable.map((path) => `Edit(/${path}/**)`)],
    },
    sandbox: {
      enabled: true,
      failIfUnavailable: true,
      allowUnsandboxedCommands: false,
      filesystem: {
        denyRead: [...hiddenFolders(), ...(existsSync("/proc") ? ["/proc"] : [])],
        allowRead: [folder, temporary, node, ...readable, ...needed],
        // Claude Code would let its commands write to the part of the repository that is the worktree's.
        denyWrite: [...readable, ...needed, join(folder, ".git")],
      },
      network: { allowedDomains: [], allowLocalBinding: true },
      credentials: { envVars: SECRETS.map((name) => ({ name, mode: "deny" })) },
    },
  };
}

export function argumentsFor(request: Request, temporary: string): string[] {
  const { folder, readable, limits, model } = request;
  const tools = ["Read", "Grep", "Glob", "Edit", "Write"];
  // By folder, as these do not run in the sandbox. `Edit` and `Read` count for the others too.
  const files = [
    `Edit(/${folder}/**)`,
    ...[folder, ...readable].map((path) => `Read(/${path}/**)`),
  ];
  return [
    ...["-p", "--output-format", "json", "--json-schema", JSON.stringify(SCHEMA)],
    // Nothing of the person whose computer this is: no settings, plugins, hooks or servers.
    ...["--safe-mode", "--restricted", "--strict-mcp-config", "--no-chrome"],
    "--no-session-persistence",
    "--disable-slash-commands",
    ...["--tools", [...tools, "Bash"].join(",")],
    ...["--allowedTools", [...files, ...COMMANDS.map((one) => `Bash(${one})`)].join(",")],
    ...["--disallowedTools", FORBIDDEN.map((one) => `Bash(${one})`).join(",")],
    ...["--permission-mode", "dontAsk", "--permission-prompts", "none"],
    ...["--max-budget-usd", limits.dollars.toFixed(2)],
    ...["--settings", JSON.stringify(settingsFor(request, temporary))],
    ...readable.flatMap((path) => ["--add-dir", path]),
    ...(model ? ["--model", model] : []),
  ];
}

interface Result {
  is_error?: boolean;
  subtype?: string;
  result?: string;
  total_cost_usd?: number;
  structured_output?: unknown;
  modelUsage?: Record<string, unknown>;
}

function readResult(text: string): Result | undefined {
  const line = text
    .split("\n")
    .filter((one) => one.startsWith("{"))
    .at(-1);
  if (!line) return undefined;
  try {
    return JSON.parse(line) as Result;
  } catch {
    // Cut off when the time was up: the caller then treats it as a run without an answer.
    return undefined;
  }
}

function readDescription(value: unknown): Answer["description"] {
  const { title, explanation } = (value ?? {}) as Record<string, unknown>;
  if (typeof title !== "string" || typeof explanation !== "string") return undefined;
  return { title: title.replace(/\s+/g, " ").trim(), explanation };
}

/** What all requests through the proxy have cost. When it does not say so, the run is not trusted. */
async function dollarsIn(answer: Response): Promise<number> {
  const { dollars } = (await answer.json()) as { dollars?: unknown };
  if (typeof dollars !== "number") throw new Error("The proxy does not say what was spent");
  return dollars;
}

/** Ends what the proxy lets through, and says what was spent at most. Nothing can be added after that. */
export async function closeProxy(proxy: string, word: string): Promise<Closing> {
  const answer = await fetch(`${proxy}/close`, { method: "POST", headers: { "x-api-key": word } });
  const { dollars, answered, refusal } = (await answer.json()) as Record<keyof Closing, unknown>;
  if (typeof dollars !== "number" || !Number.isSafeInteger(answered))
    throw new Error("The proxy does not say what was spent and answered");
  return {
    ...{ dollars, answered: answered as number },
    ...(typeof refusal === "string" && { refusal }),
  };
}

async function spentAt(proxy: string, word: string): Promise<number> {
  const answer = await fetch(`${proxy}/spent`, { headers: { "x-api-key": word } });
  return dollarsIn(answer);
}

/** Lets Claude Code work on its own. Its answer says what it cost; what it did is checked elsewhere. */
export async function askClaude(
  request: Request,
  run: Run = runCommand,
  { proxy, word = "" }: { proxy?: string; word?: string } = {
    proxy: process.env.NIGHT_WATCH_PROXY,
    word: process.env.NIGHT_WATCH_PROXY_WORD,
  },
): Promise<Answer> {
  const start = Date.now();
  // Claude reads what others wrote. A key that it cannot reach is one that nobody can talk it out of.
  if (SECRETS.some((name) => process.env[name]))
    throw new Error("The key must not be here: run key-proxy.ts and set NIGHT_WATCH_PROXY");
  const spentBefore = proxy ? await spentAt(proxy, word) : 0;
  // Otherwise its commands share one with every other Claude of this computer. The name is short, for
  // sockets in it may not have a long one.
  const temporary = mkdtempSync(join(realpathSync("/tmp"), "night-watch-"));
  let ended: CommandResult;
  try {
    ended = await run(["claude", ...argumentsFor(request, temporary)], {
      folder: request.folder,
      environment: plainEnvironment({
        ...request.environment,
        ...(proxy && {
          ANTHROPIC_BASE_URL: proxy,
          // Claude Code alone gets it: see `credentials` in its settings.
          ANTHROPIC_API_KEY: word,
          CLAUDE_CODE_MAX_OUTPUT_TOKENS: "32000",
          CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
        }),
        CLAUDE_CODE_TMPDIR: temporary,
      }),
      input: request.prompt,
      seconds: request.limits.seconds,
    });
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
  const { code, stdout, stderr, isTimedOut } = ended;
  const result = readResult(stdout);
  const counted = proxy ? (await spentAt(proxy, word)) - spentBefore : 0;
  const answer = {
    seconds: Math.round((Date.now() - start) / 1000),
    // Without an answer the costs are not known. The most it can have been counts, never too little.
    dollars: Math.max(counted, result?.total_cost_usd ?? request.limits.dollars),
    description: readDescription(result?.structured_output),
    models: Object.keys(result?.modelUsage ?? {}),
  };
  if (isTimedOut) return { ...answer, problem: "The time was up" };
  if (!result) return { ...answer, problem: `No answer: ${stderr.trim().slice(-500) || code}` };
  if (!result.is_error) return answer;
  return {
    ...answer,
    problem: `${result.subtype ?? "error"}: ${result.result ?? ""}`.slice(0, 500),
  };
}
