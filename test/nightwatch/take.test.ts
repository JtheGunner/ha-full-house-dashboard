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
  let from: { proposal: string; costs: string };
  let to: { proposal: string; costs: string };
  beforeEach(() => {
    root = realpathSync(mkdtempSync(join(tmpdir(), "night-watch-")));
    from = { proposal: join(root, "claude/proposal"), costs: join(root, "claude/costs") };
    to = { proposal: join(root, "proposal"), costs: join(root, "costs") };
    for (const folder of [from.proposal, from.costs, to.costs])
      mkdirSync(folder, { recursive: true });
    writeFileSync(join(from.proposal, "proposal.json"), "{}");
    writeFileSync(join(from.proposal, "proposal.patch"), "a patch");
    writeFileSync(join(to.costs, "runs.jsonl"), EARLIER);
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));
  const take = (added: string | undefined, spent = 2): string => {
    if (added !== undefined) writeFileSync(join(from.costs, "runs.jsonl"), added);
    takeFrom({ from, to, spent, marks: MARKS, now });
    return readFileSync(join(to.costs, "runs.jsonl"), "utf8");
  };

  it("is the proposal, and a record of the costs that the proxy agrees with", () => {
    const record = EARLIER + line({ dollars: 5 }) + line();
    expect(take(record)).toBe(record);
    expect(readFileSync(join(to.proposal, "proposal.patch"), "utf8")).toBe("a patch");
    expect(readFileSync(join(to.proposal, "proposal.json"), "utf8")).toBe("{}");
  });

  it("is the record alone when Claude left no proposal, and the old one when nothing was spent", () => {
    rmSync(from.proposal, { recursive: true });
    expect(take(undefined, 0)).toBe(EARLIER);
    expect(take(EARLIER, 0)).toBe(EARLIER);
    expect(existsSync(join(to.proposal, "proposal.json"))).toBe(false);
  });

  it.each<[string, string | undefined, number?]>([
    ["names less than was spent", EARLIER + line({ dollars: 0.1 })],
    ["names less in its last line", EARLIER + line({ dollars: 5 }) + line({ dollars: 0 })],
    ["names nothing", EARLIER],
    ["is missing", undefined],
    ["forgets what was before", line()],
    ["changes what was before", EARLIER.replace('"dollars":1', '"dollars":0') + line()],
    ["changes what was before afterwards", EARLIER + line({ id: "old", dollars: 2 })],
    ["is about another break", EARLIER + line({ marks: ["d".repeat(16)] })],
    ["is about a part of the break", EARLIER + line({ marks: MARKS.slice(0, 1) })],
    ["is about more than the break", EARLIER + line({ marks: [...MARKS, ...MARKS] })],
    ["has one mark that is made of all", EARLIER + line({ marks: [MARKS.join()] })],
    ["is of another month", EARLIER + line({ at: "2027-01-10T03:30:00.000Z" })],
    ["names two runs", EARLIER + line() + line({ id: "other" })],
    ["is not understood", `${EARLIER}{}\n`],
  ])("is nothing at all when the record %s", (_, record, spent) => {
    expect(() => take(record, spent)).toThrow();
    expect(readFileSync(join(to.costs, "runs.jsonl"), "utf8")).toBe(EARLIER);
    expect(existsSync(to.proposal)).toBe(false);
  });

  it("is no link, which would lead to a file that only the other user can read", () => {
    const secret = join(root, "secret");
    writeFileSync(secret, "KEY");
    const patch = join(from.proposal, "proposal.patch");
    for (const link of [symlinkSync, linkSync]) {
      rmSync(patch);
      link(secret, patch);
      expect(() => take(EARLIER + line())).toThrow("proposal.patch");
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
