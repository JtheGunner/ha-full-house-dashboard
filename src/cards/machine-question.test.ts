import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { socket } from "../../test/homes/parts";
import { findAll, mount, textOf } from "../../test/mount";
import type { FullHouseConfig } from "../core/config";
import type { Relation } from "../core/relations/types";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { FoundCard } from "./found-card";

const COOLS: Relation = {
  relation: "machine",
  a: "sensor.plug_power",
  b: "cooling",
  confidence: 1,
  shown: true,
};
vi.mock("../core/relations/store", () => ({
  relationsOf: () => RELATIONS,
  onRelations: () => () => undefined,
  askForRelations: () => undefined,
}));
const RELATIONS = [COOLS];

beforeEach(() => {
  forgetDashboards();
  window.history.replaceState(null, "", `/home-${Math.random()}/topic-found`);
});
afterEach(() => document.body.replaceChildren());

it("stores the answer about a plug, says so at once, and takes it back", async () => {
  let saved = { type: "custom:full-house" } as FullHouseConfig;
  const callWS = (async (call: { type: string; config?: { strategy: FullHouseConfig } }) => {
    await Promise.resolve();
    if (call.type === "lovelace/config") return { strategy: structuredClone(saved) };
    if (call.type === "lovelace/config/save") saved = call.config!.strategy;
    return null;
  }) as HomeAssistant["callWS"];
  const hass = {
    ...fixtureHass({ kitchen: "Kitchen" }, socket("plug", "kitchen")),
    user: { is_admin: true },
    callWS,
  };
  const card = await mount<FoundCard>("fh-found-card", {
    hass,
    config: { type: "", dashboard: saved },
  });
  const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await card.updateComplete;
  };
  await settle();
  const line = (): HTMLElement =>
    findAll<HTMLElement>(card, "li.item").find((item) => item.querySelector(".choices"))!;
  const press = async (index: number): Promise<void> => {
    line().querySelectorAll<HTMLButtonElement>(".choices button")[index]!.click();
    await settle();
  };
  expect(textOf(line())).toContain("Is a refrigerator or a freezer plugged in here?");
  await press(0);
  expect(saved.topics).toEqual({ machines: { "switch.plug": "cooling" } });
  expect(textOf(line())).toContain("No switch on its card");
  await press(1);
  expect(saved.topics).toEqual({ machines: { "switch.plug": false } });
  expect(textOf(line())).toContain("Switch on its card");
});
