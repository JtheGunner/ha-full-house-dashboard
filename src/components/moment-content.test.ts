import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, lampWithSwitch, LIGHT_PAIRS, PAIR } from "../../test/fixture";
import { find, findAll, mount, recordCalls, textOf } from "../../test/mount";
import { ownGrounds } from "../core/background-paint";
import { contrast, GRAPHIC_RATIO, parseColor } from "../core/color";
import type { MomentTile } from "../core/moment/tiles";
import { WARNING } from "../core/tokens";
import type { HomeAssistant, LovelaceCard, LovelaceCardConfig } from "../core/types";
import type { EmbeddedCard } from "../popup/embedded-card";
import type { MomentContentView } from "./moment-content";

const home = (language = "en"): HomeAssistant =>
  fixtureHass(
    { hall: "Hall" },
    [
      { id: "light.lamp", state: "on", area: "hall" },
      { id: "switch.coffee", area: "hall" },
      { id: "scene.cosy", area: "hall" },
      { id: "lock.door", state: "unlocked", area: "hall" },
    ],
    language,
  );

const tile = (id: string, extra: Partial<MomentTile> = {}): MomentTile => ({
  id,
  icon: "mdi:help",
  name: id,
  state: "off",
  isActive: false,
  tap: { automatic: id },
  ...extra,
});

const lamp = tile("light.lamp", {
  name: "Lamp",
  state: "On",
  isActive: true,
  kind: "light",
});

const show = (props: {
  hass?: HomeAssistant;
  dashboard?: object;
  tiles?: MomentTile[];
  cards?: unknown[];
  popup?: (target: unknown) => void;
}): Promise<MomentContentView> =>
  mount<MomentContentView>("fh-moment-content", {
    hass: home(),
    dashboard: { type: "custom:full-house" },
    popup: () => undefined,
    ...props,
  });

const tilesOf = (element: Element): HTMLElement[] => findAll(element, ".tile");

/** Card helpers that make a plain element for every config, and throw for the type "broken". */
function helpers(wait: Promise<void> = Promise.resolve()): LovelaceCardConfig[] {
  const made: LovelaceCardConfig[] = [];
  window.loadCardHelpers = async () => {
    await wait;
    return {
      createCardElement: (config) => {
        if (config.type === "broken") throw new Error("boom");
        made.push(config);
        return document.createElement("div") as unknown as LovelaceCard;
      },
    };
  };
  return made;
}

const embedded = (element: Element): EmbeddedCard[] =>
  findAll<EmbeddedCard>(element, "fh-embedded-card");

const isSettled = async (promise: Promise<void>): Promise<boolean> => {
  let isDone = false;
  void promise.then(() => (isDone = true));
  await new Promise((resolve) => setTimeout(resolve, 0));
  return isDone;
};

afterEach(() => {
  document.body.replaceChildren();
  delete window.loadCardHelpers;
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("fh-moment-content tiles", () => {
  it("stand in two equal columns, 60 px high, with name and state", async () => {
    const element = await show({ tiles: [lamp, tile("switch.coffee"), tile("scene.cosy")] });
    const grid = getComputedStyle(find(element, ".tiles"));
    expect(grid.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");
    expect(grid.gridAutoRows).toBe("60px");
    expect(grid.gap).toBe("8px");
    expect(tilesOf(element)).toHaveLength(3);
    expect(textOf(tilesOf(element)[0]!)).toBe("Lamp On");
  });

  it("let the state wrap and have the height for two lines of it below the name", async () => {
    const element = await show({ tiles: [tile("events")] });
    const label = getComputedStyle(find(element, ".tile .label"));
    const name = getComputedStyle(find(element, ".tile .name"));
    expect([label.whiteSpace, name.whiteSpace]).toEqual(["normal", "nowrap"]);
    const height = parseFloat(name.fontSize) * 1.3 + 2 * parseFloat(label.lineHeight);
    expect(height).toBeLessThan(60);
  });

  it("are no button without a tap", async () => {
    const element = await show({ tiles: [tile("events", { tap: undefined })] });
    expect(findAll(element, "button")).toHaveLength(0);
    expect(tilesOf(element)[0]!.localName).toBe("div");
  });

  it("toggle a light and say whether it is pressed", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const popup = vi.fn();
    const element = await show({ hass, tiles: [lamp, tile("scene.cosy")], popup });
    const [light, scene] = tilesOf(element);
    expect(light!.getAttribute("aria-pressed")).toBe("true");
    expect(scene!.hasAttribute("aria-pressed")).toBe(false);
    light!.click();
    expect(calls).toEqual([
      { domain: "light", service: "toggle", data: { entity_id: "light.lamp" } },
    ]);
    expect(popup).not.toHaveBeenCalled();
  });

  it.each([PAIR.switchId, PAIR.lampId])(
    "switch a lamp and its switch together at the switch under %s",
    async (id) => {
      const dashboard = { type: "", light_pairs: LIGHT_PAIRS };
      const servicesOf = async (on: boolean): Promise<unknown[]> => {
        const hass = fixtureHass({ hall: "Hall" }, lampWithSwitch("hall", { on }));
        const calls = recordCalls(hass);
        const element = await show({ hass, dashboard, tiles: [tile(id)] });
        tilesOf(element)[0]!.click();
        return calls;
      };
      const data = { entity_id: PAIR.switchId };
      expect(await servicesOf(true)).toEqual([{ domain: "light", service: "turn_off", data }]);
      expect(await servicesOf(false)).toEqual([{ domain: "light", service: "turn_on", data }]);
    },
  );

  it("open the popup of a switch and call no service", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const popup = vi.fn();
    const element = await show({ hass, tiles: [tile("switch.coffee")], popup });
    tilesOf(element)[0]!.click();
    expect(popup).toHaveBeenCalledWith({ entityId: "switch.coffee" });
    expect(calls).toEqual([]);
  });

  it("open a list, and go to a page", async () => {
    window.history.replaceState(null, "", "/lovelace/home");
    const popup = vi.fn();
    const list = { title: "Lights on", icon: "mdi:lightbulb", entities: ["light.lamp"] };
    const element = await show({
      tiles: [
        tile("lights", { tap: { popup: list } }),
        tile("events", { tap: { page: "topic-today" } }),
      ],
      popup,
    });
    const [lights, events] = tilesOf(element);
    lights!.click();
    expect(popup).toHaveBeenCalledWith(list);
    events!.click();
    expect(window.location.pathname).toBe("/lovelace/topic-today");
  });

  it.each(["lamplight", "rooms", "sky"])(
    "take the colour of their kind while active, in %s",
    async (style) => {
      const element = await show({
        dashboard: { type: "custom:full-house", style },
        tiles: [lamp, tile("switch.coffee", { kind: "media" })],
      });
      const [active, inactive] = tilesOf(element);
      expect(active!.classList.contains("on")).toBe(true);
      expect(active!.getAttribute("style")).toContain("--fh-accent:");
      expect(inactive!.classList.contains("on")).toBe(false);
      expect(inactive!.getAttribute("style")).toBe("");
    },
  );

  it.each(["focus", "theme"])("keep the one colour of %s", async (style) => {
    const element = await show({
      dashboard: { type: "custom:full-house", style },
      tiles: [lamp],
    });
    expect(element.getAttribute("look")).toBe(style);
    expect(tilesOf(element)[0]!.getAttribute("style")).toBe("");
  });

  it("warn of an open lock, not only with the colour of its kind", async () => {
    const element = await show({
      tiles: [
        tile("lock.door", { isActive: true, kind: "media" }),
        tile("switch.coffee", { isActive: true, kind: "media" }),
      ],
    });
    const [lock, other] = tilesOf(element);
    expect(WARNING).toBe("#be4a32");
    expect(lock!.getAttribute("style")).toContain(`--fh-accent: ${WARNING}`);
    expect(other!.getAttribute("style")).not.toContain(WARNING);
  });

  it.each(["lamplight", "rooms", "sky"] as const)(
    "stand out from an own background of %s",
    async (style) => {
      const backgrounds = { [style]: { colors: ["#ff0000"] } };
      const door = tile("lock.door", { isActive: true, kind: "media" });
      const accents = async (own?: object): Promise<string[]> => {
        const dashboard = { type: "custom:full-house", style, backgrounds: own };
        const element = await show({ dashboard, tiles: [lamp, door] });
        return tilesOf(element).map((each) => each.style.getPropertyValue("--fh-accent"));
      };
      const { rest, on } = ownGrounds(backgrounds, style, "light")!;
      const [builtIn, adapted] = [await accents(), await accents(backgrounds)];
      for (const [index, accent] of adapted.entries()) {
        expect(accent).not.toBe(builtIn[index]);
        for (const ground of [rest, on])
          expect(contrast(parseColor(accent)!, ground)).toBeGreaterThanOrEqual(GRAPHIC_RATIO);
      }
    },
  );

  it("keep their element when another one comes before them", async () => {
    const element = await show({ tiles: [lamp, tile("switch.coffee")] });
    const [first, second] = tilesOf(element);
    element.tiles = [tile("scene.cosy"), tile("switch.coffee"), lamp];
    await element.updateComplete;
    expect(tilesOf(element).slice(1)).toEqual([second, first]);
  });

  it("can name the same device twice", async () => {
    const element = await show({ tiles: [lamp, lamp] });
    element.tiles = [lamp, tile("switch.coffee"), lamp];
    await element.updateComplete;
    expect(tilesOf(element).map(textOf)).toEqual(["Lamp On", "switch.coffee off", "Lamp On"]);
  });

  it("are ready at once", async () => {
    const element = await show({ tiles: [lamp] });
    await expect(element.ready).resolves.toBeUndefined();
  });
});

describe("fh-moment-content without anything", () => {
  it.each([
    ["en", "Nothing right now"],
    ["de", "Gerade nichts"],
  ])("says so quietly in %s", async (language, text) => {
    const element = await show({ hass: home(language), tiles: [], cards: [] });
    expect(textOf(find(element, ".nothing"))).toBe(text);
    expect(tilesOf(element)).toHaveLength(0);
  });
});

describe("fh-moment-content cards", () => {
  it("shows why a card cannot be made, and the one after it", async () => {
    const made = helpers();
    const element = await show({ cards: [{ type: "broken" }, { type: "gauge" }] });
    await element.ready;
    const [broken, gauge] = embedded(element);
    expect(textOf(find(broken!, ".failed"))).toBe("This card could not be shown: boom");
    expect(gauge!.shadowRoot!.querySelector("div")).not.toBeNull();
    expect(made).toEqual([{ type: "gauge" }]);
  });

  it("shows the failure text for what is no card at all", async () => {
    const made = helpers();
    const element = await show({ cards: [null, "gauge", { type: "gauge" }] });
    await element.ready;
    expect(findAll(element, ".failed").map(textOf)).toEqual([
      "This card could not be shown: null",
      "This card could not be shown: gauge",
    ]);
    expect(embedded(element)).toHaveLength(1);
    expect(made).toEqual([{ type: "gauge" }]);
  });

  it("is ready only when every card is made, anew for new cards", async () => {
    let load: () => void = () => undefined;
    helpers(new Promise<void>((resolve) => (load = resolve)));
    const element = await show({ cards: [{ type: "gauge" }] });
    const first = element.ready;
    expect(await isSettled(first)).toBe(false);
    load();
    await first;
    expect(embedded(element)[0]!.shadowRoot!.querySelector("div")).not.toBeNull();
    expect(element.ready).toBe(first);
    element.cards = [{ type: "entities" }];
    const second = element.ready;
    expect(second).not.toBe(first);
    await second;
    expect(embedded(element)[0]!.card).toBeDefined();
  });

  it("is ready also when a card fails in a way that nobody foresaw", async () => {
    helpers();
    const element = await show({ cards: [{ type: "gauge" }, { type: "map" }] });
    embedded(element)[0]!.loaded = Promise.reject(new Error("boom"));
    element.cards = [{ type: "gauge" }, { type: "map" }];
    await expect(element.ready).resolves.toBeUndefined();
  });

  it("hands on a new hass without making the cards again", async () => {
    const made = helpers();
    const element = await show({ cards: [{ type: "gauge" }] });
    await element.ready;
    const [{ card }] = embedded(element) as [EmbeddedCard];
    const next = home();
    element.hass = next;
    element.cards = [{ type: "gauge" }];
    await element.ready;
    await embedded(element)[0]!.updateComplete;
    expect(embedded(element)[0]!.card).toBe(card);
    expect(card!.hass).toBe(next);
    expect(made).toHaveLength(1);
  });
});

describe("fh-moment-size", () => {
  let resize: (height: number) => void = () => undefined;
  const disconnect = vi.fn();

  const stubObserver = (): void => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: (entries: unknown[]) => void) {
          resize = (height) => callback([{ contentRect: { height } }]);
        }
        observe(): void {}
        disconnect = disconnect;
      },
    );
  };

  it("tells the height of the content when it changes", async () => {
    stubObserver();
    const element = await show({ tiles: [lamp] });
    const heights: number[] = [];
    element.addEventListener("fh-moment-size", (event) =>
      heights.push((event as CustomEvent<{ height: number }>).detail.height),
    );
    resize(60);
    resize(60);
    resize(128);
    expect(heights).toEqual([60, 128]);
    element.remove();
    expect(disconnect).toHaveBeenCalled();
  });

  it("is left out where the browser cannot watch sizes", async () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const element = await show({ tiles: [lamp] });
    expect(tilesOf(element)).toHaveLength(1);
    element.remove();
  });
});

describe("a card that asks for the details of Home Assistant", () => {
  it.each([
    ["hass-more-info", { entityId: "light.lamp" }],
    ["hass-action", { config: { entity: "light.lamp" }, action: "tap" }],
  ])("by %s gets our popup", async (name, detail) => {
    helpers();
    const popup = vi.fn();
    const element = await show({ cards: [{ type: "gauge" }], popup });
    const outside = vi.fn();
    element.addEventListener(name, outside);
    find(element, "fh-embedded-card").dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    expect(popup).toHaveBeenCalledWith({ entityId: "light.lamp" });
    expect(outside).not.toHaveBeenCalled();
  });
});
