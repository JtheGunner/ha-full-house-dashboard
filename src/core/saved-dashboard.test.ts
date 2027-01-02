import { describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import type { FullHouseConfig } from "./config";
import type { Relation } from "./relations/types";
import { settingsIn, withSettings } from "./saved-dashboard";

const store = vi.hoisted(() => ({ relations: [] as Relation[] }));
vi.mock("./relations/store", () => ({ relationsOf: () => store.relations }));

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

describe("withSettings", () => {
  it("renews the icon of the view of a room that has something only by assumption", () => {
    const hass = fixtureHass({ attic: "Attic" }, [
      { id: "light.lost", device: "lost" },
      { id: "sensor.meter", device: "meter", area: "attic" },
    ]);
    const beside = { a: "light.lost", b: "sensor.meter", confidence: 1, shown: true, isSure: true };
    store.relations = [{ relation: "same_room", ...beside }];
    const before: FullHouseConfig = { type, rooms: { attic: { icon: "mdi:sofa" } } };
    const saved = { full_house: before, views: [{ path: "room-attic", icon: "mdi:sofa" }] };
    const next = withSettings(hass, saved, { config: before, source: "block" }, { type });
    expect(next.views).toEqual([{ path: "room-attic", title: "Attic", icon: "mdi:home-outline" }]);
  });
});
