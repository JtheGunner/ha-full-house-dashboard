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
  {
    isAdmin = true,
    isLate = false,
    entities = ENTITIES,
    areas = AREAS as Record<string, string>,
  } = {},
) {
  const server = {
    saved: { type, ...settings } as FullHouseConfig,
    sent: [] as Call[],
    failure: {} as Record<string, unknown>,
    /** Fails any call, also one that only asks; with `isDone` only its answer is lost. */
    onCall: undefined as
      ((call: Call) => { error: unknown; isDone: boolean } | undefined) | undefined,
    /** The area that Home Assistant has, also before the page knows. */
    area: undefined as string | null | undefined,
    /** Fails a single update; with `isDone` only its answer is lost. */
    onUpdate: undefined as
      ((call: Call) => { error: unknown; isDone: boolean } | undefined) | undefined,
  };
  const late: (() => void)[] = [];
  const showArea = (area_id: string | null): void => {
    const { hass } = element;
    const lost = { ...hass!.devices.lost!, area_id };
    element.hass = { ...hass!, devices: { ...hass!.devices, lost } };
  };
  const callWS = (async (call: Call) => {
    await Promise.resolve();
    const broken = server.onCall?.(call);
    if (broken && !broken.isDone) throw broken.error;
    const answer = await carryOut(call);
    if (broken) throw broken.error;
    return answer;
  }) as HomeAssistant["callWS"];
  const carryOut = async (call: Call): Promise<unknown> => {
    if (call.type === "config/device_registry/list")
      return [
        { id: "stairs", area_id: "hall" },
        { id: "lost", area_id: server.area },
      ];
    if (call.type !== "lovelace/config") server.sent.push(structuredClone(call));
    if (server.failure[call.type]) throw server.failure[call.type];
    if (call.type === "lovelace/config") return { strategy: structuredClone(server.saved) };
    if (call.type === "lovelace/config/save") server.saved = call.config!.strategy;
    if (call.type === "config/device_registry/update") {
      const broken = server.onUpdate?.(call);
      if (broken && !broken.isDone) throw broken.error;
      server.area = call.area_id;
      const apply = (): void => showArea(call.area_id!);
      if (isLate) late.push(apply);
      else apply();
      if (broken) throw broken.error;
    }
    return null;
  };
  const fixture = fixtureHass(areas, entities);
  server.area = fixture.devices.lost?.area_id;
  const hass = { ...fixture, user: { is_admin: isAdmin }, callWS };
  const element: FoundCard = await mount<FoundCard>("fh-found-card", {
    hass,
    config: { type: "", dashboard: server.saved },
  });
  const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await element.updateComplete;
  };
  await settle();
  /** As somebody else does it. */
  const setArea = (area_id: string | null): void => {
    server.area = area_id;
    showArea(area_id);
  };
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

  it("is back in Home Assistant when it cannot be remembered that it is wrong", async () => {
    const { server, press, text } = await open();
    await press("Enter in Home Assistant");
    server.failure["lovelace/config/save"] = { code: "unauthorized", message: "No" };
    await press("Not there");
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
    expect(server.area).toBe("hall");
    server.failure = {};
    await press("Not there");
    expect(text()).toBe("No room is assumed");
    expect(server.area).toBeNull();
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

  it.each([
    ["nobody has answered", "Other", undefined],
    ["it was refused", "Lost", { lost: false }],
  ])(
    "never takes the same area away when somebody else has set it while %s",
    async (_, answered, saved) => {
      store.relations = [IN_HALL, { ...IN_HALL, a: "binary_sensor.other" }];
      const entities = [...ENTITIES, sensor("other", "other", "Other")];
      const { element, server, setArea, text, press, disabled } = await open({}, { entities });
      // An answer about any line keeps all of them on the page.
      find<HTMLButtonElement>(element, `button[aria-label="Not there: ${answered}"]`).click();
      await new Promise((resolve) => setTimeout(resolve, 5));
      setArea("hall");
      await element.updateComplete;
      expect(text()).toBe("Settled by another choice");
      expect(disabled()[0]).toBe(true);
      await press("Not there");
      expect(server.area).toBe("hall");
      expect(server.sent.filter((call) => "area_id" in call)).toEqual([]);
      if (saved) expect(server.saved.assumed_rooms).toEqual(saved);
    },
  );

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

  it("stays with its room and no room after a reload, and can be taken back", async () => {
    const { server, press, text, pressed } = await open(
      { assumed_rooms: { lost: "hall" } },
      { entities: moved },
    );
    expect(text()).toBe("Entered in Home Assistant: Hall");
    expect(pressed()).toEqual(["true", "false"]);
    await press("No room");
    expect(server.sent[0]).toMatchObject({ device_id: "lost", area_id: null });
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(text()).toBe("No room is assumed");
  });

  it("claims no assumption while Home Assistant does not show a new answer yet", async () => {
    const { press, text, update } = await open(
      { assumed_rooms: { lost: "hall" } },
      { entities: moved, isLate: true },
    );
    await press("No room");
    await update();
    expect(text()).toBe("No room is assumed");
    await press("Hall");
    expect(text()).toBe("Not in Home Assistant yet: Hall");
    await update();
    expect(text()).toBe("Entered in Home Assistant: Hall");
  });

  it("means nothing once Home Assistant has another area", async () => {
    const entities = [sensor("lost", "lost", "Lost", "bath"), ENTITIES[1]!];
    const { line } = await open({ assumed_rooms: { lost: "hall" } }, { entities });
    expect(line()).toBeUndefined();
  });

  it("means nothing once its area is gone", async () => {
    const { line } = await open({ assumed_rooms: { lost: "attic" } });
    expect(line()).toBeUndefined();
  });

  it("is asked about where Home Assistant has no area, such as after a broken change", async () => {
    const { server, press, text, pressed, buttons } = await open({
      assumed_rooms: { lost: "hall" },
    });
    expect(text()).toBe("Which room is it in? Your answer is entered in Home Assistant.");
    expect(buttons()).toEqual(["Hall: Lost", "No room: Lost"]);
    expect(pressed()).toEqual(["false", "false"]);
    await press("Hall");
    expect(server.area).toBe("hall");
    expect(text()).toBe("Entered in Home Assistant: Hall");
    await press("No room");
    expect(server.area).toBeNull();
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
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

describe("a sensor whose past leaves several rooms open", () => {
  const ROOMS = { attic: "Attic", bath: "Bath", hall: "Hall", kitchen: "Kitchen", study: "Study" };
  const placed = ["hall", "bath", "study"].map((area) => sensor(area, area, `In ${area}`, area));
  const entitiesIn = (area?: string | null): FixtureEntity[] => [
    sensor("lost", "lost", "Lost", area ?? undefined),
    ...placed,
  ];
  const entities = entitiesIn();
  const QUESTION = "Which room is it in? Your answer is entered in Home Assistant.";
  const ANSWERS = ["Hall", "Bath", "Study", "Another room", "No room"];
  const UNCLEAR: Relation = {
    relation: "same_room",
    a: "binary_sensor.lost",
    b: "binary_sensor.hall",
    confidence: 0.5,
    shown: false,
    candidates: ["binary_sensor.hall", "binary_sensor.bath", "binary_sensor.study"],
  };
  const openHome = (
    settings: Partial<FullHouseConfig> = {},
    options: { isLate?: boolean; isAdmin?: boolean; entities?: FixtureEntity[] } = {},
  ) => open(settings, { entities, areas: ROOMS, ...options });
  const areasSent = (calls: Call[]) =>
    calls.filter((call) => "area_id" in call).map((call) => call.area_id);

  beforeEach(() => {
    store.relations = [UNCLEAR];
  });

  it("is asked about with the likely rooms, the best first, and changes nothing by itself", async () => {
    const { server, text, buttons, pressed } = await openHome();
    expect(text()).toBe(QUESTION);
    expect(buttons()).toEqual(ANSWERS.map((answer) => `${answer}: Lost`));
    expect(pressed()).toEqual(["false", "false", "false", "false", "false"]);
    expect(server.sent).toEqual([]);
  });

  it("is entered in the room of the answer, and remembered first", async () => {
    const { server, press, text, pressed } = await openHome();
    await press("Bath");
    expect(server.sent.map((call) => call.type)).toEqual([
      "lovelace/config/save",
      "config/device_registry/update",
    ]);
    expect(areasSent(server.sent)).toEqual(["bath"]);
    expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
    expect(text()).toBe("Entered in Home Assistant: Bath");
    expect(pressed()).toEqual(["false", "true", "false", "false", "false"]);
  });

  it("can be in any other room, which one button opens", async () => {
    const { element, server, press, text, pressed } = await openHome();
    await press("Another room");
    const list = find(element, ".answers");
    expect(list.getAttribute("aria-label")).toBe("Rooms Lost");
    expect([...list.querySelectorAll("button")].map((it) => textOf(it).trim())).toEqual([
      "Attic",
      "Kitchen",
    ]);
    expect(server.sent).toEqual([]);
    await press("Kitchen");
    expect(server.saved.assumed_rooms).toEqual({ lost: "kitchen" });
    expect(text()).toContain("Entered in Home Assistant: Kitchen");
    expect(pressed().slice(0, 5)).toEqual(["false", "false", "false", "true", "false"]);
  });

  it("goes to another room with another answer, and out again with none", async () => {
    const { server, press, text } = await openHome();
    await press("Bath");
    await press("Hall");
    expect(text()).toBe("Entered in Home Assistant: Hall");
    await press("No room");
    // It leaves the one room before the other is remembered, see `move` of `FoundSession`.
    expect(areasSent(server.sent)).toEqual(["bath", null, "hall", null]);
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(text()).toBe("No room is assumed");
  });

  const LOST = { type: "result", success: false, error: { code: 3, message: "Connection lost" } };

  it.each([
    ["leaving the one room", 1, false, "bath"],
    ["leaving the one room, which was done", 1, true, "bath"],
    ["entering the other", 2, false, "hall"],
    ["entering the other, which was done", 2, true, "hall"],
  ])(
    "can still be changed and taken out when no answer comes to %s",
    async (_, at, isDone, remembered) => {
      const { element, server, press, text, problem, disabled } = await openHome();
      await press("Bath");
      let count = 0;
      server.onUpdate = () => (++count === at ? { error: LOST, isDone } : undefined);
      await press("Hall");
      expect(problem()).toContain("Not saved: ");
      expect(server.saved.assumed_rooms).toEqual({ lost: remembered });
      expect([undefined, null, remembered]).toContain(server.area);
      expect(disabled()).not.toContain(true);
      server.onUpdate = undefined;
      const { saved, area } = server;
      await press("Study");
      expect(text()).toBe("Entered in Home Assistant: Study");
      await press("No room");
      expect(server.area).toBeNull();
      // The same after the page was loaded again.
      element.remove();
      window.history.replaceState(null, "", "/again/topic-found");
      const again = await openHome(saved, { entities: entitiesIn(area) });
      await again.press("No room");
      expect(again.server.saved.assumed_rooms).toEqual({ lost: false });
      expect(again.server.area ?? null).toBeNull();
      expect(areasSent(again.server.sent)).toEqual(area ? [null] : []);
    },
  );

  it("is back in the earlier room when Home Assistant refuses only the next one", async () => {
    const { server, press, problem, pressed } = await openHome();
    await press("Bath");
    const refusal = { code: "not_found", message: "No such area" };
    server.onUpdate = ({ area_id }) =>
      area_id === "hall" ? { error: refusal, isDone: false } : undefined;
    await press("Hall");
    expect(problem()).toContain("Not saved: No such area");
    expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
    expect(server.area).toBe("bath");
    expect(pressed()[1]).toBe("true");
  });

  it("is back in the earlier room when the next one cannot be remembered", async () => {
    const { server, press, pressed } = await openHome();
    await press("Bath");
    server.failure["lovelace/config/save"] = { code: "unauthorized", message: "No" };
    await press("Hall");
    expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
    expect(server.area).toBe("bath");
    expect(pressed()[1]).toBe("true");
  });

  it("says what is on its way while Home Assistant still shows the earlier room", async () => {
    const { server, press, text, update, disabled, setArea } = await openHome({}, { isLate: true });
    await press("Bath");
    await update();
    await press("Hall");
    expect(text()).toBe("Not in Home Assistant yet: Hall");
    expect(disabled()).not.toContain(true);
    await update();
    expect(text()).toBe("Entered in Home Assistant: Hall");
    // Somebody has moved it back since, which is not what this page did.
    setArea("bath");
    await update();
    await press("No room");
    expect(areasSent(server.sent)).toEqual(["bath", null, "hall"]);
  });

  const quick = async (element: FoundCard, ...labels: string[]): Promise<void> => {
    for (const label of labels) {
      find<HTMLButtonElement>(element, `button[aria-label="${label}: Lost"]`).click();
      await element.updateComplete;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
    await element.updateComplete;
  };
  const refusing =
    (...areas: string[]) =>
    ({ area_id }: Call) =>
      areas.includes(area_id ?? "")
        ? { error: { code: "not_found", message: "No such area" }, isDone: false }
        : undefined;

  it.each([
    ["the second of two quick answers", [], ["Bath", "Hall"], ["hall"]],
    [
      "two quick answers after one that was carried out",
      ["Bath"],
      ["Hall", "Study"],
      ["hall", "study"],
    ],
    ["the first of two quick answers", [], ["Hall", "Bath"], ["hall"]],
  ])("keeps what was really carried out when %s is refused", async (_, before, labels, refused) => {
    for (const isLate of [false, true]) {
      window.history.replaceState(null, "", `/home-${Math.random()}/topic-found`);
      const { element, server, press, pressed, text, update } = await openHome({}, { isLate });
      for (const label of before) await press(label);
      server.onUpdate = refusing(...refused);
      await quick(element, ...labels);
      await update();
      expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
      expect(server.area).toBe("bath");
      expect(pressed()[1]).toBe("true");
      if (refused.length === 1 && labels[0] === "Hall") expect(text()).toContain("Bath");
      element.remove();
    }
  });

  it.each([
    ["another room", ["Bath"], ["Hall", "Study"], ["hall"], "study"],
    ["no room", ["Bath"], ["Hall", "No room"], ["hall"], false],
    ["two that are refused", [], ["Hall", "Study"], ["hall", "study"], undefined],
    ["three of which the last is taken", [], ["Hall", "Study", "Bath"], ["hall", "study"], "bath"],
  ] as const)(
    "does not take a refused answer for the earlier one: %s",
    async (_, before, labels, refused, answer) => {
      const { element, server, press } = await openHome();
      for (const label of before) await press(label);
      server.onUpdate = refusing(...refused);
      await quick(element, ...labels);
      expect(server.saved.assumed_rooms).toEqual(
        answer === undefined ? undefined : { lost: answer },
      );
      expect(server.area ?? null).toBe(answer || null);
    },
  );

  /** Every pair of quick answers, with each step failing once in each way. */
  it.each(
    ["Bath", "Hall", "No room"].flatMap((one) =>
      ["Bath", "Hall", "No room"].map((two) => [one, two]),
    ),
  )(
    "never loses track of the room, whichever step fails: %s, then %s",
    async (...labels) => {
      const REFUSED = { code: "unknown_error", message: "No" };
      const ways = [
        { error: REFUSED, isDone: false },
        { error: LOST, isDone: false },
        { error: LOST, isDone: true },
      ];
      for (const isPlaced of [false, true])
        for (const way of ways)
          for (let failing = 1, count = failing; count >= failing; failing++) {
            store.relations = [UNCLEAR];
            window.history.replaceState(null, "", `/home-${Math.random()}/topic-found`);
            const { element, server, press } = await openHome();
            if (isPlaced) await press("Study");
            count = 0;
            server.onCall = () => (++count === failing ? way : undefined);
            await quick(element, ...labels);
            const seen = JSON.stringify({
              isPlaced,
              way,
              failing,
              area: server.area,
              saved: server.saved,
            });
            const answer = server.saved.assumed_rooms?.lost;
            // Another area than the remembered one would look like one that somebody else has set.
            expect([undefined, null, answer], seen).toContain(server.area);
            server.onCall = undefined;
            await press("No room");
            expect(server.area ?? null, seen).toBeNull();
            expect(server.saved.assumed_rooms, seen).toEqual({ lost: false });
            element.remove();
          }
    },
    20_000,
  );

  it("does not take an answer that was not saved for the earlier one", async () => {
    const { element, server, press } = await openHome();
    await press("Bath");
    server.failure["lovelace/config/save"] = { code: "unauthorized", message: "No" };
    server.onUpdate = ({ area_id }) => {
      // Back in the first room, so the next answer can be saved.
      if (area_id === "bath") server.failure = {};
      return undefined;
    };
    await quick(element, "Hall", "Study");
    expect(server.saved.assumed_rooms).toEqual({ lost: "study" });
    expect(server.area).toBe("study");
  });

  it("is back in its room when no room cannot be remembered", async () => {
    const { server, press, pressed } = await openHome();
    await press("Bath");
    server.failure["lovelace/config/save"] = { code: "unauthorized", message: "No" };
    await press("No room");
    expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
    expect(server.area).toBe("bath");
    expect(pressed()[1]).toBe("true");
  });

  it("says no room while Home Assistant still shows the earlier one", async () => {
    const { press, text, update, disabled } = await openHome({}, { isLate: true });
    await press("Bath");
    await update();
    await press("No room");
    expect(text()).toBe("No room is assumed");
    expect(disabled()).not.toContain(true);
    await update();
    expect(text()).toBe("No room is assumed");
  });

  it("says the last of several quick answers while none of them is shown yet", async () => {
    const { element, text, update, disabled } = await openHome({}, { isLate: true });
    await quick(element, "Bath", "Hall");
    expect(text()).toBe("Not in Home Assistant yet: Hall");
    expect(disabled()).not.toContain(true);
    await update();
    expect(text()).toBe("Entered in Home Assistant: Hall");
  });

  it("leaves an area alone that somebody sets while an answer waits for its turn", async () => {
    const { element, server, press, setArea } = await openHome();
    await press("Bath");
    server.onUpdate = ({ area_id }) => {
      if (area_id === "hall") setTimeout(() => setArea("kitchen"));
      return undefined;
    };
    await quick(element, "Hall");
    await press("No room");
    expect(areasSent(server.sent)).toEqual(["bath", null, "hall"]);
  });

  it("goes to any other room also after the page was loaded again", async () => {
    store.relations = [];
    const { element, server, press, text, buttons, pressed } = await openHome(
      { assumed_rooms: { lost: "bath" } },
      { entities: entitiesIn("bath") },
    );
    expect(text()).toBe("Entered in Home Assistant: Bath");
    expect(buttons()).toEqual(["Bath: Lost", "Another room: Lost", "No room: Lost"]);
    expect(pressed()).toEqual(["true", "false", "false"]);
    await press("Another room");
    expect(findAll(element, ".answers button").map((it) => textOf(it).trim())).toEqual([
      "Attic",
      "Hall",
      "Kitchen",
      "Study",
    ]);
    await press("Hall");
    expect(server.saved.assumed_rooms).toEqual({ lost: "hall" });
    expect(server.area).toBe("hall");
  });

  it.each([["No room"], ["Hall"]])(
    "never takes away an area of somebody else that the page does not show yet: %s",
    async (label) => {
      const { server, press, problem } = await openHome();
      for (const room of ["Bath", "Hall", "Bath"]) await press(room);
      const sent = server.sent.length;
      server.area = "kitchen";
      await press(label);
      expect(problem()).toContain("Settled by another choice");
      expect(server.area).toBe("kitchen");
      expect(server.sent).toHaveLength(sent);
    },
  );

  it("leaves an area alone that somebody sets while the answer is being saved", async () => {
    const { server, press } = await openHome();
    await press("Bath");
    server.onUpdate = ({ area_id }) => {
      if (area_id === null) queueMicrotask(() => (server.area = "kitchen"));
      return undefined;
    };
    await press("Hall");
    expect(server.area).toBe("kitchen");
    expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
    expect(areasSent(server.sent)).toEqual(["bath", null]);
  });

  it("carries out quick answers one after the other", async () => {
    const { element, server, press } = await openHome();
    for (const label of ["Bath", "Hall"]) {
      find<HTMLButtonElement>(element, `button[aria-label="${label}: Lost"]`).click();
      await element.updateComplete;
    }
    await press("No room");
    expect(server.saved.assumed_rooms).toEqual({ lost: false });
    expect(areasSent(server.sent).at(-1)).toBeNull();
    expect(server.area).toBeNull();
    expect(server.sent.at(-1)!.type).toBe("lovelace/config/save");
  });

  it("keeps the earlier answer when Home Assistant refuses the next one", async () => {
    const { server, press, text, problem } = await openHome();
    await press("Bath");
    server.failure["config/device_registry/update"] = { code: "unauthorized", message: "No" };
    await press("Hall");
    expect(problem()).toContain("Not saved: No");
    expect(server.saved.assumed_rooms).toEqual({ lost: "bath" });
    server.failure = {};
    await press("Hall");
    expect(text()).toBe("Entered in Home Assistant: Hall");
  });

  it("is taken out again also before Home Assistant shows it", async () => {
    const { server, press, text, update } = await openHome({}, { isLate: true });
    await press("Bath");
    expect(text()).toBe("Not in Home Assistant yet: Bath");
    await press("No room");
    expect(areasSent(server.sent)).toEqual(["bath", null]);
    await update();
    expect(text()).toBe("No room is assumed");
  });

  it("stays left out with the same answers after a refusal", async () => {
    const { press, text, pressed, server, showLeftOut } = await openHome({
      assumed_rooms: { lost: false },
    });
    await showLeftOut();
    expect(text()).toBe("No room is assumed");
    expect(pressed()).toEqual(["false", "false", "false", "false", "true"]);
    await press("Study");
    expect(server.saved.assumed_rooms).toEqual({ lost: "study" });
  });

  it("never touches an area that somebody has set meanwhile", async () => {
    const { server, press, setArea, disabled, element } = await openHome({}, { isLate: true });
    await press("Bath");
    setArea("kitchen");
    await element.updateComplete;
    await press("No room");
    expect(areasSent(server.sent)).toEqual(["bath"]);
    // The button that was pressed last stays able to take the focus.
    expect(disabled()).toEqual([true, false, true, true, true]);
  });

  it("is still open where an area that was accepted once is gone", async () => {
    const { server, press, text } = await openHome({ assumed_rooms: { lost: "bath" } });
    expect(text()).toBe(QUESTION);
    await press("Bath");
    expect(areasSent(server.sent)).toEqual(["bath"]);
    expect(text()).toBe("Entered in Home Assistant: Bath");
  });

  it("is not asked about by others than administrators", async () => {
    const { line } = await openHome({}, { isAdmin: false });
    expect(line()).toBeUndefined();
  });

  it.each([
    ["it is hidden", { hide: ["binary_sensor.lost"] }, entities],
    ["it has a room", {}, [sensor("lost", "lost", "Lost", "kitchen"), ...placed]],
    ["only one of the rooms is left", { hide: ["binary_sensor.bath"] }, entities.slice(0, 3)],
  ])("is no question where %s", async (_, settings, some) => {
    const { line } = await openHome(settings, { entities: some });
    expect(line()).toBeUndefined();
  });

  it("names no room through a sensor that is hidden", async () => {
    const { buttons } = await openHome({ hide: ["binary_sensor.bath"] });
    expect(buttons().slice(0, 3)).toEqual(["Hall: Lost", "Study: Lost", "Another room: Lost"]);
  });
});
