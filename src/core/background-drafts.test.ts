import { describe, expect, it } from "vitest";
import type { StyleBackground } from "./background";
import {
  backgroundOf,
  builtInDrafts,
  changeDraft,
  NO_DRAFTS,
  readDrafts,
  writeDrafts,
} from "./background-drafts";

const colors = { colors: ["#112233"] };
const picture = { image: "/local/a.jpg", veil: 70 };

describe("readDrafts and writeDrafts", () => {
  it.each<[string, StyleBackground]>([
    ["colours for the whole day", { ...colors, shape: "radial" }],
    ["a picture for the whole day", picture],
    ["one time", { evening: colors }],
    ["all times", { morning: colors, day: picture, evening: colors, night: picture }],
  ])("give back %s", (_, own) => {
    expect(writeDrafts(readDrafts(own))).toEqual(own);
  });

  it.each([undefined, null, {}])("have nothing to store for %j", (own) => {
    expect(writeDrafts(readDrafts(own))).toBeUndefined();
  });

  it("keep what is not shown when another background comes from outside", () => {
    const before = readDrafts({ evening: colors });
    const whole = readDrafts(picture, before);
    expect(writeDrafts(whole)).toEqual(picture);
    expect(writeDrafts(changeDraft(whole, "whole-day", { kind: "built-in" }))).toEqual({
      evening: colors,
    });
  });

  it("forget a stronger veil that is gone outside", () => {
    const next = readDrafts({ image: picture.image }, readDrafts(picture));
    expect(writeDrafts(next)).toEqual({ image: picture.image });
  });
});

describe("what a draft stores", () => {
  it("is nothing before there are colours or a picture", () => {
    expect(backgroundOf({ kind: "colors" })).toBeUndefined();
    expect(backgroundOf({ kind: "picture", veil: 80 })).toBeUndefined();
    const drafts = changeDraft(NO_DRAFTS, "night", { kind: "picture" });
    expect(writeDrafts(drafts)).toBeUndefined();
  });

  it("is only what is shown", () => {
    const both = changeDraft(readDrafts(picture), "whole-day", { kind: "colors", colors });
    expect(writeDrafts(both)).toEqual(colors);
    expect(writeDrafts(changeDraft(both, "whole-day", { kind: "picture" }))).toEqual(picture);
  });

  it("is nothing after going back to built in, but what was entered stays", () => {
    const reset = builtInDrafts(readDrafts({ evening: colors, night: picture }));
    expect(writeDrafts(reset)).toBeUndefined();
    expect(writeDrafts(changeDraft(reset, "night", { kind: "picture" }))).toEqual({
      night: picture,
    });
  });
});
