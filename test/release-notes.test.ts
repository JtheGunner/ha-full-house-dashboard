import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { version } from "../package.json";
import { releaseNotes } from "../scripts/release-notes";

const changelog = `# Changelog

## [Unreleased]

## [0.2.0] - 2026-02-01

### Added

- Something new

## [0.1.0] - 2026-01-01

- The first one
`;

describe("the notes of a release", () => {
  it("are the section of its version", () => {
    expect(releaseNotes(changelog, "v0.2.0")).toBe("### Added\n\n- Something new");
    expect(releaseNotes(changelog, "v0.1.0")).toBe("- The first one");
  });

  it("are missing for an unknown version or an empty section", () => {
    expect(() => releaseNotes(changelog, "v0.3.0")).toThrow("0.3.0");
    expect(() =>
      releaseNotes("## [0.4.0] - 2026-03-01\n\n## [0.1.0]\n\n- Old", "v0.4.0"),
    ).toThrow();
  });

  it("exist for the version in package.json", () => {
    expect(releaseNotes(readFileSync("CHANGELOG.md", "utf8"), version)).not.toBe("");
  });

  it("are printed the way the release workflow asks for them", () => {
    const run = (tag: string) =>
      spawnSync("node", ["scripts/release-notes.ts", tag], { encoding: "utf8" });
    const known = run(`v${version}`);
    expect(known.status).toBe(0);
    expect(known.stdout.trim()).toBe(
      releaseNotes(readFileSync("CHANGELOG.md", "utf8"), `v${version}`),
    );
    const unknown = run("v999.0.0");
    expect(unknown.status).not.toBe(0);
    expect(unknown.stdout).toBe("");
  });
});
