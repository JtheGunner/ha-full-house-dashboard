import { describe, expect, it } from "vitest";
import { findRelations } from "./find";
import type { Change, Recording } from "./types";

const MINUTE = 60_000;

/** A lamp that is switched every ten minutes, and two light sensors of which only one sees it. */
function recordingWith(gap: boolean): Recording {
  const lamp: Change[] = [[0, 0]];
  const near: Change[] = [[0, 10]];
  const far: Change[] = [[0, 10]];
  for (let turn = 1; turn <= 40; turn += 1) {
    const at = turn * 10 * MINUTE;
    lamp.push([at, turn % 2]);
    near.push([at + 2_000, turn % 2 ? 60 : 10]);
    far.push([at + 5 * MINUTE, turn % 2 ? 11 : 10]);
    // The connection is lost and comes back, which nobody has switched.
    if (gap) lamp.push([at + 3 * MINUTE, Number.NaN], [at + 4 * MINUTE, turn % 2]);
  }
  const entity = (id: string, kind: "light" | "illuminance") => ({
    id,
    kind,
    device: id,
    area: null,
  });
  return {
    start: 0,
    end: 420 * MINUTE,
    entities: [entity("e1", "light"), entity("e2", "illuminance"), entity("e3", "illuminance")],
    history: { e1: lamp, e2: near, e3: far },
  };
}

describe("the room of a lamp", () => {
  it("is that of the light sensor that sees it go on and off", () => {
    expect(findRelations(recordingWith(false))).toEqual([
      { relation: "same_room", a: "e1", b: "e2", confidence: 1, shown: true },
    ]);
  });

  it("does not take a lost connection for a switching", () => {
    expect(findRelations(recordingWith(true))).toEqual(findRelations(recordingWith(false)));
  });
});
