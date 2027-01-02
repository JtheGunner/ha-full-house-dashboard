import { describe, expect, it } from "vitest";
import { findRelations } from "./find";
import type { Change, Recording } from "./types";

const MINUTE = 60_000;

/** On for some seconds, so often within each of the visits, which come every hour. */
function visits(count: number, parts: number, seconds: number, gap: number): Change[] {
  return Array.from({ length: count }, (_, visit) =>
    Array.from({ length: parts }, (__, part): Change[] => {
      const at = visit * 60 * MINUTE + part * gap * 1000;
      return [
        [at, 1],
        [at + seconds * 1000, 0],
      ];
    }).flat(),
  ).flat();
}

const recordingOf = (values: Record<string, Change[]>, device: string | null = "d"): Recording => ({
  start: 0,
  end: 48 * 60 * MINUTE,
  entities: Object.keys(values).map((id) => ({ id, kind: "occupancy", device, area: null })),
  history: values,
});
const resultsIn = (recording: Recording) =>
  findRelations(recording).filter(({ relation }) => relation === "result");

const MOVING = visits(30, 4, 10, 60);
const STILL = visits(30, 3, 40, 70);
const RESULT = visits(30, 1, 300, 0);

describe("the result of a presence sensor", () => {
  it("is the value that covers all others and goes on least often", () => {
    const found = resultsIn(recordingOf({ e1: MOVING, e2: RESULT, e3: STILL }));
    expect(found).toEqual([{ relation: "result", a: "e2", b: "d", confidence: 1, shown: true }]);
  });

  it("stays open between two values that are alike", () => {
    const found = resultsIn(recordingOf({ e1: RESULT, e2: RESULT, e3: MOVING }));
    expect(found.filter(({ shown }) => shown)).toEqual([]);
  });

  it("stays open when another value is on without it", () => {
    const elsewhere = visits(30, 2, 60, 600);
    const found = resultsIn(recordingOf({ e1: RESULT, e2: elsewhere }));
    expect(found.filter(({ shown }) => shown)).toEqual([]);
  });

  it("stays open while little has happened", () => {
    const found = resultsIn(recordingOf({ e1: visits(5, 4, 10, 60), e2: visits(5, 1, 300, 0) }));
    expect(found.filter(({ shown }) => shown)).toEqual([]);
  });

  it("is not looked for across devices or where there is only one value", () => {
    expect(resultsIn(recordingOf({ e1: MOVING, e2: RESULT }, null))).toEqual([]);
    expect(resultsIn(recordingOf({ e1: RESULT }))).toEqual([]);
  });
});
