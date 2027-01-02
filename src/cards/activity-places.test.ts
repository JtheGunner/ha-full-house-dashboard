/** Where else the values of a person could appear: the bar, the heading, hints and the card picker. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../test/connection";
import { ADA, BEN, discover, homeWith, measured, NOW, scale, watch } from "../../test/activity";
import type { FixtureEntity } from "../../test/fixture";
import { light } from "../../test/homes/parts";
import { mount } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { pagesInBar, pagesOf } from "../core/bar";
import type { BarConfig, FullHouseConfig, MomentRule, TopicsConfig } from "../core/config";
import { buildHome } from "../core/home-model";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards, shownDashboard } from "../core/shown-dashboard";
import { foundIn } from "../core/found/lines";
import { hintsOf } from "../core/topics/hints";
import type { HomeAssistant } from "../core/types";
import type { HeadingCard } from "./heading-card";
import type { NavigationCard } from "./navigation-card";
import { discoveryFor, homeOf } from "./base-card";
import { anyDevice } from "./picker";

const OF_ADA: TopicsConfig = { owners: { watch: "person.ada" } };
const ENTITIES = [...watch(), ADA, BEN];
const generated = (topics?: TopicsConfig): FullHouseConfig => {
  const dashboard: FullHouseConfig = { type: "custom:full-house", ...(topics && { topics }) };
  markGenerated(dashboard);
  return dashboard;
};
const WHO = [
  ["the person", "ada", false, true],
  ["somebody else", "ben", false, false],
  ["an administrator who is somebody else", "ben", true, false],
] as const;

afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
  vi.restoreAllMocks();
});

describe.each(WHO)("for %s", (_, user, isAdmin, isSeen) => {
  const hass = homeWith(ENTITIES, { user, isAdmin });

  it("the bar has the page only where it is about them, last and without a number", async () => {
    const { config, discovery } = discover(hass, OF_ADA);
    const pages = pagesOf(hass, config, discovery.layout);
    const paths = pagesInBar(hass, config, pages, () => true, discovery).map(({ path }) => path);
    expect(paths.includes("topic-activity")).toBe(isSeen);
    window.history.replaceState(null, "", "/full-house/home");
    const bar = await mount<NavigationCard>("fh-navigation-card", {
      hass,
      config: { type: "", pages, current: "home", dashboard: generated(OF_ADA) },
    });
    const text = bar.shadowRoot!.textContent ?? "";
    expect(text.includes("Activity")).toBe(isSeen);
    expect(text).not.toMatch(/\d/);
  });

  it("the bar keeps to that with a name, an order and an eye, also on a saved dashboard", () => {
    const named = { ...OF_ADA, names: { activity: "Fitness" } };
    const inBar = (bar: BarConfig, title?: string): string[] => {
      const { config, discovery } = discover(hass, named, { bar });
      const pages = pagesOf(hass, config, discovery.layout).map((page) =>
        title && page.path === "topic-activity" ? { ...page, title } : page,
      );
      return pagesInBar(hass, config, pages, () => true, discovery).map((page) => page.title);
    };
    const shown = isSeen ? ["Home", "Fitness"] : [];
    expect(inBar({ order: ["topic-activity"] })).toEqual(shown);
    expect(inBar({ order: ["topic-activity"] }, "Old name")).toEqual(shown);
    expect(inBar({ hide: ["topic-activity"] })).toEqual([]);
  });

  it("the heading above is there only with the tile", async () => {
    const element = await mount<HeadingCard>("fh-heading-card", {
      hass,
      config: { type: "", heading: "Topics", for_activity: true, dashboard: generated(OF_ADA) },
    });
    expect(element.hidden).toBe(!isSeen);
  });

  it("a low battery of a watch opens nothing that somebody else may not see", () => {
    const battery = measured("watch", "battery", "4", { unit: "%", kind: "battery" });
    const state: FixtureEntity = {
      ...measured("watch", "sleep", "on"),
      id: "binary_sensor.asleep",
    };
    const at = homeWith([...ENTITIES, battery, state], { user, isAdmin });
    const { config, discovery } = discover(at, OF_ADA);
    const hints = hintsOf({ hass: at, home: buildHome(at, config), config, discovery, now: NOW });
    expect(hints).toHaveLength(1);
    if (!isSeen) expect(hints[0]!.entity).toBe("sensor.watch_battery");
  });
});

it("the charging state of a watch stays what a low battery opens", () => {
  const battery = measured("watch", "battery", "4", { unit: "%", kind: "battery" });
  const charging: FixtureEntity = {
    ...{ id: "binary_sensor.watch_charging", device: "watch", platform: "mystery_watch" },
    attributes: { device_class: "battery_charging" },
  };
  for (const topics of [undefined, OF_ADA]) {
    const hass = homeWith([...ENTITIES, battery, charging], { user: "ben" });
    const { config, discovery } = discover(hass, topics);
    const hints = hintsOf({ hass, home: buildHome(hass, config), config, discovery, now: NOW });
    expect(hints.map(({ entity }) => entity)).toEqual([charging.id]);
  }
});

it("the card picker takes no value of a watch as its example", () => {
  const hass = homeWith(ENTITIES, { user: "ben", isAdmin: true });
  expect(anyDevice(hass) ?? "").not.toContain("watch");
});

it("a dashboard after Take control without the cards is known to have none", async () => {
  const hass: HomeAssistant = homeWith([...ENTITIES, ...scale(), light("lamp")], { isAdmin: true });
  const seen = async (cards: object[]): Promise<boolean> => {
    forgetDashboards();
    window.history.replaceState(null, "", "/mine/home");
    const callWS = vi.fn().mockResolvedValue({ views: [{ path: "home", cards }] });
    shownDashboard({ ...hass, callWS });
    await new Promise((resolve) => setTimeout(resolve));
    const shown = shownDashboard({ ...hass, callWS });
    return typeof shown === "object" && shown.byHand?.fieldTopics.has("activity") === true;
  };
  expect(await seen([{ type: "custom:fh-activity-card" }])).toBe(true);
  expect(await seen([{ type: "custom:fh-topic-card", topic: "household" }])).toBe(false);
});

describe.each(WHO)("workouts in a calendar of a scale, for %s", (_, user, isAdmin, isSeen) => {
  const WORKOUTS = "calendar.workouts";
  const FAMILY = "calendar.family";
  const workouts: FixtureEntity = { id: WORKOUTS, device: "scale", platform: "mystery_scale" };
  const family: FixtureEntity = { id: FAMILY, platform: "local_calendar" };
  const entities = [...scale(), workouts, family, ADA, BEN];
  const asked = async (tag: string, config: object, topics: TopicsConfig): Promise<string[]> => {
    const connection = new FakeConnection();
    const hass = { ...homeWith(entities, { user, isAdmin }), connection };
    const dashboard = generated(topics);
    dashboard.moment = { enabled: true, rules: [until("00:00", "12:00"), until("12:00", "00:00")] };
    await mount(tag, { hass, config: { type: "", dashboard, ...config } });
    return [...new Set(connection.subscriptions.map(({ message }) => String(message.entity_id)))];
  };
  const until = (start: string, end: string): MomentRule => ({
    name: start,
    when: { type: "time", start, end },
    tiles: ["events"],
  });

  it.each([
    ["fh-today-card", {}],
    ["fh-today-page-card", {}],
    ["fh-header-card", { next_event: true }],
    ["fh-moment-card", {}],
  ])("are asked for by %s only for the owner", async (tag, config) => {
    const known = await asked(tag, config, { owners: { scale: "person.ada" } });
    expect(known).toContain(FAMILY);
    expect(known.includes(WORKOUTS)).toBe(isSeen);
    expect(await asked(tag, config, {})).not.toContain(WORKOUTS);
  });

  it("leave the camera of the same device in the room only for the owner", () => {
    const camera: FixtureEntity = {
      ...{ id: "camera.scale", device: "scale", platform: "mystery_scale", area: "bath" },
    };
    const hass = topicHass([...entities, camera, light("lamp", "bath")], { bath: "Bath" });
    const seen = { ...hass, user: { id: `user-${user}`, is_admin: isAdmin } };
    const devicesFor = (topics?: TopicsConfig) => homeOf(seen, generated(topics)).rooms[0]!.devices;
    expect(devicesFor({ owners: { scale: "person.ada" } })).toEqual(isSeen ? [camera.id] : []);
    expect(devicesFor()).toEqual([]);
  });

  it("have a line on What was found only for administrators and the owner", () => {
    const hass = homeWith(entities, { user, isAdmin });
    const { config, discovery } = discover(hass, { owners: { scale: "person.ada" } });
    const lines = foundIn(hass, config, discovery, () => undefined);
    const isNamed = JSON.stringify(lines.map(({ key }) => key)).includes(WORKOUTS);
    // An administrator sees what there is, and that it is left out nowhere.
    expect(isNamed).toBe(isSeen || isAdmin);
    const line = lines.find(({ key }) => key.includes(WORKOUTS));
    if (line) expect(line.group).toBe("shown");
  });

  it("are not named to others either once no page is left for them", () => {
    const hass = homeWith(entities, { user, isAdmin });
    for (const topics of [undefined, { owners: { scale: "person.ada" } }]) {
      const { config, discovery } = discover(hass, topics);
      const gone = { ...discovery, layout: { ...discovery.layout, isTodayGone: true } };
      const lines = JSON.stringify(foundIn(hass, config, gone, () => undefined));
      expect(lines).toContain(FAMILY);
      expect(lines.includes(WORKOUTS)).toBe(isAdmin || (isSeen && topics !== undefined));
    }
  });
});

describe.each(WHO)("on the cards of the home, for %s", (_, user, isAdmin, isSeen) => {
  const area = "living";
  const inRoom = (entities: FixtureEntity[]): FixtureEntity[] =>
    entities.map((entity) => ({ ...entity, area }));
  const camera: FixtureEntity = { id: "camera.watch", device: "watch", area };
  const bed: FixtureEntity = {
    ...{ id: "binary_sensor.watch_in_bed", device: "watch", area },
    attributes: { device_class: "occupancy" },
  };
  const outside = (key: string): FixtureEntity =>
    measured("station", key, "3", { platform: "mystery_station", service: true });
  const pulse = measured("station", "heart_rate", "62", {
    unit: "bpm",
    platform: "mystery_station",
    service: true,
  });
  const radar = inRoom([
    { id: "binary_sensor.radar", device: "radar", attributes: { device_class: "occupancy" } },
    measured("radar", "heart_rate", "62", { unit: "bpm" }),
    measured("radar", "co2", "600", { unit: "ppm", kind: "carbon_dioxide" }),
  ]);
  const entities = [
    ...inRoom([...watch(), ...scale()]),
    ...radar,
    ...["pollen", "uv_index", "co2"].map(outside),
    { ...camera },
    bed,
    pulse,
    light("lamp", area),
    ADA,
    BEN,
  ];
  const hass = {
    ...topicHass(entities, { [area]: "Living room" }),
    user: { id: `user-${user}`, is_admin: isAdmin },
  };
  const personal = /(watch|scale|heart_rate)/;

  it.each([undefined, { owners: { watch: "person.ada", scale: "person.ada" } }])(
    "a room has no value about a person, with %j",
    (topics) => {
      const home = homeOf(hass, generated(topics));
      const values = [
        ...home.rooms.flatMap(({ readings }) => readings),
        ...Object.values(home.readings).flat(),
      ];
      expect(values).toContain("sensor.radar_co2");
      // Not even for the owner, whose page has them.
      expect(values.filter((id) => personal.test(id))).toEqual([]);
    },
  );

  it("only the person sees whether they are in bed", () => {
    const home = {
      ...topicHass([...entities.filter(({ id }) => id !== camera.id)], { [area]: "Living room" }),
      user: hass.user,
    };
    const [room] = homeOf(home, generated(OF_ADA)).rooms;
    expect(room!.presence.includes(bed.id)).toBe(isSeen);
    expect(room!.presence).toContain("binary_sensor.radar");
  });

  it("nobody is asked for the room of a camera that they may not see", () => {
    const config = generated(OF_ADA);
    const { layout } = discoveryFor(hass, config);
    expect(layout.unassigned.entities).toEqual([]);
    expect(homeOf(hass, config).rooms[0]!.devices.includes(camera.id)).toBe(isSeen);
  });

  it("Good to know has only what is for everybody", () => {
    const config = generated({ ...OF_ADA, fields: { environment: "show" } });
    const notes = discoveryFor(hass, config).fieldItems.notes.flatMap(({ entities: ids }) => ids);
    expect(notes).toContain("sensor.station_pollen");
    expect(notes.filter((id) => personal.test(id))).toEqual([]);
  });
});
