// @vitest-environment node
import {
  cpSync,
  existsSync,
  linkSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readRecord } from "../../scripts/nightwatch/budget";
import { takeFrom } from "../../scripts/nightwatch/take";

const now = new Date("2027-02-10T04:00:00Z");
const MARKS = ["a".repeat(16), "b".repeat(16)];
const line = (change: object = {}): string =>
  `${JSON.stringify({ id: "new", at: "2027-02-10T03:30:00.000Z", dollars: 2, what: "x", marks: MARKS, ...change })}\n`;
const EARLIER = line({
  id: "old",
  at: "2027-02-03T04:00:00.000Z",
  dollars: 1,
  marks: ["c".repeat(16)],
});

describe("what is taken from the user that Claude works as", () => {
  let root: string;
  let to: { proposal: string; costs: string };
  let from: string;
  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "night-watch-")));
    from = join(root, "claude/proposal");
    to = { proposal: join(root, "proposal"), costs: join(root, "costs") };
    for (const folder of [from, to.costs]) mkdirSync(folder, { recursive: true });
    writeFileSync(join(from, "proposal.json"), "{}");
    writeFileSync(join(from, "proposal.patch"), "a patch");
    writeFileSync(join(to.costs, "runs.jsonl"), EARLIER);
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));
  const record = (): string => readFileSync(join(to.costs, "runs.jsonl"), "utf8");
  const take = (spent = 2): void =>
    takeFrom({ from, to, spent, what: "a card with a build", marks: MARKS, now });

  it("is the proposal, while the costs are written down from what the proxy says", () => {
    take();
    expect(readFileSync(join(to.proposal, "proposal.patch"), "utf8")).toBe("a patch");
    expect(readFileSync(join(to.proposal, "proposal.json"), "utf8")).toBe("{}");
    expect(record().startsWith(EARLIER)).toBe(true);
    const [, added, ...more] = readRecord(record(), now);
    expect(more).toEqual([]);
    expect(added).toMatchObject({
      ...{ at: now.toISOString(), dollars: 2, what: "a card with a build", marks: MARKS },
    });
    expect(added!.id).not.toBe("old");
  });

  it("is nothing of what its user says about the costs", () => {
    mkdirSync(join(root, "claude/costs"));
    writeFileSync(join(root, "claude/costs/runs.jsonl"), line({ dollars: 0 }));
    take(4);
    expect(readRecord(record(), now).map(({ dollars }) => dollars)).toEqual([1, 4]);
  });

  it("is no attempt when nothing was spent, and no proposal when there is none", () => {
    rmSync(from, { recursive: true });
    take(0);
    expect(record()).toBe(EARLIER);
    expect(existsSync(to.proposal)).toBe(false);
  });

  it.each([5.02, -1, NaN, Infinity])("is nothing when the proxy says %d dollars", (spent) => {
    expect(() => take(spent)).toThrow("cannot be");
    expect(record()).toBe(EARLIER);
    expect(existsSync(to.proposal)).toBe(false);
  });

  it("is no link, which would lead to a file that only the other user can read", () => {
    const secret = join(root, "secret");
    writeFileSync(secret, "KEY");
    const patch = join(from, "proposal.patch");
    for (const link of [symlinkSync, linkSync]) {
      rmSync(patch);
      link(secret, patch);
      expect(() => take()).toThrow("proposal.patch");
      expect(existsSync(to.proposal)).toBe(false);
    }
  });
});

describe("the stages that run after Claude", () => {
  it("need nothing but our own programs, as no package lies where only root can write", () => {
    const folder = mkdtempSync(join(tmpdir(), "night-watch-"));
    try {
      const own = join(import.meta.dirname, "../../scripts/nightwatch");
      cpSync(own, join(folder, "scripts"), {
        recursive: true,
        filter: (path) => !path.includes("node_modules"),
      });
      writeFileSync(join(folder, "package.json"), '{"type":"module"}');
      const text = readFileSync(join(own, "stage.ts"), "utf8");
      const needed = ["take", "scan"].flatMap((name) => {
        const [body = ""] = new RegExp(`async ${name}\\(.*?\\n  \\},`, "s").exec(text) ?? [];
        return [...body.matchAll(/import\("\.\/(.+?)"\)/g)].map(([, file]) => file!);
      });
      expect(needed).toContain("take.ts");
      expect(needed).toContain("key-scan.ts");
      const code = ["stage.ts", ...needed].map((file) => `await import("./scripts/${file}");`);
      execFileSync(process.execPath, ["--input-type=module", "--eval", code.join("")], {
        cwd: folder,
        stdio: "pipe",
      });
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 60_000);
});
