import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { FullHouseConfig } from "../core/config";
import type { Relation } from "../core/relations/types";
import { toYaml } from "../core/yaml";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { FoundCard } from "./found-card";
import type { SuggestionsCard } from "./suggestions-card";

const store = vi.hoisted(() => ({
  relations: [] as Relation[],
  ask: vi.fn<(hass: unknown, isPrivate: (id: string) => boolean) => void>(),
}));
vi.mock("../core/relations/store", () => ({
  relationsOf: () => store.relations,
  onRelations: () => () => undefined,
  askForRelations: store.ask,
}));

const type = "custom:full-house";
const AREAS = { hall: "Hall" };
const sensor = (id: string, device: string, deviceName: string, area?: string): FixtureEntity => ({
  id: `binary_sensor.${id}`,
  device,
  deviceName,
  ...(area !== undefined && { area }),
  attributes: { device_class: "motion", friendly_name: deviceName },
});
const ENTITIES = [sensor("lost", "lost", "Lost"), sensor("stairs", "stairs", "Stairs", "hall")];
const IN_HALL: Relation = {
  relation: "same_room",
  a: "binary_sensor.lost",
  b: "binary_sensor.stairs",
  confidence: 0.9,
  shown: true,
};

interface Call {
  type: string;
  config?: { strategy: FullHouseConfig };
  area_id?: string | null;
}

/** Home Assistant with its registry and the saved dashboard, and the card that shows both. */
async function open(settings: Partial<FullHouseConfig> = {}, isAdmin = true) {
  const server = {
    saved: { type, ...settings } as FullHouseConfig,
    sent: [] as Call[],
    failure: {} as Record<string, unknown>,
  };
  const callWS = (async (call: Call) => {
    await Promise.resolve();
    if (call.type !== "lovelace/config") server.sent.push(structuredClone(call));
    if (server.failure[call.type]) throw server.failure[call.type];
    if (call.type === "lovelace/config") return { strategy: structuredClone(server.saved) };
    if (call.type === "lovelace/config/save") server.saved = call.config!.strategy;
    if (call.type === "config/device_registry/update") {
      const { hass } = element;
      const lost = { ...hass!.devices.lost!, area_id: call.area_id! };
      element.hass = { ...hass!, devices: { ...hass!.devices, lost } };
    }
    return null;
  }) as HomeAssistant["callWS"];
  const hass = { ...fixtureHass(AREAS, ENTITIES), user: { is_admin: isAdmin }, callWS };
  const element: FoundCard = await mount<FoundCard>("fh-found-card", {
    hass,
    config: { type: "", dashboard: server.saved },
  });
  const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await element.updateComplete;
  };
  await settle();
  const press = async (label: string): Promise<void> => {
    find<HTMLButtonElement>(element, `button[aria-label="${label}: Lost"]`).click();
    await settle();
  };
  const line = (): HTMLElement | undefined =>
    findAll<HTMLElement>(element, "li.item").find((item) => textOf(item).includes("Lost"));
  const text = (): string =>
    [...line()!.querySelectorAll(".label:not([aria-hidden])")].map((it) => it.textContent).join();
  const pressed = (): (string | null)[] =>
    [...line()!.querySelectorAll(".choices button")].map((it) => it.getAttribute("aria-pressed"));
  return { element, server, press, line, text, pressed };
}

beforeEach(() => {
  forgetDashboards();
  store.relations = [IN_HALL];
  window.history.replaceState(null, "", `/home-${Math.random()}/topic-found`);
});
afterEach(() => {
  document.body.replaceChildren();
  store.ask.mockClear();
  vi.useRealTimers();
});

describe("a room that is assumed", () => {
  it("is told with its reason, and changes nothing before an answer", async () => {
    const { element, server, text, pressed } = await open();
    expect(textOf(element.renderRoot as unknown as Element)).toContain("Room assumed");
    expect(text()).toBe("Hall, because it goes with Stairs");
    expect(pressed()).toEqual(["false", "false"]);
    expect(server.sent).toEqual([]);
  });

  it("is entered in Home Assistant when it is accepted, without touching the dashboard", async () => {
    const { server, press, text, pressed } = await open();
    await press("Enter in Home Assistant");
    expect(server.sent).toEqual([
      { type: "config/device_registry/update", device_id: "lost", area_id: "hall" },
    ]);
    expect(text()).toBe("Entered in Home Assistant: Hall");
    expect(pressed()).toEqual(["true", "false"]);
  });

  it("is given up when it is wrong, without touching Home Assistant", async () => {
    const { server, press, text, pressed } = await open();
    await press("Not there");
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(server.sent.map((call) => call.type)).toEqual(["lovelace/config/save"]);
    expect(text()).toBe("No room is assumed");
    expect(pressed()).toEqual(["false", "true"]);
  });

  it("can be taken out of Home Assistant again", async () => {
    const { server, press, text } = await open();
    await press("Enter in Home Assistant");
    await press("Not there");
    expect(server.sent[1]).toMatchObject({ device_id: "lost", area_id: null });
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(text()).toBe("No room is assumed");
  });

  it("can be accepted after it was refused", async () => {
    const { element, server, press, pressed } = await open({ assumed_rooms: { lost: false } });
    find<HTMLButtonElement>(element, "h2 button").click();
    await element.updateComplete;
    expect(pressed()).toEqual(["false", "true"]);
    await press("Enter in Home Assistant");
    expect(server.sent[0]).toMatchObject({ device_id: "lost", area_id: "hall" });
    expect(server.saved.assumed_rooms).toBeUndefined();
  });

  it("says so when Home Assistant refuses it", async () => {
    const { server, press, line, pressed } = await open();
    server.failure["config/device_registry/update"] = new Error("Unauthorized");
    await press("Enter in Home Assistant");
    expect(line()!.classList.contains("warning")).toBe(true);
    expect(pressed()).toEqual(["false", "false"]);
  });

  it("is no business of others than administrators", async () => {
    const { line } = await open({}, false);
    expect(line()).toBeUndefined();
  });

  it("is refused in the lines to copy where the dashboard is a file", async () => {
    const { element, server, press } = await open();
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    await press("Not there");
    const lines = toYaml({ assumed_rooms: { lost: false } }, "  ");
    expect(find(element, "pre").textContent).toBe(lines);
  });
});

describe("the home view", () => {
  it("asks what belongs together once it has been open for a while, without what is hidden", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const hass = fixtureHass(AREAS, ENTITIES);
    const dashboard: FullHouseConfig = { type, hide: ["binary_sensor.lost"] };
    const element = await mount<SuggestionsCard>("fh-suggestions-card", {
      hass,
      config: { type: "", dashboard },
    });
    element.hass = { ...hass };
    expect(store.ask).not.toHaveBeenCalled();
    vi.advanceTimersByTime(11_000);
    element.hass = { ...hass };
    expect(store.ask).toHaveBeenCalledOnce();
    const isPrivate = store.ask.mock.calls[0]![1];
    expect(ENTITIES.map(({ id }) => isPrivate(id))).toEqual([true, false]);
  });

  it("also asks in a home where nothing changes, but not after it was left", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    const open = (): Promise<SuggestionsCard> =>
      mount<SuggestionsCard>("fh-suggestions-card", {
        hass: fixtureHass(AREAS, ENTITIES),
        config: { type: "", dashboard: { type } },
      });
    (await open()).remove();
    vi.advanceTimersByTime(11_000);
    expect(store.ask).not.toHaveBeenCalled();
    await open();
    vi.advanceTimersByTime(9_000);
    expect(store.ask).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2_000);
    expect(store.ask).toHaveBeenCalledOnce();
  });
});
