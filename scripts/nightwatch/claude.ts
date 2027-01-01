import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { plainEnvironment, run as runCommand, type Run } from "./command.ts";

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
  /** No web at all. Otherwise the source and the documentation of Home Assistant can be read. */
  isSealed?: boolean;
  /** Goes on with an earlier conversation. */
  session?: string;
  model?: string;
}

export interface Answer {
  /** What was done, in the words of Claude: never a proof of anything. */
  description?: { title: string; explanation: string };
  session?: string;
  seconds: number;
  dollars: number;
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
const WEB = ["github.com", "raw.githubusercontent.com", "developers.home-assistant.io"];
/** The sign-in of Claude, which its own commands must not see. */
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
function settingsFor({ folder, readable, needed = [] }: Request): object {
  const node = dirname(dirname(process.execPath));
  return {
    permissions: { deny: readable.map((path) => `Edit(/${path}/**)`) },
    sandbox: {
      enabled: true,
      failIfUnavailable: true,
      allowUnsandboxedCommands: false,
      filesystem: {
        denyRead: [homedir()],
        allowRead: [folder, node, ...readable, ...needed],
        denyWrite: [...readable, join(folder, ".git")],
      },
      network: { allowedDomains: [], allowLocalBinding: true },
      credentials: { envVars: SECRETS.map((name) => ({ name, mode: "deny" })) },
    },
  };
}

export function argumentsFor(request: Request): string[] {
  const { readable, limits, isSealed = false, session, model } = request;
  const web = isSealed ? [] : WEB.map((domain) => `WebFetch(domain:${domain})`);
  const tools = ["Read", "Grep", "Glob", "Edit", "Write"];
  return [
    ...["-p", "--output-format", "json", "--json-schema", JSON.stringify(SCHEMA)],
    // Nothing of the person whose computer this is: no settings, plugins, hooks or servers.
    ...["--safe-mode", "--restricted", "--strict-mcp-config", "--no-chrome"],
    "--disable-slash-commands",
    ...["--tools", [...tools, "Bash", ...(isSealed ? [] : ["WebFetch"])].join(",")],
    ...["--allowedTools", [...tools, ...COMMANDS.map((one) => `Bash(${one})`), ...web].join(",")],
    ...["--disallowedTools", FORBIDDEN.map((one) => `Bash(${one})`).join(",")],
    ...["--permission-mode", "dontAsk", "--permission-prompts", "none"],
    ...["--max-budget-usd", limits.dollars.toFixed(2)],
    ...["--settings", JSON.stringify(settingsFor(request))],
    ...readable.flatMap((path) => ["--add-dir", path]),
    ...(model ? ["--model", model] : []),
    ...(session ? ["--resume", session] : []),
  ];
}

interface Result {
  is_error?: boolean;
  subtype?: string;
  result?: string;
  session_id?: string;
  total_cost_usd?: number;
  structured_output?: unknown;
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

/** Lets Claude Code work on its own. Its answer says what it cost; what it did is checked elsewhere. */
export async function askClaude(request: Request, run: Run = runCommand): Promise<Answer> {
  const start = Date.now();
  const signIn = Object.fromEntries(SECRETS.map((name) => [name, process.env[name]]));
  const { code, stdout, stderr, isTimedOut } = await run(["claude", ...argumentsFor(request)], {
    folder: request.folder,
    environment: plainEnvironment({ ...signIn, ...request.environment }),
    input: request.prompt,
    seconds: request.limits.seconds,
  });
  const result = readResult(stdout);
  const answer = {
    session: result?.session_id,
    seconds: Math.round((Date.now() - start) / 1000),
    // Without an answer the costs are not known. The most it can have been counts, never too little.
    dollars: result?.total_cost_usd ?? request.limits.dollars,
    description: readDescription(result?.structured_output),
  };
  if (isTimedOut) return { ...answer, problem: "The time was up" };
  if (!result) return { ...answer, problem: `No answer: ${stderr.trim().slice(-500) || code}` };
  if (!result.is_error) return answer;
  return {
    ...answer,
    problem: `${result.subtype ?? "error"}: ${result.result ?? ""}`.slice(0, 500),
  };
}
