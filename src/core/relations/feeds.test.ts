import { describe, expect, it } from "vitest";
import { findRelations } from "./find";
import { UNKNOWN } from "./recording";
import type { Change, Recording } from "./types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const TURNS = 12;

/** A wall switch that is on for two hours out of six. */
const SWITCH: Change[] = Array.from({ length: TURNS }, (_, turn): Change[] => [
  [turn * 6 * HOUR, 1],
  [turn * 6 * HOUR + 2 * HOUR, 0],
]).flat();

/** A lamp that has power only then: it returns after a moment and is missed after ten minutes. */
const fedLamp = (returnsAfter = 400): Change[] =>
  Array.from({ length: TURNS }, (_, turn): Change[] => [
    [turn * 6 * HOUR + returnsAfter, 1],
    [turn * 6 * HOUR + 2 * HOUR + 10 * MINUTE, UNKNOWN],
  ]).flat();

const later = (changes: Change[], by: number): Change[] =>
  changes.map(([at, value]): Change => [at + by, value]);

function feedsIn(history: Record<string, Change[]>, devices: Record<string, string> = {}) {
  const recording: Recording = {
    start: 0,
    end: TURNS * 6 * HOUR,
    entities: Object.keys(history).map((id) => ({
      id,
      kind: id.startsWith("s") ? "switch" : "light",
      device: devices[id] ?? id,
      area: null,
    })),
    history,
  };
  return findRelations(recording).filter(({ relation }) => relation === "feeds");
}
const shown = (feeds: ReturnType<typeof feedsIn>) =>
  feeds.filter((feed) => feed.shown).map(({ a, b }) => `${a} ${b}`);

describe("the switch that feeds a smart lamp", () => {
  it("is the one with which the lamp vanishes and returns", () => {
    expect(shown(feedsIn({ s1: SWITCH, l1: fedLamp() }))).toEqual(["s1 l1"]);
  });

  it("is found at whatever time of the day the week begins", () => {
    for (let hour = 0; hour < 6; hour += 1) {
      const from = 5 * 6 * HOUR + hour * HOUR;
      const cut = (changes: Change[]): Change[] => {
        const before = changes.filter(([at]) => at < from).at(-1)!;
        return later([[from, before[1]], ...changes.filter(([at]) => at >= from)], -from);
      };
      expect(shown(feedsIn({ s1: cut(SWITCH), l1: cut(fedLamp()) }))).toEqual(["s1 l1"]);
    }
  });

  it("is told from one that goes off at the same times but on later", () => {
    const feeds = feedsIn({ s1: later(SWITCH, -20 * MINUTE), s2: SWITCH, l1: fedLamp() });
    expect(shown(feeds)).toEqual(["s2 l1"]);
  });

  it("stays open between two that are always used together", () => {
    expect(shown(feedsIn({ s1: SWITCH, s2: later(SWITCH, 200), l1: fedLamp() }))).toEqual([]);
  });

  it("is not one while which is off the lamp still answers", () => {
    const answering = fedLamp().filter(([, value]) => !Number.isNaN(value));
    const withOutages = [...answering, ...later(SWITCH.slice(0, 12), 3 * HOUR)].sort(
      ([a], [b]) => a - b,
    );
    expect(shown(feedsIn({ s1: SWITCH, l1: withOutages }))).toEqual([]);
  });

  it("is not one that is on while the lamp is gone", () => {
    expect(shown(feedsIn({ s1: later(SWITCH, 3 * HOUR), l1: fedLamp() }))).toEqual([]);
  });

  it("is not concluded from a lamp that never returns with it", () => {
    expect(shown(feedsIn({ s1: SWITCH, l1: fedLamp(5 * MINUTE) }))).toEqual([]);
  });

  it("is never the lamp's own device", () => {
    expect(feedsIn({ s1: SWITCH, l1: fedLamp() }, { s1: "d", l1: "d" })).toEqual([]);
  });
});
