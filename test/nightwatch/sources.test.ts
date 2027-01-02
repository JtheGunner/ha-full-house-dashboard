// @vitest-environment node
import { describe, expect, it } from "vitest";
import { parseArtifacts, parseReleases, parseRuns } from "../../scripts/nightwatch/sources";
import { UnavailableError } from "../../scripts/nightwatch/unavailable";
import { fixture } from "./fake-commands";

const CORE = "home-assistant/core";
const FRONTEND = "home-assistant/frontend";

type Entry = Record<string, unknown>;

/** The recorded answer, with the first entry of its list changed. */
function changed(name: string, key: string, change: Entry): Entry[] {
  const [page] = fixture(name) as [Record<string, Entry[]>];
  const [first, ...others] = page[key]!;
  return [{ [key]: [{ ...first, ...change }, ...others] }];
}

describe("parseReleases", () => {
  it("names each release and beta once, the oldest first", () => {
    const versions = parseReleases(fixture("pypi")).map(({ version }) => version);
    expect(versions).toEqual(["2026.12.3", "2026.12.4", "2027.1.0b0"]);
  });

  it("leaves out a release that was withdrawn", () => {
    const answer = fixture("pypi") as { files: Entry[] };
    const files = answer.files.map((file) => ({ ...file, yanked: "broken" }));
    expect(parseReleases({ files })).toEqual([]);
  });

  it.each([null, {}, { files: "none" }, { files: [{}] }])("turns down %j", (answer) => {
    expect(() => parseReleases(answer)).toThrow(UnavailableError);
  });
});

describe("parseRuns", () => {
  it("returns the own builds, the oldest first", () => {
    const runs = parseRuns(fixture("frontend-runs"), FRONTEND);
    expect(runs.map(({ created }) => created.slice(8, 10))).toEqual(["20", "21", "22", "23"]);
  });

  it.each([
    ["a pull request of a fork with the branch dev", "pull_request", "someone/frontend"],
    ["a pull request that runs with the rights of the target", "pull_request_target", FRONTEND],
    ["a pull request of the repository itself", "pull_request", FRONTEND],
    ["a fork that claims another event", "schedule", "someone/frontend"],
  ])("never accepts %s", (_, event, full_name) => {
    const pages = changed("frontend-runs", "workflow_runs", {
      event,
      head_repository: { full_name },
    });
    expect(parseRuns(pages, FRONTEND)).toHaveLength(3);
  });

  it("does not accept a run without a known origin or of another branch", () => {
    for (const change of [{ head_repository: null }, { head_branch: "master" }]) {
      const pages = changed("frontend-runs", "workflow_runs", change);
      expect(parseRuns(pages, FRONTEND)).toHaveLength(3);
    }
  });

  it("accepts a build a maintainer started", () => {
    const pages = changed("frontend-runs", "workflow_runs", { event: "workflow_dispatch" });
    expect(parseRuns(pages, FRONTEND)).toHaveLength(4);
  });

  it("turns down a commit that is none", () => {
    const pages = changed("core-runs", "workflow_runs", { head_sha: "../../other" });
    expect(() => parseRuns(pages, CORE)).toThrow(UnavailableError);
  });
});

describe("parseArtifacts", () => {
  const run = { id: 7, repository_id: 1, head_repository_id: 1 };

  it("leaves out what is expired", () => {
    const all = parseArtifacts(fixture("core-artifacts"), CORE).size;
    const pages = changed("core-artifacts", "artifacts", { expired: true });
    expect(parseArtifacts(pages, CORE).size).toBe(all - 1);
  });

  it("leaves out what a fork made", () => {
    const workflow_run = { ...run, head_repository_id: 2 };
    const pages = changed("core-artifacts", "artifacts", { workflow_run });
    expect(parseArtifacts(pages, CORE).has(7)).toBe(false);
  });

  it("turns down what cannot be checked", () => {
    for (const change of [{ digest: null }, { workflow_run: { id: 7 } }]) {
      const pages = changed("core-artifacts", "artifacts", change);
      expect(() => parseArtifacts(pages, CORE)).toThrow(UnavailableError);
    }
  });
});
