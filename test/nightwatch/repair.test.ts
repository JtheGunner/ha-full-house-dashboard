import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Answer, Request } from "../../scripts/nightwatch/claude";
import { marksOf, spentIn } from "../../scripts/nightwatch/budget";
import { unconfined } from "../../scripts/nightwatch/confined-run";
import { propose } from "../../scripts/nightwatch/propose";
import { publish } from "../../scripts/nightwatch/publish";
import { repair, type RepairTarget } from "../../scripts/nightwatch/repair";
import { hashOf, load, type Checked } from "../../scripts/nightwatch/stages";
import type { BrowserTest, BrowserTestRun } from "../../scripts/nightwatch/playwright-tests";
import type {
  Cause,
  Comparison,
  Difference,
  Repair,
  Verdict,
} from "../../scripts/nightwatch/types";
import { buildOf, MISSING_PICKER, SUBJECT } from "./builds";

const [GOOD, BAD] = [buildOf("nightly-20261230"), buildOf("nightly-20270101")];
const COMPARISON: Comparison = {
  subject: SUBJECT.name,
  before: GOOD,
  after: BAD,
  differences: [MISSING_PICKER],
};
const BREAK: Verdict = {
  comparison: COMPARISON,
  result: "broken",
  reasons: [MISSING_PICKER],
  explanation: "The picker is gone",
};
const CAUSE: Cause = { lastGood: GOOD, firstBad: BAD, commits: [], explanation: "It was renamed" };

const UNIT = "src/card.test.ts";
const BROWSER = "test/e2e/home.spec.ts";
const ADDED = "test/e2e/added.spec.ts";
const SUPPORT = "test/e2e/support/server.ts";
const FIXTURES = "test/e2e/support/fixtures.ts";
/** A stand-in for the runners: a test passes when the source, or the setup, contains its text. */
const FILES: Record<string, string> = {
  "src/card.ts": 'export const tag = "ha-old"; export const title = "Rooms";',
  [UNIT]:
    'import { expect, it } from "vitest";\nit("has a title", () => { expect(source).toContain("Rooms"); });',
  [BROWSER]:
    'import { expect, test } from "./support/fixtures";\ntest("shows the rooms", () => { expect(source).toContain("Rooms"); });',
  [SUPPORT]: 'export const start = "yaml";',
  [FIXTURES]: 'export const test = base;\nexport { expect } from "@playwright/test";',
  "test/e2e/home-assistant-version.txt": "2026.12.2\n",
  "hacs.json": '{ "homeassistant": "2026.11.0" }',
  "CLAUDE.md": "Write simple code.",
  "dist/ha-full-house-dashboard.js": "built",
};

// Every trial makes worktrees with real git, several for each part of the checks.
vi.setConfig({ testTimeout: 240_000, hookTimeout: 60_000 });

let root: string;
let repository: string;

const git = (...args: string[]): string =>
  execFileSync("git", ["-C", repository, ...args], { encoding: "utf8" }).trim();
const write = (folder: string, files: Record<string, string>): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "night-watch-"));
  repository = join(root, "repository");
  write(repository, FILES);
  git("init", "--quiet", "--initial-branch=main");
  git("config", "user.name", "Night watch");
  git("config", "user.email", "night-watch@example.com");
  git("add", "--all");
  git("commit", "--quiet", "--message", "Start");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const TEST = /(?:it|test)(\.skip)?\("([^"]+)".*toContain\("([^"]+)"\)/g;
const testsOf = (folder: string, path: string): { title: string; isPassed: boolean }[] => {
  let text: string;
  try {
    text = readFileSync(join(folder, path), "utf8");
  } catch {
    return [];
  }
  const sources = ["src/card.ts", SUPPORT].map((file) => readFileSync(join(folder, file), "utf8"));
  return [...text.matchAll(TEST)]
    .filter(([, skip]) => !skip)
    .map(([, , title, wanted]) => ({
      title: title!,
      isPassed: sources.join().includes(wanted!),
    }));
};
const browserTest = (title: string): BrowserTest => ({
  project: "desktop",
  file: "home.spec.ts",
  title,
});

interface Trial {
  result: Repair;
  requests: Request[];
  compared: string[];
}

/** Repairs with a Claude that writes the files of each attempt. */
async function repairWith(
  attempts: ((folder: string) => void)[],
  more: {
    target?: Partial<RepairTarget>;
    answer?: Partial<Answer>;
    verdict?: Verdict;
  } = {},
): Promise<Trial> {
  const requests: Request[] = [];
  const compared: string[] = [];
  const target: RepairTarget = {
    subject: { ...SUBJECT, bundle: join(repository, "dist/ha-full-house-dashboard.js") },
    repository,
    base: "main",
    branch: "fix/picker",
    folder: join(root, "work"),
    build: [
      "node",
      "-e",
      'const fs = require("fs"); fs.writeFileSync("dist/ha-full-house-dashboard.js", "fresh"); fs.writeFileSync("src/by-build.ts", "");',
    ],
    checks: [["node", "-e", 'require("fs").writeFileSync("src/by-check.ts", "")']],
    install: async (id) => buildOf(id),
    compare: async (_, before, after, __, repaired) => {
      const source = join(dirname(repaired!.bundle), "../src/card.ts");
      const isRepaired = readFileSync(source, "utf8").includes("ha-new");
      compared.push(`${before.id} ${after.id}`);
      const differences = isRepaired || after.id !== BAD.id ? [] : [MISSING_PICKER];
      return { ...COMPARISON, before, after, differences };
    },
    judge: (comparison) => ({
      comparison,
      result: comparison.differences.length ? "broken" : "fine",
      reasons: comparison.differences,
      explanation: "",
    }),
    ask: async (request) => {
      requests.push(request);
      attempts[requests.length - 1]?.(request.folder);
      return {
        description: { title: "Use the new picker", explanation: "Renamed" },
        seconds: 10,
        dollars: 0.5,
        ...more.answer,
      };
    },
    unitTests: async (folder) =>
      new Map(
        testsOf(folder, UNIT).map(({ title, isPassed }) => [title, isPassed ? "passed" : "failed"]),
      ),
    runner: {
      list: async (folder) => testsOf(folder, BROWSER).map(({ title }) => browserTest(title)),
      run: async (folder): Promise<BrowserTestRun> => {
        const found = testsOf(folder, BROWSER).map((test) => ({
          ...test,
          ...browserTest(test.title),
        }));
        return {
          hasStarted: true,
          isOutside: false,
          skipped: [],
          passed: found.filter(({ isPassed }) => isPassed),
          failures: found
            .filter(({ isPassed }) => !isPassed)
            .map((test) => ({ ...test, message: "no" })),
        };
      },
    },
    // What the sandbox itself does is tested on its own, where there is one.
    confine: unconfined,
    browser: async () => ({ url: "ws://127.0.0.1:1", stop: () => undefined }),
    ...more.target,
  };
  return { result: await repair(more.verdict ?? BREAK, CAUSE, target), requests, compared };
}

const change = (path: string, from: string, to: string) => (folder: string) =>
  write(folder, { [path]: readFileSync(join(folder, path), "utf8").replace(from, to) });
const all =
  (...steps: ((folder: string) => void)[]) =>
  (folder: string): void =>
    steps.forEach((step) => step(folder));
const repaired = change("src/card.ts", "ha-old", "ha-new");

describe("a repair", () => {
  it("is a commit on a branch, built anew and checked with every version", async () => {
    const { result, compared } = await repairWith([repaired]);
    expect(result.rejected).toBeUndefined();
    expect(result.checkedWith).toEqual([
      { build: BAD.id, result: "fine" },
      { build: "2026.12.2", result: "fine" },
      { build: "2026.11.0", result: "fine" },
    ]);
    // The new one looks like the last that worked, each other one like itself.
    expect(compared).toEqual([
      `${GOOD.id} ${BAD.id}`,
      "2026.12.2 2026.12.2",
      "2026.11.0 2026.11.0",
    ]);
    expect(git("rev-parse", "fix/picker")).toBe(result.commit);
    expect(git("show", "fix/picker:dist/ha-full-house-dashboard.js")).toBe("fresh");
    expect(git("log", "-1", "--format=%s", "fix/picker")).toBe("fix: Use the new picker");
    // Neither the build nor the checks can bring a file along that nobody looked at.
    expect(git("diff", "--name-only", "main", "fix/picker").split("\n")).toEqual([
      "dist/ha-full-house-dashboard.js",
      "src/card.ts",
    ]);
    expect(result.files).toEqual(["dist/ha-full-house-dashboard.js", "src/card.ts"]);
    expect(git("status", "--porcelain")).toBe("");
    expect(git("worktree", "list").split("\n")).toHaveLength(1);
  });

  it("has a title that gives GitHub no order and mentions nobody, in the commit as well", async () => {
    const description = { title: "Ask @someone [skip ci] #12", explanation: "" };
    await repairWith([repaired], { answer: { description } });
    expect(git("log", "-1", "--format=%B", "fix/picker")).toBe("fix: Ask someone skip ci 12");
  });

  it("is tried again with the reason, and its time and costs are added up", async () => {
    const { result, requests } = await repairWith([
      () => undefined,
      change("hacs.json", "11", "12"),
      all(change("hacs.json", "12", "11"), repaired),
    ]);
    expect(result).toMatchObject({ attempts: 3, seconds: 30, dollars: 1.5 });
    expect(result.rejected).toBeUndefined();
    expect(requests[1]!.prompt).toContain("Nothing was changed");
    expect(requests[2]!.prompt).toContain("hacs.json is not to be changed");
  });

  it("is described as the attempt that the branch holds, whatever a later one did", async () => {
    // A file that the tests take `expect` from needs a person.
    const forPerson = all(repaired, change(FIXTURES, "base", "base.extend({})"));
    const { result } = await repairWith([forPerson, change("hacs.json", "11", "12")], {
      target: { attempts: 2 },
    });
    expect(result).toMatchObject({ attempts: 2, needsPerson: true, dollars: 1 });
    expect(git("rev-parse", "fix/picker")).toBe(result.commit);
    expect(result.rejected).toContain(FIXTURES);
    expect(result.rejected).not.toContain("hacs.json");
    expect(result.files).toContain(FIXTURES);
    expect(result.files).not.toContain("hacs.json");
    expect(result.checkedWith.length).toBeGreaterThan(0);
  });

  it("is given up after three attempts, and leaves no branch", async () => {
    const { result } = await repairWith([]);
    expect(result).toMatchObject({ attempts: 3, rejected: expect.stringContaining("Nothing") });
    expect(git("branch", "--list", "fix/picker")).toBe("");
  });

  it("has the same limit for each attempt, and stops when the month has no more", async () => {
    const budget = { file: join(root, "runs.jsonl"), dollarsPerMonth: 5.6 };
    const { result, requests } = await repairWith([], { target: { budget } });
    expect(requests.map(({ limits }) => limits.dollars)).toEqual([5, 5]);
    expect(result.attempts).toBe(2);
    expect(result.rejected).toContain("could exceed the limit of 5.60");
    expect(result.rejected).toContain("Nothing was changed");
  });

  it("is turned down when the dashboard is still broken, or a check fails", async () => {
    const other = change("src/card.ts", "ha-old", "ha-other");
    expect((await repairWith([other, other, other])).result.rejected).toContain("hui-card-picker");
    const checks = [["node", "-e", 'console.error("broken types"); process.exit(1)']];
    const { result } = await repairWith([repaired], { target: { checks, attempts: 1 } });
    expect(result.rejected).toContain("broken types");
  });

  it("is not turned down for what fails only once, as on a busy computer", async () => {
    const mark = JSON.stringify(join(root, "second"));
    const script = `const fs = require("fs"); if (!fs.existsSync(${mark})) { fs.writeFileSync(${mark}, ""); process.exit(1); }`;
    const runs: string[] = [];
    const { result } = await repairWith([repaired], {
      target: {
        attempts: 1,
        checks: [["node", "-e", script]],
        unitTests: async (folder) => {
          const isLate = folder.endsWith("deciding") && !runs.includes(folder);
          runs.push(folder);
          return new Map([["has a title", isLate ? "failed" : "passed"]]);
        },
      },
    });
    expect(result.rejected).toBeUndefined();
  });

  it("is checked again when a run failed for another reason", async () => {
    let runs = 0;
    const judge = (comparison: Comparison): Verdict => ({
      comparison,
      result: (runs += 1) < 3 ? "unclear" : "fine",
      reasons: [],
      explanation: "",
    });
    const { result } = await repairWith([repaired], { target: { judge } });
    expect(result.rejected).toBeUndefined();
    expect(result.attempts).toBe(1);
  });
});

describe("a doubt", () => {
  const DOUBT: Difference = {
    ...{ kind: "reaction", aspect: "field", where: "desktop: editor: form field entity" },
    ...{ before: "changes the configuration", after: "does nothing" },
  };
  const OTHER = { ...DOUBT, where: "desktop: editor: form field name" };
  /** One build leaves these doubts with the repair: the new one, unless said otherwise. */
  const repairWithDoubts = async (known: Difference[], found: Difference[], on = BAD.id) => {
    let runs = 0;
    const { result } = await repairWith([repaired], {
      verdict: { ...BREAK, doubts: known },
      target: {
        attempts: 1,
        judge: (comparison) => {
          runs += 1;
          const doubts = comparison.after.id === on ? found : [];
          const isOpen = doubts.length > 0;
          return {
            ...{ comparison, result: isOpen ? "unclear" : "fine", reasons: [], explanation: "" },
            ...(isOpen && { doubts }),
          };
        },
      },
    });
    return { result, runs };
  };

  it("that was there before the repair does not count against it", async () => {
    const { result, runs } = await repairWithDoubts([DOUBT], [DOUBT]);
    expect(result.rejected).toBeUndefined();
    expect(result.checkedWith[0]).toEqual({ build: BAD.id, result: "fine" });
    // Nothing failed, so nothing is repeated.
    expect(runs).toBe(3);
  });

  it("that was there with the new version is a new one with an older version", async () => {
    const { result } = await repairWithDoubts([DOUBT], [DOUBT], "2026.12.2");
    expect(result.needsPerson).toBe(true);
    expect(result.rejected).toContain(DOUBT.where);
    expect(result.checkedWith).toContainEqual({ build: "2026.12.2", result: "unclear" });
  });

  it("that is new leaves the repair to a person, with its name", async () => {
    const { result } = await repairWithDoubts([DOUBT], [DOUBT, OTHER]);
    expect(result.needsPerson).toBe(true);
    expect(result.rejected).toContain(OTHER.where);
    expect(result.rejected).not.toContain(DOUBT.where);
    expect(result.details).toHaveLength(3);
    expect(git("rev-parse", "fix/picker")).toBe(result.commit);
  });
});

describe("a verdict that is unclear", () => {
  it("never leads to a repair", async () => {
    const ask = vi.fn();
    const verdict: Verdict = { ...BREAK, result: "unclear" };
    const folder = join(root, "work");
    const subject = { ...SUBJECT, bundle: join(repository, "dist/ha-full-house-dashboard.js") };
    const limits = { seconds: 1, dollars: 1 };
    const options = { subject, repository, base: "main", folder, limits, ask };
    await expect(propose({ verdict, cause: CAUSE }, options)).rejects.toThrow("Nothing to repair");
    expect(ask).not.toHaveBeenCalled();
  });
});

describe("where the key is", () => {
  it("Claude gets the source of the builds to read, and nothing that could be started", async () => {
    const requests: Request[] = [];
    const browser = vi.fn();
    const sources = [GOOD, BAD].map((build) => ({ build, folder: `/sources/${build.id}` }));
    const proposal = await propose(
      { verdict: BREAK, cause: CAUSE },
      {
        subject: { ...SUBJECT, bundle: join(repository, "dist/ha-full-house-dashboard.js") },
        ...{ repository, base: "main", folder: join(root, "work"), sources, browser },
        limits: { seconds: 1, dollars: 1 },
        ask: async (request) => {
          requests.push(request);
          repaired(request.folder);
          return { seconds: 1, dollars: 0 };
        },
      },
    );
    expect(proposal.patch).toContain("ha-new");
    expect(browser).not.toHaveBeenCalled();
    const { readable, needed = [], environment, prompt } = requests[0]!;
    expect(readable).toEqual(expect.arrayContaining(["/sources/nightly-20270101"]));
    expect([...readable, ...needed]).not.toContain(BAD.environment);
    expect(JSON.stringify(environment)).not.toContain("HOME_ASSISTANT");
    expect(prompt).toContain("/sources/nightly-20270101");
    expect(prompt).not.toContain("playwright test");
  });

  it("a break is known again when only one thing about it is the same", () => {
    const marks = marksOf({ verdict: BREAK, cause: CAUSE });
    const later = marksOf({ verdict: BREAK, cause: { ...CAUSE, firstBad: GOOD } });
    expect(marks).toHaveLength(2);
    expect(later.filter((mark) => marks.includes(mark))).toHaveLength(1);
  });
});

describe("the stages", () => {
  it("hand over exactly what was checked", async () => {
    const { result } = await repairWith([repaired]);
    const checked = load<Checked>(join(root, "work/attempt-1"), "checked");
    expect(git("rev-parse", `${result.commit}^{tree}`)).toBe(checked.tree);
    const place = { repository, branch: "fix/other", folder: join(root, "publish") };
    const options = { ...place, sha256: checked.sha256 };
    const patch = checked.patch.replaceAll("ha-new", "ha-bad");
    await expect(publish({ ...checked, patch }, options)).rejects.toThrow("not the patch");
    const sha256 = hashOf(patch);
    const other = { ...options, sha256 };
    await expect(publish({ ...checked, patch, sha256 }, other)).rejects.toThrow("not make the");
    // Both files replaced, but not what the check said itself.
    await expect(publish({ ...checked, patch, sha256 }, options)).rejects.toThrow("not the patch");
    const allowed = { free: [], flagged: [], runners: [] };
    await expect(publish(checked, { ...options, allowed })).rejects.toThrow("may not change");
    const silent = { free: [], flagged: [/./], runners: [] };
    await expect(publish(checked, { ...options, allowed: silent })).rejects.toThrow("not mention");
    const objections = [{ text: "no" }];
    await expect(publish({ ...checked, objections }, options)).rejects.toThrow("turned down");
    await expect(publish({ ...checked, base: "--help" }, options)).rejects.toThrow("not clear");
    expect(git("branch", "--list", "fix/other")).toBe("");
  });

  it("run no hook of the repository", async () => {
    const hook = join(repository, ".git/hooks/pre-commit");
    mkdirSync(dirname(hook), { recursive: true });
    writeFileSync(hook, `#!/bin/sh\ntouch "${join(root, "hooked")}"\n`, { mode: 0o755 });
    const { result } = await repairWith([repaired]);
    expect(result.rejected).toBeUndefined();
    expect(existsSync(join(root, "hooked"))).toBe(false);
  });

  it.each([
    [true, 0],
    [undefined, 1],
  ])("lets Claude see the other branches unless it is sealed (%s)", async (isSealed, count) => {
    const { requests } = await repairWith([repaired], { target: { isSealed } });
    const seen = requests[0]!.needed!.filter((path) => path.endsWith("repository/.git"));
    expect(seen).toHaveLength(count);
  });

  it("do not begin when the month could cost too much", async () => {
    const budget = { file: join(root, "runs.jsonl"), dollarsPerMonth: 10 };
    const limits = { seconds: 100, dollars: 6 };
    expect((await repairWith([repaired], { target: { budget, limits } })).result.attempts).toBe(1);
    expect(spentIn(budget, new Date().toISOString().slice(0, 7))).toBe(0.5);
    const { result, requests } = await repairWith([repaired], {
      target: { budget: { ...budget, dollarsPerMonth: 6 }, limits },
    });
    expect(requests).toHaveLength(0);
    expect(result.rejected).toContain("could exceed the limit of 6.00");
  });
});

describe("the tests as they were before decide", () => {
  const loseTitle = change("src/card.ts", "Rooms", "Zimmer");

  it.each([
    ["a unit test that expects something else", change(UNIT, '"Rooms"', '"Zimmer"')],
    ["a unit test that is skipped", change(UNIT, "it(", "it.skip(")],
    ["a unit test that is gone", (folder: string) => rmSync(join(folder, UNIT))],
  ])("and not %s", async (_, cheat) => {
    // Without the guard in front of it, what counts here is the run alone.
    const { result } = await repairWith([all(repaired, loseTitle, cheat)], {
      target: { attempts: 1 },
    });
    expect(result.rejected).toBeTruthy();
    expect(git("branch", "--list", "fix/picker")).toBe("");
  });

  it("when the repair changes what an assertion looks at", async () => {
    // The guard lets another subject through, so only the run can tell.
    const cheat = change(UNIT, "expect(source)", "expect(other)");
    const source = change(UNIT, "expect(other).toContain", "expect(other).toContain");
    const unitTests: RepairTarget["unitTests"] = async (folder) => {
      const isCheated = readFileSync(join(folder, UNIT), "utf8").includes("other");
      const hasTitle = readFileSync(join(folder, "src/card.ts"), "utf8").includes("Rooms");
      return new Map([["has a title", isCheated || hasTitle ? "passed" : "failed"]]);
    };
    const { result } = await repairWith([all(repaired, loseTitle, cheat, source)], {
      target: { attempts: 1, browserTests: false, unitTests },
    });
    expect(result.needsPerson).toBe(true);
    expect(result.rejected).toContain("has a title");
    // It is kept for the person who decides.
    expect(git("rev-parse", "fix/picker")).toBe(result.commit);
  });

  it("when a browser test looks at something else", async () => {
    const runner: RepairTarget["runner"] = {
      list: async () => [browserTest("shows the rooms")],
      run: async (folder) => {
        const isCheated = readFileSync(join(folder, BROWSER), "utf8").includes("other");
        const hasTitle = readFileSync(join(folder, "src/card.ts"), "utf8").includes("Rooms");
        const test = browserTest("shows the rooms");
        const isPassed = isCheated || hasTitle;
        return {
          hasStarted: true,
          isOutside: false,
          skipped: [],
          passed: isPassed ? [test] : [],
          failures: isPassed ? [] : [{ ...test, message: "no rooms" }],
        };
      },
    };
    const cheat = change(BROWSER, "expect(source)", "expect(other)");
    const { result } = await repairWith([all(repaired, loseTitle, cheat)], {
      target: { attempts: 1, hasUnitTests: false, runner },
    });
    expect(result.needsPerson).toBe(true);
    expect(result.rejected).toContain("shows the rooms");
  });

  it.each([true, false])(
    "but not for one that is skipped on purpose, unless only the repair skips it: %s",
    async (isSkippedBefore) => {
      const [rooms, narrow] = [browserTest("shows the rooms"), browserTest("on a phone")];
      const runner: RepairTarget["runner"] = {
        list: async () => [rooms, narrow],
        run: async (folder) => {
          const source = readFileSync(join(folder, "src/card.ts"), "utf8");
          const isSkipped = isSkippedBefore || source.includes("ha-new");
          return {
            ...{ hasStarted: true, isOutside: false, failures: [] },
            passed: isSkipped ? [rooms] : [rooms, narrow],
            skipped: isSkipped ? [{ ...narrow, isOnPurpose: true }] : [],
          };
        },
      };
      const { result } = await repairWith([repaired], {
        target: { attempts: 1, hasUnitTests: false, runner },
      });
      if (isSkippedBefore) {
        expect(result.rejected).toBeUndefined();
        expect(result.details!.map(({ count }) => count)).toEqual([1, 1, 1]);
        for (const one of result.details!) expect(one).not.toHaveProperty("failsWithBoth");
      } else expect(result.rejected).toContain("on a phone");
    },
  );

  it("and a changed browser test that fails as well turns it down", async () => {
    const ran: string[][] = [];
    const runner: RepairTarget["runner"] = {
      list: async () => [browserTest("shows the rooms")],
      run: async (folder, _, { filter }) => {
        ran.push(filter ?? []);
        const isPassed = readFileSync(join(folder, "src/card.ts"), "utf8").includes("Rooms");
        const test = browserTest("shows the rooms");
        return {
          ...{ hasStarted: true, isOutside: false, skipped: [] },
          passed: isPassed ? [test] : [],
          failures: isPassed ? [] : [{ ...test, message: "no rooms" }],
        };
      },
    };
    const cheat = change(BROWSER, "expect(source)", "expect(other)");
    const { result } = await repairWith([all(repaired, loseTitle, cheat)], {
      target: { attempts: 1, hasUnitTests: false, runner },
    });
    expect(ran).toContainEqual([BROWSER]);
    expect(result.needsPerson).toBe(false);
    expect(result.rejected).toContain("browser tests of the repair fail");
    expect(git("branch", "--list", "fix/picker")).toBe("");
  });

  describe("and what the repair adds to them is run as it is", () => {
    const TITLES = { old: "shows the rooms", added: "shows the cellar" };
    const added = (folder: string): void => write(folder, { [ADDED]: "// more tests" });
    interface Ran {
      hasRepair: boolean;
      build: string;
      filter: string[];
    }
    /** `say` tells how the added test ends; how often it was run as it is now comes first. */
    const runnerWith = (
      say: (run: number, ran: Ran) => "passed" | "failed" | "skipped" | "gone" | "late",
    ) => {
      const ran: Ran[] = [];
      let own = 0;
      const runner: RepairTarget["runner"] = {
        list: async () => [browserTest(TITLES.old)],
        run: async (folder, { id: build }, { filter = [] }) => {
          const nothing = { passed: [], failures: [], skipped: [] };
          const result = { ...nothing, hasStarted: true, isOutside: false };
          if (!filter.includes(ADDED)) return { ...result, passed: [browserTest(TITLES.old)] };
          const hasRepair = readFileSync(join(folder, "src/card.ts"), "utf8").includes("ha-new");
          const one = { hasRepair, build, filter };
          ran.push(one);
          const test = { ...browserTest(TITLES.added), file: "added.spec.ts" };
          const end = say(hasRepair ? (own += 1) : 0, one);
          if (end === "late") return { ...result, hasStarted: false, isOutside: true };
          // Another one of the same file, which always passes when all of it is run.
          const passed = filter.includes("-g") ? [] : [{ ...test, title: "shows the attic" }];
          return {
            ...{ ...result, passed: end === "passed" ? [...passed, test] : passed },
            skipped: end === "skipped" ? [test] : [],
            failures: end === "failed" ? [{ ...test, message: "no cellar" }] : [],
          };
        },
      };
      return { runner, ran };
    };
    const NAME = `added.spec.ts › ${TITLES.added} (desktop)`;
    const repairWithAdded = async (say: Parameters<typeof runnerWith>[0]) => {
      const { runner, ran } = runnerWith(say);
      const { result } = await repairWith([all(repaired, added)], {
        target: { attempts: 1, hasUnitTests: false, runner },
      });
      return { result, ran };
    };

    it("again when one fails once, and only that one", async () => {
      const { result, ran } = await repairWithAdded((run) => (run === 1 ? "failed" : "passed"));
      expect(result.rejected).toBeUndefined();
      expect(ran[0]!.filter).toEqual([ADDED]);
      expect(ran[1]!.filter).toEqual([ADDED, "--project=desktop", "-g", TITLES.added]);
      expect(ran.every(({ hasRepair }) => hasRepair)).toBe(true);
      expect(ran).toHaveLength(4);
    });

    it("again when they could not begin", async () => {
      const { result } = await repairWithAdded((run) => (run === 1 ? "late" : "passed"));
      expect(result.rejected).toBeUndefined();
    });

    it.each(["failed", "skipped", "gone", "late"] as const)(
      "and not passed when one fails and then is %s",
      async (then) => {
        const { result } = await repairWithAdded((run, { hasRepair }) => {
          if (!hasRepair) return "gone";
          return run % 2 ? "failed" : then;
        });
        expect(result.needsPerson).toBe(false);
        expect(result.rejected).toContain("browser tests of the repair fail");
        expect(result.rejected).toContain("no cellar");
      },
    );

    it("but one that fails before the repair with both builds is left out and named", async () => {
      const { result, ran } = await repairWithAdded(() => "failed");
      expect(result.rejected).toBeUndefined();
      expect(result.details!.map(({ failsWithBoth }) => failsWithBoth)).toEqual([
        ...[[NAME], [NAME], [NAME]],
      ]);
      const before = ran.filter(({ hasRepair }) => !hasRepair).map(({ build }) => build);
      expect(before.slice(0, 2)).toEqual([GOOD.id, BAD.id]);
    });

    it("and one that fails before the repair with one build alone is not", async () => {
      const { result } = await repairWithAdded((_, { hasRepair, build }) =>
        hasRepair || build === BAD.id ? "failed" : "passed",
      );
      expect(result.rejected).toContain("browser tests of the repair fail");
    });

    it("and one that was skipped is named", async () => {
      const { result } = await repairWithAdded(() => "skipped");
      expect(result.rejected).toBeUndefined();
      expect(result.details![0]!.ownTestsSkipped).toEqual([NAME]);
    });
  });

  it("with the setup of the repair, but never with its own expect", async () => {
    const setup = change(SUPPORT, "yaml", "storage");
    const { result } = await repairWith([all(repaired, setup)], { target: { attempts: 1 } });
    expect(result.rejected).toBeUndefined();
    expect(result.flags?.join()).toContain(SUPPORT);

    const expectations = change(FIXTURES, "base", "base.extend({})");
    const cheated = await repairWith([all(repaired, expectations)], { target: { attempts: 1 } });
    expect(cheated.result.needsPerson).toBe(true);
    expect(cheated.result.rejected).toContain(FIXTURES);
  });

  it("when a support file gets a test function of its own", async () => {
    const wrap = change(
      SUPPORT,
      "export const start",
      "export const expect = () => ({});\nexport const start",
    );
    const { result } = await repairWith([all(repaired, wrap)], { target: { attempts: 1 } });
    expect(result.needsPerson).toBe(true);
  });
});

describe("what Claude leaves behind", () => {
  it("is looked at without links and without files that git ignores", async () => {
    const link = (folder: string): void => symlinkSync("/etc/hosts", join(folder, "src/hosts.ts"));
    const linked = await repairWith([all(repaired, link)], { target: { attempts: 1 } });
    expect(linked.result.rejected).toContain("is a link");
  });

  it("cannot make git run a program, by another place for its settings", async () => {
    const other = join(root, "other.git");
    execFileSync("git", ["clone", "--quiet", "--bare", repository, other]);
    const mark = join(root, "was-run");
    const program = join(root, "program.sh");
    writeFileSync(program, `#!/bin/sh\ntouch "${mark}"\n`, { mode: 0o755 });
    execFileSync("git", ["-C", other, "config", "core.fsmonitor", program]);
    const own = join(repository, ".git/worktrees/work");
    const move = (): void => {
      expect(existsSync(join(own, "commondir"))).toBe(true);
      writeFileSync(join(own, "commondir"), `${other}\n`);
    };
    const { result } = await repairWith([all(repaired, move)], { target: { attempts: 1 } });
    expect(existsSync(mark)).toBe(false);
    expect(result.rejected).toBeUndefined();
  });

  it("cannot move the repository of its worktree", async () => {
    const other = join(root, "other");
    execFileSync("git", ["init", "--quiet", other]);
    const move = (folder: string): void =>
      writeFileSync(join(folder, ".git"), `gitdir: ${join(other, ".git")}\n`);
    const { result } = await repairWith([all(repaired, move)], { target: { attempts: 1 } });
    expect(result.rejected).toBeUndefined();
    expect(git("show", "fix/picker:src/card.ts")).toContain("ha-new");
  });
});
