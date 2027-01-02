import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { socket } from "../../test/homes/parts";
import { find, findAll, mount, textOf } from "../../test/mount";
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
  relationsOf: () => store.relations,
  onRelations: () => () => undefined,
  askForRelations: () => undefined,
}));
const store = vi.hoisted(() => ({ relations: [] as Relation[] }));

beforeEach(() => {
  store.relations = [COOLS];
  forgetDashboards();
  window.history.replaceState(null, "", `/home-${Math.random()}/topic-found`);
});
afterEach(() => document.body.replaceChildren());

/** The found page of a home with one plug. */
async function open(settings: Partial<FullHouseConfig> = {}) {
  const server = { saved: { type: "custom:full-house", ...settings } as FullHouseConfig };
  const callWS = (async (call: { type: string; config?: { strategy: FullHouseConfig } }) => {
    await Promise.resolve();
    if (call.type === "lovelace/config") return { strategy: structuredClone(server.saved) };
    if (call.type === "lovelace/config/save") server.saved = call.config!.strategy;
    return null;
  }) as HomeAssistant["callWS"];
  const hass = {
    ...fixtureHass({ kitchen: "Kitchen" }, socket("plug", "kitchen")),
    user: { is_admin: true },
    callWS,
  };
  const card = await mount<FoundCard>("fh-found-card", {
    hass,
    config: { type: "", dashboard: server.saved },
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
  return { card, server, line, press };
}

it("stores the answer about a plug, says so at once, and takes it back", async () => {
  const { server, line, press } = await open();
  expect(textOf(line())).toContain("Is a refrigerator or a freezer plugged in here?");
  await press(0);
  expect(server.saved.topics).toEqual({ machines: { "switch.plug": "cooling" } });
  expect(textOf(line())).toContain("No switch on its card");
  await press(1);
  expect(server.saved.topics).toEqual({ machines: { "switch.plug": false } });
  expect(textOf(line())).toContain("Switch on its card");
});

it("offers to forget a refusal of which the past tells nothing any more", async () => {
  store.relations = [];
  const { card, server, line, press } = await open({
    topics: { machines: { "switch.plug": false, "switch.gone": false } },
  });
  find<HTMLButtonElement>(card, "h2 button").click();
  await card.updateComplete;
  expect(findAll(card, "li.item .choices")).toHaveLength(1);
  expect(textOf(line())).toContain("Switch on its card");
  await press(0);
  expect(server.saved.topics).toEqual({ machines: { "switch.gone": false } });
  expect(textOf(line())).toContain("May be asked about again");
});

it("says nothing of a refused plug that is hidden", async () => {
  const { card } = await open({
    hide: ["switch.plug"],
    topics: { machines: { "switch.plug": false } },
  });
  expect(findAll(card, "li.item").map(textOf).join()).not.toContain("switch.plug");
  expect(findAll(card, "h2 button")).toEqual([]);
});
