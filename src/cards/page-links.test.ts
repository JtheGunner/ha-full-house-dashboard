import type { LitElement } from "lit";
import { afterEach, describe, expect, it, vi } from "vitest";
import { adminOf } from "../../test/found";
import { light, single } from "../../test/homes/parts";
import { findAll, mount, textOf } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";

const OURS = { type: "custom:full-house" };
const entities = [
  light("lost"),
  { id: "plant.a", state: "ok" },
  { id: "plant.b", state: "ok" },
  single("calendar", "family", undefined, { platform: "local_calendar", state: "off" }),
  // Something for a suggestion, which only an administrator is told about.
  ...["body_fat", "sleep"].map((key) => ({
    id: `sensor.scale_${key}`,
    device: "scale",
    key,
    platform: "mystery_scale",
  })),
];

afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
});

/** It counts by the saved settings, so it has to wait for them. */
const WAITS = "fh-suggestions-card";

/** Every card that opens a page of the generated dashboard, with that page and a text on it. */
describe.each([
  ["fh-topic-card", { topic: "household" }, "topic-household", "Household"],
  ["fh-today-card", {}, "topic-today", "Nothing planned"],
  ["fh-found-link-card", {}, "topic-found", ""],
  [WAITS, {}, "topic-found", ""],
  [
    "fh-unassigned-card",
    { entities: ["light.lost"], is_most: false },
    "topic-unassigned",
    "1 device without a room",
  ],
])("the page behind %s", (tag, options, path, text) => {
  const show = async (
    saved: unknown,
    dashboard: object | undefined = OURS,
  ): Promise<{ element: LitElement; before: number }> => {
    const callWS = (async () => {
      if (saved instanceof Error) throw saved;
      return saved;
    }) as HomeAssistant["callWS"];
    const element = await mount<LitElement>(tag, {
      hass: { ...adminOf(topicHass(entities)), callWS },
      config: { type: "", dashboard, ...options },
    });
    const before = findAll(element, "button").length;
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    return { element, before };
  };

  it("is gone: the card shows its content but is no button", async () => {
    const { element, before } = await show({ views: [{ path: "home" }] });
    expect(before).toBe(tag === WAITS ? 0 : 1);
    expect(findAll(element, "button")).toHaveLength(0);
    expect(textOf(element.shadowRoot as unknown as Element)).toContain(text);
  });

  it("is there while the dashboard builds itself, which needs no question", async () => {
    const dashboard = { ...OURS };
    markGenerated(dashboard);
    const callWS = vi.fn();
    const element = await mount<LitElement>(tag, {
      hass: { ...adminOf(topicHass(entities)), callWS },
      config: { type: "", dashboard, ...options },
    });
    expect(findAll(element, "button")).toHaveLength(1);
    expect(callWS).not.toHaveBeenCalled();
  });

  it("leads nowhere with hide_found only where it is about what was found", async () => {
    const hiding = { ...OURS, hide_found: true };
    const count = path === "topic-found" ? 0 : 1;
    const automatic = { ...hiding };
    markGenerated(automatic);
    const byHand = { full_house: { hide_found: true }, views: [{ path }] };
    for (const [saved, dashboard] of [
      [{ strategy: hiding }, automatic],
      [byHand, OURS],
    ])
      expect(findAll((await show(saved, dashboard)).element, "button")).toHaveLength(count);
  });

  it.each([
    ["was kept", { views: [{ path }] }],
    ["is generated", { strategy: OURS }],
    ["is not known", new Error("down")],
  ])("%s: the card stays a button", async (_, saved) => {
    expect(findAll((await show(saved)).element, "button")).toHaveLength(1);
  });
});
