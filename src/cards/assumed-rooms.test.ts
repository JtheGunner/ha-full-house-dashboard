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
  isSure: true,
};

interface Call {
  type: string;
  config?: { strategy: FullHouseConfig };
  area_id?: string | null;
}

/**
 * Home Assistant with its registry and the saved dashboard, and the card that shows both. With
 * `isLate`, the registry update arrives only with `update`.
 */
async function open(
  settings: Partial<FullHouseConfig> = {},
  { isAdmin = true, isLate = false, entities = ENTITIES } = {},
) {
  const server = {
    saved: { type, ...settings } as FullHouseConfig,
    sent: [] as Call[],
    failure: {} as Record<string, unknown>,
  };
  const late: (() => void)[] = [];
  const setArea = (area_id: string | null): void => {
    const { hass } = element;
    const lost = { ...hass!.devices.lost!, area_id };
    element.hass = { ...hass!, devices: { ...hass!.devices, lost } };
  };
  const callWS = (async (call: Call) => {
    await Promise.resolve();
    if (call.type !== "lovelace/config") server.sent.push(structuredClone(call));
    if (server.failure[call.type]) throw server.failure[call.type];
    if (call.type === "lovelace/config") return { strategy: structuredClone(server.saved) };
    if (call.type === "lovelace/config/save") server.saved = call.config!.strategy;
    if (call.type === "config/device_registry/update") {
      const apply = (): void => setArea(call.area_id!);
      if (isLate) late.push(apply);
      else apply();
    }
    return null;
  }) as HomeAssistant["callWS"];
  const hass = { ...fixtureHass(AREAS, entities), user: { is_admin: isAdmin }, callWS };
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
  const update = async (): Promise<void> => {
    for (const apply of late.splice(0)) apply();
    await settle();
  };
  const showLeftOut = async (): Promise<void> => {
    find<HTMLButtonElement>(element, "h2 button").click();
    await element.updateComplete;
  };
  const buttons = (): string[] =>
    [...line()!.querySelectorAll(".choices button")].map((it) => it.getAttribute("aria-label")!);
  const disabled = (): boolean[] =>
    [...line()!.querySelectorAll<HTMLButtonElement>(".choices button")].map((it) => it.disabled);
  const problem = (): string => find(element, ".problem").textContent!;
  return {
    ...{ element, server, press, line, text, pressed, buttons, disabled, problem },
    ...{ update, setArea, showLeftOut },
  };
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
    expect(textOf(element.renderRoot as unknown as Element)).toContain("Room suggested");
    expect(text()).toBe("Hall, because it goes with Stairs");
    expect(pressed()).toEqual(["false", "false"]);
    expect(server.sent).toEqual([]);
  });

  it("highlights its tile when the sensor sees somebody, but not where it is only a question", async () => {
    const tile = async (): Promise<string[]> => {
      const entities = ENTITIES.map((entity) => ({
        ...entity,
        state: entity.device === "lost" ? "on" : "off",
      }));
      const hass = fixtureHass(AREAS, entities);
      const config = { type: "", room: "hall", dashboard: { type } };
      const card = await mount<FoundCard>("fh-room-card", { hass, config });
      return [...find(card, ".surface").classList];
    };
    expect(await tile()).toEqual(["surface", "occupied"]);
    store.relations = [{ ...IN_HALL, isSure: undefined } as unknown as Relation];
    expect(await tile()).toEqual(["surface"]);
  });

  it("is a question where it is not sure enough, with the same answers", async () => {
    store.relations = [{ ...IN_HALL, isSure: undefined } as unknown as Relation];
    const { server, press, text } = await open();
    expect(text()).toBe("Perhaps Hall: it seems to go with Stairs");
    await press("Enter in Home Assistant");
    expect(text()).toBe("Entered in Home Assistant: Hall");
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
  });

  it("stays a question after a refusal until Home Assistant shows what was accepted", async () => {
    store.relations = [{ ...IN_HALL, isSure: false }];
    const { press, text, showLeftOut, update } = await open(
      { assumed_rooms: { lost: false } },
      { isLate: true },
    );
    await showLeftOut();
    await press("Enter in Home Assistant");
    expect(text()).toBe("Perhaps Hall: it seems to go with Stairs");
    await update();
    expect(text()).toBe("Entered in Home Assistant: Hall");
  });

  it("is entered in Home Assistant when it is accepted, and remembered", async () => {
    const { server, press, text, pressed } = await open();
    await press("Enter in Home Assistant");
    // First what makes it possible to take it back.
    expect(server.sent[0]!.type).toBe("lovelace/config/save");
    expect(server.sent[1]).toEqual({
      type: "config/device_registry/update",
      device_id: "lost",
      area_id: "hall",
    });
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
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
    expect(server.sent[2]).toMatchObject({ device_id: "lost", area_id: null });
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(text()).toBe("No room is assumed");
  });

  it("can be accepted after it was refused", async () => {
    const { element, server, press, pressed } = await open({ assumed_rooms: { lost: false } });
    find<HTMLButtonElement>(element, "h2 button").click();
    await element.updateComplete;
    expect(pressed()).toEqual(["false", "true"]);
    await press("Enter in Home Assistant");
    expect(server.sent[1]).toMatchObject({ device_id: "lost", area_id: "hall" });
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
  });

  it("is taken out again also before Home Assistant shows it", async () => {
    const { server, press, text, update } = await open({}, { isLate: true });
    await press("Enter in Home Assistant");
    await press("Not there");
    expect(server.sent.filter((call) => "area_id" in call).map((call) => call.area_id)).toEqual([
      "hall",
      null,
    ]);
    await update();
    expect(text()).toBe("No room is assumed");
  });

  it("never touches another area that somebody has set", async () => {
    const { server, press, setArea, disabled, element } = await open({}, { isLate: true });
    await press("Enter in Home Assistant");
    setArea("bath");
    await element.updateComplete;
    // The button that was pressed last stays able to take the focus.
    expect(disabled()).toEqual([false, true]);
    await press("Not there");
    expect(server.sent.filter((call) => "area_id" in call)).toHaveLength(1);
  });

  it("says so when Home Assistant refuses it", async () => {
    const { server, press, line, pressed, problem } = await open();
    server.failure["config/device_registry/update"] = {
      code: "unauthorized",
      message: "Unauthorized",
    };
    await press("Enter in Home Assistant");
    expect(problem()).toContain("Not saved: Unauthorized");
    expect(line()!.classList.contains("warning")).toBe(true);
    expect(pressed()).toEqual(["false", "false"]);
    expect(server.saved.assumed_rooms).toBeUndefined();
  });

  it("stays refused when Home Assistant does not take it after all", async () => {
    const { server, press, showLeftOut } = await open({ assumed_rooms: { lost: false } });
    server.failure["config/device_registry/update"] = {
      code: "unauthorized",
      message: "Unauthorized",
    };
    await showLeftOut();
    await press("Enter in Home Assistant");
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
  });

  it("stays remembered when it is entered but the answer is lost, and can be taken back", async () => {
    const { server, press, text, pressed, problem, setArea, element } = await open();
    // As the connection of Home Assistant says it.
    server.failure["config/device_registry/update"] = {
      type: "result",
      success: false,
      error: { code: 3, message: "Connection lost" },
    };
    await press("Enter in Home Assistant");
    expect(problem()).toContain("Not saved: ");
    expect(problem()).not.toContain("object");
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
    server.failure = {};
    setArea("hall");
    await element.updateComplete;
    expect(pressed()).toEqual(["true", "false"]);
    await press("Not there");
    expect(server.sent.at(-1)!.type).toBe("lovelace/config/save");
    expect(server.sent.at(-2)).toMatchObject({ device_id: "lost", area_id: null });
    expect(text()).toBe("No room is assumed");
  });

  it("keeps its lines to copy when the dashboard is a file and the answer is lost", async () => {
    const { element, server, press, problem, text } = await open();
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    server.failure["config/device_registry/update"] = { error: { code: 3 } };
    await press("Enter in Home Assistant");
    expect(problem()).toContain("Not saved: ");
    const lines = toYaml({ assumed_rooms: { lost: "hall" } }, "  ");
    expect(find(element, "pre").textContent).toBe(lines);
    delete server.failure["config/device_registry/update"];
    await press("Enter in Home Assistant");
    expect(text()).toContain("Entered in Home Assistant: Hall");
    expect(find(element, "pre").textContent).toBe(lines);
  });

  it("offers nothing to copy when the dashboard is a file and Home Assistant refuses", async () => {
    const { element, server, press } = await open();
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    server.failure["config/device_registry/update"] = { code: "unauthorized", message: "No" };
    await press("Enter in Home Assistant");
    expect(findAll(element, "pre")).toEqual([]);
  });

  it("is not entered when that could not be remembered, and can be tried again", async () => {
    const { server, press, text, pressed, problem } = await open();
    server.failure["lovelace/config/save"] = { message: "Connection lost" };
    await press("Enter in Home Assistant");
    expect(problem()).toContain("Not saved: Connection lost");
    expect(server.sent.filter((call) => "area_id" in call)).toEqual([]);
    expect(pressed()).toEqual(["false", "false"]);
    server.failure = {};
    await press("Enter in Home Assistant");
    expect(text()).toBe("Entered in Home Assistant: Hall");
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
  });

  it("is no business of others than administrators", async () => {
    const { line } = await open({}, { isAdmin: false });
    expect(line()).toBeUndefined();
  });

  it("is refused in the lines to copy where the dashboard is a file", async () => {
    const { element, server, press } = await open();
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    await press("Not there");
    const lines = toYaml({ assumed_rooms: { lost: false } }, "  ");
    expect(find(element, "pre").textContent).toBe(lines);
  });

  it("is entered, without a warning, where the dashboard is a file", async () => {
    const { element, server, press, text, line } = await open();
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    await press("Enter in Home Assistant");
    expect(server.sent.at(-1)).toMatchObject({ device_id: "lost", area_id: "hall" });
    expect(text()).toBe(
      "Entered in Home Assistant: Hall. To take it back here later, copy the lines below into the file first.",
    );
    expect(line()!.classList.contains("warning")).toBe(false);
    const lines = toYaml({ assumed_rooms: { lost: "hall" } }, "  ");
    expect(find(element, "pre").textContent).toBe(lines);
  });

  it("is entered without a warning after a refusal that waits for the file", async () => {
    const { server, press, line } = await open();
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    await press("Not there");
    expect(line()!.classList.contains("warning")).toBe(true);
    await press("Enter in Home Assistant");
    expect(line()!.classList.contains("warning")).toBe(false);
  });
});

describe("a room that was accepted", () => {
  const moved = [sensor("lost", "lost", "Lost", "hall"), ENTITIES[1]!];

  beforeEach(() => {
    store.relations = [];
  });

  it("stays with both answers after a reload, and can be taken back", async () => {
    const { server, press, text, pressed } = await open(
      { assumed_rooms: { lost: "hall" } },
      { entities: moved },
    );
    expect(text()).toBe("Entered in Home Assistant: Hall");
    expect(pressed()).toEqual(["true", "false"]);
    await press("Not there");
    expect(server.sent[0]).toMatchObject({ device_id: "lost", area_id: null });
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(text()).toBe("No room is assumed");
  });

  it("claims no assumption while Home Assistant does not show a new answer yet", async () => {
    const { press, text, update } = await open(
      { assumed_rooms: { lost: "hall" } },
      { entities: moved, isLate: true },
    );
    await press("Not there");
    await update();
    expect(text()).toBe("No room is assumed");
    await press("Enter in Home Assistant");
    expect(text()).toBe("Not in Home Assistant yet: Hall");
    await update();
    expect(text()).toBe("Entered in Home Assistant: Hall");
  });

  it.each([
    ["another area", [sensor("lost", "lost", "Lost", "bath"), ENTITIES[1]!]],
    ["no area", ENTITIES],
  ])("means nothing once Home Assistant has %s", async (_, entities) => {
    const { line } = await open({ assumed_rooms: { lost: "hall" } }, { entities });
    expect(line()).toBeUndefined();
  });

  it("is assumed anew where Home Assistant has no area any more", async () => {
    store.relations = [IN_HALL];
    const { text, pressed } = await open({ assumed_rooms: { lost: "bath" } });
    expect(text()).toBe("Hall, because it goes with Stairs");
    expect(pressed()).toEqual(["false", "false"]);
  });
});

describe("a refusal whose relation is gone", () => {
  beforeEach(() => {
    store.relations = [];
  });

  it("can only be forgotten", async () => {
    const { server, press, text, buttons, disabled, showLeftOut } = await open({
      assumed_rooms: { lost: false },
    });
    await showLeftOut();
    expect(text()).toBe("No room is assumed");
    expect(buttons()).toEqual(["Ask again: Lost"]);
    await press("Ask again");
    expect(server.saved.assumed_rooms).toBeUndefined();
    expect(server.sent.map((call) => call.type)).toEqual(["lovelace/config/save"]);
    expect(text()).toBe("May be asked about again");
    expect(disabled()).toEqual([false]);
  });

  it("leaves an empty list to copy where the dashboard is a file", async () => {
    const { element, server, press, showLeftOut } = await open({
      assumed_rooms: { lost: false },
    });
    server.failure["lovelace/config/save"] = { message: "Not supported" };
    await showLeftOut();
    await press("Ask again");
    expect(find(element, "pre").textContent).toBe("  assumed_rooms: {}");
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
