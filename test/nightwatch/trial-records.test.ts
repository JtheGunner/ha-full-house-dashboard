// @vitest-environment node
import { describe, expect, it } from "vitest";
import { lineOf } from "../../scripts/nightwatch/budget";
import { madeUpNight } from "../../scripts/nightwatch/trial/finding";
import { problemsWithRecords } from "../../scripts/nightwatch/trial/records";
import { archiveOf } from "./fake-github";

const NOW = new Date("2027-01-02T12:00:00Z");
const NIGHT = JSON.stringify(madeUpNight("2026.12.2", "nightly-20270102", NOW));
const COSTS = lineOf({
  ...{ id: "a", at: NOW.toISOString(), dollars: 0.05, what: "a trial" },
  marks: ["0123456789abcdef"],
});

describe("the records of a trial", () => {
  const problems = ({ night = NIGHT, costs = COSTS, log = (text: string): string => text }) => {
    const files = [
      { id: 1, name: "night", job: "watch", word: "record", ...archiveOf("night.json", night) },
      ...[{ id: 2, name: "night-watch-costs", job: "propose", word: "costs" }].map((one) => ({
        ...one,
        ...archiveOf("runs.jsonl", costs),
      })),
    ];
    const steps = ["record", "costs"].map((name) => ({
      ...{ name: `Hand over the ${name}`, conclusion: "success" },
    }));
    const answers: Record<string, string | Buffer> = {
      "/jobs?": JSON.stringify({ jobs: files.map(({ id, job }) => ({ id, name: job, steps })) }),
      "/artifacts?": JSON.stringify({
        artifacts: files.map(({ id, name, hash }) => ({
          ...{ id, name, expired: false, digest: `sha256:${hash}`, workflow_run: { id: 9 } },
        })),
      }),
      ...Object.fromEntries(
        files.flatMap(({ id, word, hash, archive }) => [
          [`jobs/${id}/logs`, log(`2027-01-02T12:00:00Z night-watch-${word} ${hash}\n`)],
          [`artifacts/${id}/zip`, archive],
        ]),
      ),
    };
    return problemsWithRecords({
      ...{ repository: "a/b", runId: 9, now: NOW },
      api: (path) => Buffer.from(Object.entries(answers).find(([part]) => path.includes(part))![1]),
    });
  };

  it("are read from the logs as the next night would", () => {
    expect(problems({})).toEqual([]);
  });

  it("are a problem when they cannot be", () => {
    const both = [expect.stringContaining("night"), expect.stringContaining("night-watch-costs")];
    expect(problems({ log: () => "" })).toEqual(both);
    expect(problems({ night: "{}", costs: "{}" })).toEqual(both);
    // The run has spent something, as it was made to.
    expect(problems({ costs: "" })).toEqual([both[1]]);
  });
});
