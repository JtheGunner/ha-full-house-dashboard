// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { judge } from "../../scripts/nightwatch/judge";
import { record } from "../../scripts/nightwatch/record";
import type { Recording } from "../../scripts/nightwatch/recording";
import { compare } from "../../scripts/nightwatch/watch";
import { build, item, recording } from "./recordings";

vi.mock("../../scripts/nightwatch/record", () => ({ record: vi.fn() }));

const [BEFORE, AFTER] = [build("2026.12.2"), build("nightly-20270101")];
const SUBJECT = { name: "a-card", bundle: "/a.js", dashboard: { views: [] } };
const TITLE = "a-card>ha-card>span.title";
const LABEL = "a-card>ha-card>span.label";
const good = recording([item(TITLE), item(LABEL)]);
const broken = recording([item(TITLE)]);
const other = recording([item(LABEL)]);
const failed = recording([], { failures: ["Home Assistant did not start"] });

describe("what is watched", () => {
  let folder: string;
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "night-watch-"));
  });
  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  /** The verdict when the new build shows this in one round after the other. */
  const watch = async (...rounds: Recording[]) => {
    let round = 0;
    vi.mocked(record).mockImplementation(async (_, { id }, to) => {
      mkdirSync(to, { recursive: true });
      if (id === BEFORE.id) return good;
      const shown = rounds[(round += 1) - 1];
      if (!shown) throw new Error("One round too many");
      return shown;
    });
    const { result } = judge(await compare(SUBJECT, BEFORE, AFTER, folder));
    return { result, rounds: round };
  };

  it.each<[string, Recording[], string]>([
    ["is the same", [good], "fine"],
    ["is broken twice", [broken, broken], "broken"],
    ["is broken only once", [broken, good], "fine"],
    ["is broken in two ways, each once", [broken, other], "fine"],
    ["failed, and is the same then", [failed, good], "fine"],
    // The one that failed shows nothing, so that it takes a third to see it twice.
    ["failed, and is broken twice then", [failed, broken, broken], "broken"],
    ["failed, and is broken only once then", [failed, broken, good], "fine"],
    ["is broken, failed, and is broken again", [broken, failed, broken], "broken"],
    ["failed twice", [failed, failed], "unclear"],
    ["failed twice around a break", [failed, broken, failed], "unclear"],
  ])("counts only when it is seen twice: %s", async (_, rounds, expected) => {
    expect(await watch(...rounds)).toEqual({ result: expected, rounds: rounds.length });
  });
});
