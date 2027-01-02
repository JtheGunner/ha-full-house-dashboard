// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { requireSeal, sealOf } from "../../scripts/nightwatch/handover";
import { storePictures } from "../../scripts/nightwatch/pictures";
import { MISSING_PICKER } from "./builds";

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "night-watch-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("what a job hands over", () => {
  const write = (path: string, text: string): void => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  beforeEach(() => {
    write("finding.json", "{}");
    write("pictures/1/before.png", "a");
  });

  it("is known again, whatever else lies there that is not handed over", () => {
    const seal = sealOf(root);
    write("pictures/1/recording.json", "{}");
    write("home-assistant.log", "");
    expect(() => requireSeal(root, seal)).not.toThrow();
  });

  it.each([
    ["changed", "finding.json"],
    ["added", "other.json"],
    ["changed below", "pictures/1/before.png"],
  ])("is refused when something was %s", (_, path) => {
    const seal = sealOf(root);
    write(path, "b");
    expect(() => requireSeal(root, seal)).toThrow("not what the job before left");
  });

  it("holds no links", () => {
    symlinkSync("/etc/hosts", join(root, "other.json"));
    expect(() => sealOf(root)).toThrow("no plain file");
  });
});

describe("the pictures for a pull request", () => {
  const git = async (...args: string[]): Promise<string> =>
    execFileSync("git", ["-C", join(root, "repository"), ...args], {
      encoding: "utf8",
      env: { ...process.env, GIT_INDEX_FILE: join(root, "index") },
    });
  const PNG = Buffer.from("89504e470d0a1a0a00", "hex");
  const reasonWith = (before: string, after: string) => ({
    ...MISSING_PICKER,
    pictures: { before: join(root, before), after: join(root, after) },
  });
  beforeEach(() => {
    execFileSync("git", ["init", "--quiet", join(root, "repository")]);
    mkdirSync(join(root, "pictures"));
    for (const name of ["a.png", "b.png"]) writeFileSync(join(root, "pictures", name), PNG);
    writeFileSync(join(root, "pictures/text.png"), "<script>");
    writeFileSync(join(root, "secret.png"), PNG);
    symlinkSync(join(root, "secret.png"), join(root, "pictures/link.png"));
  });

  it("are a commit without a past that holds them alone", async () => {
    const reasons = [reasonWith("pictures/a.png", "pictures/b.png")];
    const stored = await storePictures(git, { reasons }, join(root, "pictures"));
    expect([...stored!.names.values()]).toEqual(["1.png", "2.png"]);
    expect((await git("ls-tree", "--name-only", stored!.commit)).trim()).toBe("1.png\n2.png");
    expect((await git("rev-list", "--count", stored!.commit)).trim()).toBe("1");
  });

  it.each(["pictures/text.png", "pictures/link.png", "secret.png", "pictures/none.png"])(
    "are left out when one is %s",
    async (path) => {
      const reasons = [reasonWith("pictures/a.png", path)];
      expect(await storePictures(git, { reasons }, join(root, "pictures"))).toBeUndefined();
    },
  );
});
