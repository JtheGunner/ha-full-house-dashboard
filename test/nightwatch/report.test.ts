import { describe, expect, it } from "vitest";
import { basesFor, describeNight } from "../../scripts/nightwatch/report";
import type { NightRecord, RecordedNight } from "../../scripts/nightwatch/types";

const PINNED = "2026.12.2";
const LOWEST = "2026.11.0";
const nightly = (day: number): string => `nightly-202701${String(day).padStart(2, "0")}`;
const startOf = (day: number): string => `2027-01-${String(day).padStart(2, "0")}T05:00:00.000Z`;
const night = (day: number, before: string, changes: Partial<RecordedNight> = {}) => ({
  ...{ started: startOf(day), counts: true, isAlarm: false, result: "fine" as const },
  builds: { before, after: nightly(day) },
  ...changes,
});
const ALARM = { isAlarm: true, result: "broken" as const };
const basesOn = (day: number, nights: RecordedNight[]): string[] =>
  basesFor(nights, { pinned: PINNED, lowest: LOWEST }, new Date(startOf(day)));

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

  // In January 2027 these are Sundays.
  const [SUNDAY, NEXT_SUNDAY] = [3, 10];

  it("is the pinned release every Sunday, whatever a record says", () => {
    const nights = [
      night(SUNDAY, PINNED),
      ...[4, 5, 6, 7, 8, 9].map((day) => night(day, nightly(day - 1))),
    ];
    expect(basesOn(9, nights.slice(0, 6))[0]).toBe(nightly(8));
    expect(basesOn(NEXT_SUNDAY, nights)).toEqual([PINNED]);
    // Somebody could write each night that it was compared just now.
    const forged = nights.map((one) => ({ ...one, builds: { ...one.builds, before: PINNED } }));
    expect(basesOn(NEXT_SUNDAY, forged)).toEqual([PINNED]);
    const isOpen = [...forged, night(9, nightly(8), ALARM)];
    expect(basesOn(NEXT_SUNDAY, isOpen)).toEqual([PINNED]);
  });

  it("is the pinned release also later in the week when nothing is known of a Sunday", () => {
    const nights = [
      ...[night(SUNDAY, PINNED), night(9, nightly(8))],
      night(NEXT_SUNDAY, PINNED, { counts: false }),
    ];
    expect(basesOn(11, nights)).toEqual([PINNED]);
    nights[2] = night(NEXT_SUNDAY, PINNED);
    expect(basesOn(11, nights)[0]).toBe(nightly(10));
    // Another release is pinned.
    expect(basesFor(nights, { pinned: "2027.1.0", lowest: LOWEST }, new Date(startOf(11)))).toEqual(
      ["2027.1.0"],
    );
  });

  it("is the one from before an open break again after a Sunday", () => {
    const nights = [
      ...[night(4, PINNED), night(5, nightly(4)), night(6, nightly(5), ALARM)],
      night(NEXT_SUNDAY, PINNED, ALARM),
    ];
    expect(basesOn(11, nights)[0]).toBe(nightly(5));
  });

  it("is never one that may have an open break itself", () => {
    const NEWER = "2027.1.0";
    const on = (day: number, nights: RecordedNight[]) =>
      basesFor(nights, { pinned: NEWER, lowest: LOWEST }, new Date(startOf(day)));
    const open = [night(4, PINNED), night(5, nightly(4)), night(6, nightly(5), ALARM)];
    // The one that was pinned before the break is known to be without it.
    expect(basesOn(7, open)).toEqual([nightly(5), nightly(4), PINNED, "2026.12.0"]);
    expect(on(7, open)).toEqual([nightly(5), nightly(4), PINNED, "2026.12.0"]);
    // On a Sunday it says that nothing is different, and so nothing about the break.
    const since = [...open, night(NEXT_SUNDAY, NEWER)];
    expect(on(11, since)).toEqual([nightly(5), nightly(4), PINNED, "2026.12.0"]);
    const isOver = [...since, night(11, nightly(5))];
    expect(on(12, isOver)[0]).toBe(nightly(11));
    expect(on(12, isOver)).not.toContain(nightly(NEXT_SUNDAY));
    // Also when a break shows against the release before that one alone.
    const crept = [night(SUNDAY, PINNED, ALARM), night(NEXT_SUNDAY, NEWER)];
    expect(on(11, crept)).toEqual([PINNED]);
  });

  it("is the release of the month before once GitHub has deleted the nightlies", () => {
    const NEWER = "2027.1.0";
    const OLD = "2026.12.0";
    const on = (day: number, nights: RecordedNight[]) =>
      basesFor(nights, { pinned: NEWER, lowest: LOWEST }, new Date(startOf(day)));
    const open = [night(11, nightly(5), ALARM), night(12, OLD, ALARM)];
    expect(on(13, open)).toEqual([nightly(5), OLD]);
    // It is from before the break, so it can end it.
    expect(on(14, [...open, night(13, OLD)])).toEqual([NEWER]);
    const since = [...open, night(13, OLD), night(17, NEWER)];
    expect(on(18, since)[0]).toBe(nightly(17));
    // As long as nothing was seen to differ from it, it may have the break as well.
    const unproven = [open[0]!, night(12, OLD)];
    expect(on(13, unproven)).toEqual([nightly(5), OLD]);
    expect(on(14, [...unproven, night(13, OLD, ALARM)])).toEqual([nightly(5), OLD]);
    expect(on(15, [...unproven, night(13, OLD, ALARM), night(14, OLD)])).toEqual([NEWER]);
    // In January that is one of the year before.
    const later = night(6, "nightly-20270301", ALARM);
    expect(on(7, [later])).toEqual(["nightly-20270301", "2027.2.0"]);
  });

  it("is never a release below the lowest version that is supported", () => {
    const on = (lowest: string) =>
      basesFor(
        [night(4, "2026.9.3"), night(5, nightly(4)), night(6, nightly(5), ALARM)],
        { pinned: "2027.1.0", lowest },
        new Date(startOf(7)),
      );
    const good = [nightly(5), nightly(4)];
    expect(on("2026.9.0")).toEqual([...good, "2026.9.3", "2026.12.0"]);
    // As numbers: 9 comes before 11.
    expect(on("2026.11.0")).toEqual([...good, "2026.12.0"]);
    expect(on("2026.12.0")).toEqual([...good, "2026.12.0"]);
    expect(on("2026.12.1")).toEqual(good);
    expect(on("2027.1.0")).toEqual(good);
  });

  it("stays the pinned release when only that comparison showed a break", () => {
    const nights = [night(9, nightly(8)), night(NEXT_SUNDAY, PINNED, ALARM)];
    // Not the night before it, in which the break was there already.
    expect(basesOn(11, nights)).toEqual([PINNED]);
    expect(basesOn(12, [...nights, night(11, PINNED)])[0]).toBe(nightly(11));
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
      ...["| `builds` | `done` | 5 minutes |", "| `compare` | `done` | 62 minutes |"],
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
    const steps = [{ name: "a | @someone\n# b", state: "<b>" as "done", seconds: 1 }];
    expect(describeNight({ ...RECORD, steps })).toContain(
      "| `a @someone # b` | `<b>` | 1 seconds |",
    );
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
