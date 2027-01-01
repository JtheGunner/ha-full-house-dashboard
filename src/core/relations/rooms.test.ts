import { describe, expect, it } from "vitest";
import { findRelations } from "./find";
import type { Change, Recording } from "./types";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** On for a minute, 30 times in the first day, each time so much after the full half hour. */
const seen = (after: number): Change[] =>
  Array.from({ length: 30 }, (_, turn): Change[] => [
    [turn * 30 * MINUTE + after, 1],
    [turn * 30 * MINUTE + after + MINUTE, 0],
  ]).flat();

const roomsIn = (history: Record<string, Change[]>) => {
  const recording: Recording = {
    start: 0,
    end: 7 * DAY,
    entities: Object.keys(history).map((id) => ({ id, kind: "motion", device: id, area: null })),
    history,
  };
  return findRelations(recording).filter(({ shown }) => shown);
};

describe("motion sensors of one room", () => {
  it("are those that see somebody at the same time", () => {
    const found = roomsIn({ e1: seen(0), e2: seen(5_000), e3: seen(10 * MINUTE) });
    expect(found.map(({ a, b }) => [a, b])).toEqual([
      ["e1", "e2"],
      ["e2", "e1"],
    ]);
  });

  it("are not two that hang since the same night", () => {
    const hanging: Change = [2 * DAY, 1];
    expect(roomsIn({ e1: [...seen(0), hanging], e2: [...seen(10 * MINUTE), hanging] })).toEqual([]);
  });
});
