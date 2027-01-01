/** Where else the values of a person could appear: the bar, the heading, hints and the card picker. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { ADA, BEN, discover, homeWith, measured, NOW, scale, watch } from "../../test/activity";
import type { FixtureEntity } from "../../test/fixture";
import { light } from "../../test/homes/parts";
import { mount } from "../../test/mount";
import { pagesInBar, pagesOf } from "../core/bar";
import type { FullHouseConfig, TopicsConfig } from "../core/config";
import { buildHome } from "../core/home-model";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards, shownDashboard } from "../core/shown-dashboard";
import { hintsOf } from "../core/topics/hints";
import type { HomeAssistant } from "../core/types";
import type { HeadingCard } from "./heading-card";
import type { NavigationCard } from "./navigation-card";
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
