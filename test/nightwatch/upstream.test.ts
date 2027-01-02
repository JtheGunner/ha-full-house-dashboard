import { describe, expect, it } from "vitest";
import type { CommandResult, Run } from "../../scripts/nightwatch/command";
import {
  likelyCommits,
  partsNamedIn,
  partsUsedIn,
  rank,
  upstreamIn,
  type Commit,
} from "../../scripts/nightwatch/upstream";
import { buildOf, MISSING_PICKER } from "./builds";

const commit = (title: string, ...files: string[]): Commit => ({
  repository: "home-assistant/frontend",
  sha: title,
  title,
  files,
});

describe("commits are ranked", () => {
  const picker = commit("Lazy load it", "src/panels/lovelace/hui-card-picker.ts");
  const form = commit("Tidy the form", "src/components/ha-form/ha-form.ts");
  const text = commit("Update hui-card-picker texts", "src/translations/en.json");
  const other = commit("Fix the map", "src/panels/map/ha-panel-map.ts");
  const parts = { named: ["hui-card-picker"], used: ["ha-form"] };

  it("by the parts that the differences name, then by what the card uses", () => {
    expect(rank([other, text, form, picker], parts)).toMatchObject([
      { ...picker, isLikely: true },
      { ...form, isLikely: true },
      { ...other, isLikely: false },
      { ...text, isLikely: false },
    ]);
  });

  it("by what they take away", async () => {
    const upstream = {
      commits: async () => [form, other],
      patch: async ({ sha }: Commit) => (sha === other.sha ? "-import hui-card-picker" : ""),
    };
    const between = { from: buildOf("nightly-20261230"), to: buildOf("nightly-20270101") };
    expect(await likelyCommits(upstream, "frontend", between, parts)).toMatchObject([other, form]);
  });
});

describe("parts of Home Assistant", () => {
  it("are read from the differences without common words and our own elements", () => {
    const own = { ...MISSING_PICKER, where: "fh-popup-editor calls light.turn_on" };
    const names = partsNamedIn([MISSING_PICKER, own], ["fh-"]);
    expect(names).toEqual(expect.arrayContaining(["hui-card-picker", "light.turn_on", "turn_on"]));
    expect(names).not.toContain("fh-popup-editor");
    expect(names).not.toContain("the");
  });

  it("are read from a built file", () => {
    const bundle = 'html`<ha-form></ha-form>`;call({type:"lovelace/config"});"fh-room-card"';
    expect(partsUsedIn(bundle)).toEqual(["ha-form", "lovelace/config"]);
  });
});

describe("the source of Home Assistant", () => {
  const answer = (stdout: string): CommandResult => ({
    code: 0,
    stdout,
    stderr: "",
    isTimedOut: false,
  });

  it("is read between tags for releases, and between days for nights without a commit", async () => {
    const commands: string[] = [];
    const run: Run = async (command) => {
      commands.push(command.join(" "));
      if (command.includes("rev-list")) return answer("from-the-night\n");
      return answer("\u0001abc\u0002A title\u0002\n\nsrc/a.ts\nsrc/b.ts\n");
    };
    const upstream = upstreamIn("/nowhere", run);
    const release = { ...buildOf("2026.12.2"), frontend: { version: "20261125.5" } };
    const night = buildOf("nightly-20270101");
    expect(await upstream.commits("frontend", release, night)).toEqual([
      { ...commit("A title", "src/a.ts", "src/b.ts"), sha: "abc" },
    ]);
    expect(commands.at(-1)).toContain("refs/tags/20261125.5..from-the-night");
    expect(commands.join("\n")).toContain("--before=2027-01-01T06:00:00Z");
    await upstream.commits("core", release, night);
    expect(commands.at(-1)).toContain("refs/tags/2026.12.2..core-nightly-20270101");
  });
});
