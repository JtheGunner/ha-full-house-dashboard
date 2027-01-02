import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { topicHass } from "../../../test/topics";
import type { FullHouseConfig, TopicsConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import type { Layout } from "../discovery/layout";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { besideDate } from "./beside-date";
import type { Events } from "./event-store";
import { collectionsOf, departuresOf, dueCollections } from "./dates";

const NOW = new Date("2026-12-29T22:30:00Z"); // Tuesday, 23:30 in Zurich

const bins = (
  name: string,
  state: string,
  { type = "date", ...rest }: Partial<FixtureEntity> & { type?: string } = {},
): FixtureEntity => ({
  id: `sensor.bins_${name}`,
  state,
  key: `${name}_waste_pickup`,
  name: name.charAt(0).toUpperCase() + name.slice(1),
  platform: "town",
  device: "town",
  deviceName: "Town",
  service: true,
  attributes: { device_class: type },
  ...rest,
});
const todayIn = (hass: HomeAssistant, topics?: TopicsConfig): Layout["today"] => {
  const config: FullHouseConfig = { type: "custom:full-house", topics };
  return discoveryOf(hass, config, buildHome(hass, config)).layout.today;
};
const collections = (entities: FixtureEntity[], topics?: TopicsConfig, now = NOW): string[] => {
  const hass = topicHass(entities);
  return collectionsOf(hass, todayIn(hass, topics)?.collections, now).map(
    ({ title, start }) => `${start} ${title}`,
  );
};

describe("the collection of waste", () => {
  it("has the next day of each kind, sorted", () => {
    const found = [bins("organic", "2027-01-08"), bins("paper", "2026-12-30")];
    expect(collections(found)).toEqual(["2026-12-30 Paper", "2027-01-08 Organic"]);
  });

  it("counts the day at home of a point in time", () => {
    const late = bins("paper", "2026-12-30T23:30:00+00:00", { type: "timestamp" });
    expect(collections([late])).toEqual(["2026-12-31 Paper"]);
  });

  it("has none that is over, unknown or no date", () => {
    for (const state of ["2026-12-28", "unavailable", "unknown", "soon", "2026-12-30T10:00"])
      expect(collections([bins("paper", state)])).toEqual([]);
    expect(collections([bins("paper", "2026-12-29")])).toEqual(["2026-12-29 Paper"]);
  });

  it("reads a state that is a word for the day", () => {
    const attributes = { device_class: "enum", options: ["today", "tomorrow", "later"] };
    const word = (state: string) => collections([bins("paper", state, { attributes })]);
    expect(word("tomorrow")).toEqual(["2026-12-30 Paper"]);
    expect(word("later")).toEqual([]);
  });

  it("is named by what is fetched where one date stands for all", () => {
    const next = bins("next", "2026-12-30", { key: "next_collection", platform: "waste_town" });
    const kind = bins("kind", "glass", {
      key: "next_waste_type",
      attributes: { device_class: "enum", options: ["glass", "paper"] },
    });
    expect(collections([next, kind])).toEqual(["2026-12-30 Glass"]);
    const attributes = { device_class: "date", pickup_types: ["Glass", "Paper"] };
    expect(collections([{ ...next, attributes }])).toEqual(["2026-12-30 Glass, Paper"]);
  });

  it("is no other date", () => {
    for (const key of ["last_waste_pickup", "paper_expiry", "next_service", "bin_emptied"])
      expect(collections([bins("paper", "2026-12-30", { key })])).toEqual([]);
    const robot = { id: "vacuum.robot", device: "town" };
    expect(collections([bins("paper", "2026-12-30"), robot])).toEqual([]);
  });

  it("is left to the calendar of the same device, and comes back without it", () => {
    const calendar = { id: "calendar.town", device: "town", deviceName: "Town", service: true };
    const all = [bins("paper", "2026-12-30"), calendar];
    expect(collections(all)).toEqual([]);
    expect(collections(all, { leave_out: [calendar.id] })).toEqual(["2026-12-30 Paper"]);
  });

  it("can be left out, one kind alone or with the topic", () => {
    const all = [bins("paper", "2026-12-30"), bins("organic", "2026-12-30")];
    expect(collections(all, { leave_out: ["sensor.bins_paper"] })).toEqual(["2026-12-30 Organic"]);
    expect(collections(all, { hide: ["today"] })).toEqual([]);
  });

  it("stands among the events only today and tomorrow", () => {
    const hass = topicHass([bins("paper", "2026-12-31")]);
    const sources = todayIn(hass)!.collections;
    expect(dueCollections(hass, sources, NOW)).toEqual([]);
    // Half an hour later it is the next day in Zurich.
    const later = new Date("2026-12-29T23:30:00Z");
    expect(dueCollections(hass, sources, later)).toHaveLength(1);
  });

  it("stands beside the date, once if a calendar has it as well", () => {
    const hass = topicHass([bins("paper", "2026-12-30")]);
    const today = todayIn(hass)!;
    const none: Events = { state: "loading", events: [] };
    expect(besideDate(hass, today, none, NOW, new Set())?.text).toBe("Tomorrow Paper");
    const asked = { ...today, calendars: ["calendar.family"] };
    expect(besideDate(hass, asked, none, NOW, new Set())).toBeUndefined();
  });
});

describe("the next departures", () => {
  const stop = (id: string, state: string, rest: Partial<FixtureEntity> = {}): FixtureEntity => ({
    id: `sensor.stop_${id}`,
    state,
    key: id,
    device: "stop",
    deviceName: "Market square",
    service: true,
    attributes: {},
    ...rest,
  });
  const time = (id: string, state: string, rest = {}): FixtureEntity =>
    stop(id, state, { attributes: { device_class: "timestamp", ...rest } });
  const departures = (entities: FixtureEntity[]): string[] => {
    const hass = topicHass(entities);
    return departuresOf(hass, todayIn(hass)?.departures, NOW).map(({ when, name, detail }) =>
      [when, name, detail].filter(Boolean).join(" | "),
    );
  };
  const PAST = "2026-12-29T22:00:00+00:00";
  const SOON = "2026-12-29T22:42:00+00:00";

  it("are one line for each stop, with the line and where it goes", () => {
    const all = [
      time("next_departure_1", PAST),
      stop("next_departure_1_line", "1"),
      time("next_departure_2", SOON),
      stop("next_departure_2_line", "7"),
      stop("next_departure_2_direction", "Harbour"),
    ];
    expect(departures(all)).toEqual(["23:42 | Market square | 7 · Harbour"]);
  });

  it("name line and destination of the attributes", () => {
    const attributes = { line_number_public: 4, line_type: "TRAM", final_destination: "Harbour" };
    const alone = { ...time("bus", SOON, attributes), device: undefined };
    expect(departures([alone])[0]).toMatch(/^23:42 .* \| 4 · Harbour$/);
  });

  it("say the day where it is another one", () => {
    expect(departures([time("departure0", "2026-12-30T05:10:00+00:00")])).toEqual([
      "Tomorrow 06:10 | Market square",
    ]);
  });

  it("keep their line without a time", () => {
    for (const state of [PAST, "unavailable", "unknown"])
      expect(departures([time("departure0", state)])).toEqual(["– | Market square"]);
  });

  it("are no arrival of a car and no other time", () => {
    expect(departures([{ ...time("arrival", SOON), service: false }])).toEqual([]);
    expect(departures([time("arrival", SOON)])).toEqual([]);
    expect(departures([time("last_departure", SOON)])).toEqual([]);
    expect(departures([time("next_alarm", SOON)])).toEqual([]);
  });
});
