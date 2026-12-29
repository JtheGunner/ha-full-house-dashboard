import { describe, expect, it } from "vitest";
import { settingsIn } from "./saved-dashboard";

const type = "custom:full-house";
const card = (style: string): object => ({
  type: "custom:fh-room-card",
  dashboard: { type, style },
});

describe("settingsIn", () => {
  it.each([
    [
      "the strategy before the block",
      { strategy: { type, style: "sky" }, full_house: { type, style: "rooms" } },
      { source: "strategy", config: { type, style: "sky" } },
    ],
    [
      "the block before the copy on a card",
      { full_house: { type, style: "sky" }, views: [{ cards: [card("rooms")] }] },
      { source: "block", config: { type, style: "sky" } },
    ],
    [
      "a block written by hand, without its type",
      { full_house: { style: "sky" }, views: [] },
      { source: "block", config: { type, style: "sky" } },
    ],
    [
      "the first copy when the block is none",
      { full_house: "x", views: [{ cards: [card("rooms"), card("sky")] }] },
      { source: "card", config: { type, style: "rooms" } },
    ],
    [
      "nothing under another strategy",
      { strategy: { type: "custom:other" }, full_house: { type } },
      undefined,
    ],
    ["nothing on a dashboard of another kind", { views: [] }, undefined],
  ])("takes %s", (_, saved, expected) => {
    expect(settingsIn(saved)).toEqual(expected);
  });
});
