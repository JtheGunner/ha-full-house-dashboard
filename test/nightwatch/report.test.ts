import { describe, expect, it } from "vitest";
import { basesFor, describeNight } from "../../scripts/nightwatch/report";
import type { NightRecord, RecordedNight } from "../../scripts/nightwatch/types";

const PINNED = "2026.12.2";
const nightly = (day: number): string => `nightly-202701${String(day).padStart(2, "0")}`;
const startOf = (day: number): string => `2027-01-${String(day).padStart(2, "0")}T05:00:00.000Z`;
const night = (day: number, before: string, changes: Partial<RecordedNight> = {}) => ({
  ...{ started: startOf(day), counts: true, isAlarm: false, result: "fine" as const },
  builds: { before, after: nightly(day) },
  ...changes,
});
const ALARM = { isAlarm: true, result: "broken" as const };
const basesOn = (day: number, nights: RecordedNight[]): string[] =>
  basesFor(nights, PINNED, new Date(startOf(day)));

describe("the build that the next one is compared with", () => {
  it("is the pinned release as long as no night was fine", () => {
    expect(basesOn(2, [])).toEqual([PINNED]);
    const lost = night(1, PINNED, { counts: false });
    const doubtful = night(1, PINNED, { result: "unclear" });
    for (const one of [lost, doubtful]) expect(basesOn(2, [one])).toEqual([PINNED]);
  });

  it("is the newest one that was fine, then older ones, and the pinned release at last", () => {
    const nights = [
      night(1, PINNED),
      night(2, nightly(1)),
      night(3, nightly(2), { counts: false }),
    ];
    expect(basesOn(4, nights)).toEqual([nightly(2), nightly(1), PINNED]);
  });

  it("stays while a break is open, whatever came after it without a result", () => {
    const nights = [
      ...[night(1, PINNED), night(2, nightly(1)), night(3, nightly(2), ALARM)],
      night(4, nightly(2), { counts: false }),
      night(5, nightly(2), { result: "unclear" }),
    ];
    expect(basesOn(6, nights)[0]).toBe(nightly(2));
    // Also when its cause was not found, so that the night does not count.
    nights.push(night(6, nightly(2), { ...ALARM, counts: false }));
    expect(basesOn(7, nights)[0]).toBe(nightly(2));
    nights[5] = night(6, nightly(2));
    expect(basesOn(7, nights)[0]).toBe(nightly(6));
  });

  it("is the pinned release once a week, so that nothing creeps in", () => {
    const nights = [
      night(1, PINNED),
      ...[2, 3, 4, 5, 6, 7].map((day) => night(day, nightly(day - 1))),
    ];
    expect(basesOn(7, nights.slice(0, 6))[0]).toBe(nightly(6));
    expect(basesOn(8, nights)).toEqual([PINNED]);
    // The next start can be some hours earlier or later than the one of a week ago.
    expect(basesFor(nights, PINNED, new Date("2027-01-08T00:30:00Z"))).toEqual([PINNED]);
    // Another release is pinned.
    expect(basesFor(nights.slice(0, 3), "2027.1.0", new Date(startOf(4)))).toEqual(["2027.1.0"]);
    // One that says nothing does not do.
    const lost = night(8, PINNED, { counts: false });
    expect(basesOn(9, [...nights, lost])).toEqual([PINNED]);
  });

  it("stays the pinned release when only that comparison showed a break", () => {
    const nights = [night(7, nightly(6)), night(8, PINNED, ALARM)];
    // Not the night before it, in which the break was there already.
    expect(basesOn(9, nights)).toEqual([PINNED]);
    expect(basesOn(10, [...nights, night(9, PINNED)])[0]).toBe(nightly(9));
  });

  it("is not looked for in the week while another break is open", () => {
    expect(basesOn(20, [night(1, PINNED), night(2, nightly(1), ALARM)])[0]).toBe(nightly(1));
  });
});

const RECORD: NightRecord = {
  ...{ date: "2027-01-02", started: startOf(2), counts: true, result: "fine", isAlarm: false },
  builds: { before: PINNED, after: nightly(2) },
  ...{ explanation: "The same", reasons: [], doubts: [], pictures: [], seconds: 4_000, dollars: 0 },
  steps: [
    { name: "builds", state: "done", seconds: 300 },
    { name: "compare", state: "done", seconds: 3_700 },
  ],
  tests: { passed: 417, repeated: ["home.spec.ts › shows | the rooms (desktop)"] },
};

describe("what the page of a run shows", () => {
  it("is the verdict, the builds, the times, what was repeated and that it counts", () => {
    const text = describeNight(RECORD);
    for (const part of [
      ...["**Fine.**", "This night counts.", "`2026.12.2`", "`nightly-20270102`"],
      ...["| builds | done | 5 minutes |", "| compare | done | 62 minutes |"],
      ...["417 browser tests passed", "`home.spec.ts › shows the rooms (desktop)`"],
    ])
      expect(text).toContain(part);
  });

  it("is a doubt in clear words, with where its pictures are", () => {
    const doubt = {
      ...{ kind: "reaction" as const, where: "form field entity", before: "works", after: "dead" },
      pictures: { before: "watch/pictures/1.png", after: "watch/pictures/2.png" },
    };
    const text = describeNight({ ...RECORD, result: "unclear", doubts: [doubt] });
    expect(text).toContain("**In doubt.** A person has to look");
    expect(text).toContain("This night counts.");
    expect(text).toContain("`form field entity`");
    expect(text).toContain("`watch/pictures/2.png`");
  });

  it("is why it does not count, also when it was cut off", () => {
    const steps = [RECORD.steps[0]!, { name: "compare", state: "running" as const, seconds: 0 }];
    const gaps = ["compare: running"];
    const record = { ...RECORD, steps, gaps, counts: false, result: undefined, tests: undefined };
    const text = describeNight(record);
    expect(text).toContain("**This night does not count.**");
    expect(text).toContain("`compare: running`");
    expect(text).not.toContain("Fine");
    expect(describeNight({ ...record, builds: {} })).not.toContain("Compared");
    expect(describeNight(undefined)).toContain("**This night does not count.** It left no record");
  });

  it("is a break with its reasons", () => {
    const reason = { kind: "look" as const, where: "a-card", before: "there", after: "gone" };
    const text = describeNight({ ...RECORD, ...ALARM, reasons: [reason] });
    expect(text).toContain("**Broken.**");
    expect(text).toContain("`a-card`");
  });

  it("gives no word of others a meaning of its own", () => {
    const where = "a`b\n# Title\n![x](https://example.com) @someone \u202e";
    const doubts = [{ kind: "look" as const, where, before: "1", after: "2" }];
    const text = describeNight({ ...RECORD, doubts, explanation: where, notes: [where] });
    // The rest stands in a block of code, which it cannot end.
    const [outside = "", block] = text.split("~~~text\n");
    expect(block!.match(/^~~~/gm)).toHaveLength(1);
    expect(outside).not.toMatch(/^# Title/m);
    expect(text).not.toContain("\u202e");
    expect(text.match(/`[^`]*@someone[^`]*`/g)).toHaveLength(2);
  });

  it("stays short enough for GitHub", () => {
    const doubts = Array.from({ length: 3_000 }, (_, index) => ({
      ...{ kind: "look" as const, where: `${index} ${"x".repeat(900)}`, before: "1", after: "2" },
    }));
    const text = describeNight({ ...RECORD, doubts, explanation: "x".repeat(2_000_000) });
    expect(Buffer.byteLength(text)).toBeLessThan(500_000);
    expect(text).toContain("2950 more");
  });
});
