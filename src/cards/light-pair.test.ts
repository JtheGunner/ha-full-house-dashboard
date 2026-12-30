import { afterEach, describe, expect, it } from "vitest";
import { lampWithSwitch, LIGHT_PAIRS, PAIR, fixtureHass } from "../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import type { FullHouseSlider } from "../components/slider";
import type { FullHouseSwitch } from "../components/switch";
import type { FullHouseConfig } from "../core/config";
import { forgetLampValues } from "../core/lamp-values";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { LightControls } from "../popup/controls/light-controls";
import { openPopup, updatePopup, type PopupTarget } from "../popup/controller";
import type { EmbeddedCard } from "../popup/embedded-card";
import type { FullHousePopup } from "../popup/popup";
import type { DevicesCard } from "./devices-card";
import type { EntityCard } from "./entity-card";
import type { HeaderCard } from "./header-card";
import type { RoomCard } from "./room-card";

const { switchId, lampId } = PAIR;
const dashboard: FullHouseConfig = { type: "", light_pairs: LIGHT_PAIRS };

/** The pair and a plain lamp in the hall; both devices of the pair have more than the light. */
const home = (on: boolean): HomeAssistant =>
  fixtureHass({ hall: "Hall" }, [
    ...lampWithSwitch("hall", { on }),
    { id: "sensor.wall_switch_power", state: "8", area: "hall", device: "wall_switch" },
    { id: "sensor.arc_lamp_signal", state: "-60", area: "hall", device: "arc_lamp" },
    { id: "light.shelf", area: "hall", attributes: { friendly_name: "Shelf" } },
  ]);
/** The switch is on for an hour, but the lamp does not answer. */
function away(): HomeAssistant {
  const hass = withState(home(true), lampId, "unavailable");
  hass.states[switchId]!.last_changed = new Date(Date.now() - 3_600_000).toISOString();
  return hass;
}

const card = <T extends EntityCard>(hass: HomeAssistant, config: object): Promise<T> =>
  mount<T>("fh-entity-card", { hass, config: { type: "", dashboard, ...config } });
const slider = (host: Element): FullHouseSlider => find<FullHouseSlider>(host, "fh-slider");
const slide = (element: Element, value: number): boolean =>
  slider(element).dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
const toggle = (host: Element): void =>
  find(find<FullHouseSwitch>(host, "fh-switch"), "button").click();

async function popup(hass: HomeAssistant, target: PopupTarget, config = dashboard) {
  openPopup(hass, config, target);
  const element = document.querySelector<FullHousePopup>("fh-popup")!;
  await element.updateComplete;
  return element;
}

afterEach(() => {
  forgetLampValues([lampId]);
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  forgetDashboards();
});

describe("a lamp and its switch on a card", () => {
  it.each([switchId, lampId])("are one light under %s", async (entity) => {
    const hass = home(true);
    const calls = recordCalls(hass);
    const element = await card(hass, { entity });
    expect(textOf(find(element, ".name"))).toBe("Arc lamp");
    expect(textOf(find(element, ".label"))).toBe("50 %");
    slide(element, 40);
    toggle(element);
    expect(calls.map(({ service, data }) => [service, data])).toEqual([
      ["turn_on", { entity_id: lampId, brightness_pct: 40 }],
      ["turn_off", { entity_id: switchId }],
    ]);
  });

  it("keep a name of the card", async () => {
    const element = await card(home(true), { entity: lampId, name: "Reading" });
    expect(textOf(find(element, ".name"))).toBe("Reading");
  });

  it("are off and not out of reach while the switch is off", async () => {
    const element = await card(home(false), { entity: switchId });
    expect(textOf(find(element, ".label"))).toBe("off");
    expect(findAll(element, ".missing")).toHaveLength(0);
    expect(slider(element).disabled).toBe(true);
  });

  it("can still be switched when the lamp does not answer", async () => {
    const hass = away();
    const calls = recordCalls(hass);
    const element = await card(hass, { entity: switchId });
    expect(textOf(find(element, ".label"))).toBe("On · lamp not reachable");
    expect(findAll(element, ".surface.on")).toHaveLength(1);
    expect(slider(element).disabled).toBe(true);
    toggle(element);
    expect(calls).toEqual([
      { domain: "light", service: "turn_off", data: { entity_id: switchId } },
    ]);
  });

  it("are switched at the switch by the round button of a row, too", async () => {
    const hass = home(true);
    const calls = recordCalls(hass);
    const element = await card(hass, { entity: lampId });
    element.pill = true;
    await element.updateComplete;
    expect(find<FullHouseSwitch>(element, "fh-switch").round).toBe(true);
    toggle(element);
    expect(calls).toEqual([
      { domain: "light", service: "turn_off", data: { entity_id: switchId } },
    ]);
  });

  it("follow both states", async () => {
    const hass = home(true);
    const element = await card(hass, { entity: switchId });
    element.hass = withState(hass, lampId, "on", { brightness: 255 });
    await element.updateComplete;
    expect(textOf(find(element, ".label"))).toBe("100 %");
    element.hass = withState(element.hass, switchId, "off");
    await element.updateComplete;
    expect(textOf(find(element, ".label"))).toBe("off");
  });

  it("are switched as one by an action of the card, too", async () => {
    const hass = withState(home(true), lampId, "off");
    const calls = recordCalls(hass);
    const element = await card(hass, { entity: lampId, tap_action: { action: "toggle" } });
    find(element, ".cover").click();
    expect(calls.map(({ service, data }) => [service, data?.entity_id])).toEqual([
      ["turn_on", switchId],
      ["turn_on", lampId],
    ]);
  });

  it("are not followed by an action that switches something else", async () => {
    const tap_action = { action: "perform-action", perform_action: "script.leave" };
    const element = await card(home(true), { entity: lampId, tap_action });
    expect(await askedBy(element, ".cover")).toEqual([{ entity: switchId, tap_action }]);
  });
});

/** What Home Assistant is given to do after a tap. */
async function askedBy(element: Element, selector: string): Promise<unknown[]> {
  const asked: unknown[] = [];
  element.addEventListener("hass-action", (event) =>
    asked.push((event as CustomEvent<{ config: unknown }>).detail.config),
  );
  find(element, selector).click();
  return asked;
}

describe("a tap on a lamp and its switch that Home Assistant asks about first", () => {
  const confirmation = { text: "Sure?" };
  const tap_action = { action: "toggle", confirmation };
  const onCard = (hass: HomeAssistant): Promise<Element> =>
    card(hass, { entity: lampId, tap_action });
  const onTile = (hass: HomeAssistant): Promise<Element> => {
    const buttons = [{ entity: lampId, tap_action }];
    const config = { type: "", dashboard, room: "hall", buttons };
    return mount<RoomCard>("fh-room-card", { hass, config });
  };
  const places = [
    ["card", onCard, ".cover"],
    ["button of a tile", onTile, ".device"],
  ] as const;
  const cases = [
    ["on", "on", "turn_off", [switchId]],
    ["on", "off", "turn_on", [switchId, lampId]],
    ["on", "unavailable", "turn_off", [switchId]],
    ["off", "off", "turn_on", [switchId, lampId]],
    ["off", "unavailable", "turn_on", [switchId]],
  ] as const;

  describe.each(places)("on a %s", (_place, show, selector) => {
    it.each(cases)("goes by what is shown with %s and %s", async (on, lamp, service, entity_id) => {
      const hass = withState(withState(home(true), switchId, on), lampId, lamp);
      const calls = recordCalls(hass);
      expect(await askedBy(await show(hass), selector)).toEqual([
        {
          entity: switchId,
          tap_action: {
            action: "perform-action",
            perform_action: `light.${service}`,
            target: { entity_id },
            confirmation,
          },
        },
      ]);
      expect(calls).toEqual([]);
    });
  });
});

it("a list with both shows one light, and keeps its config", async () => {
  const entities = [lampId, "light.shelf", { entity: switchId }];
  const config = { type: "", dashboard, entities };
  const element = await mount<DevicesCard>("fh-devices-card", { hass: home(true), config });
  const shown = findAll<EntityCard>(element, "fh-entity-card").map(({ config }) => config!.entity);
  expect(shown).toEqual([lampId, "light.shelf"]);
  expect(element.config!.entities).toBe(entities);
});

describe("a lamp and its switch on the tile of the room", () => {
  const tile = (hass: HomeAssistant, extra: object = {}): Promise<RoomCard> =>
    mount<RoomCard>("fh-room-card", {
      hass,
      config: { type: "", dashboard, room: "hall", ...extra },
    });

  it("count as one light", async () => {
    const element = await tile(home(true));
    expect(textOf(find(element, ".label"))).toBe("1 light on");
    expect(findAll(element, ".device").map((icon) => icon.getAttribute("aria-label"))).toEqual([
      "Shelf: off",
      "Arc lamp: 50 %",
    ]);
    element.hass = withState(home(true), lampId, "off");
    await element.updateComplete;
    expect(textOf(find(element, ".label"))).toBe("All off");
  });

  describe.each([switchId, lampId])("as a value or second line under %s", (id) => {
    const texts = async (hass: HomeAssistant, attribute?: string): Promise<string[]> => {
      const value = { value_entity: id, value_attribute: attribute };
      const subtitle = { subtitle_entity: id, subtitle_attribute: attribute };
      const element = await tile(hass, { ...value, ...subtitle });
      return [".temperature", ".label"].map((selector) => textOf(find(element, selector)));
    };

    it("say what the light does", async () => {
      expect(await texts(home(true))).toEqual(["on", "on"]);
      expect(await texts(home(false))).toEqual(["off", "off"]);
      expect(await texts(withState(home(true), lampId, "off"))).toEqual(["off", "off"]);
      const text = "On · lamp not reachable";
      expect(await texts(away())).toEqual([text, text]);
      expect(await texts(withState(home(true), switchId, "unavailable"))).toEqual([
        "unavailable",
        "unavailable",
      ]);
    });

    it("have the attributes of the lamp, and those only the switch has", async () => {
      expect(await texts(home(true), "brightness")).toEqual(["128", "128"]);
      expect(await texts(home(false), "brightness")).toEqual(["–", "–"]);
      const hass = withState(home(true), switchId, "on", { relay: 2 });
      expect(await texts(hass, "relay")).toEqual(["2", "2"]);
    });

    it("follow the lamp", async () => {
      const hass = home(true);
      const element = await tile(hass, { value_entity: id, value_attribute: "brightness" });
      element.hass = withState(hass, lampId, "on", { brightness: 255 });
      await element.updateComplete;
      expect(textOf(find(element, ".temperature"))).toBe("255");
    });
  });

  it("have one button where both were chosen, which goes to the switch", async () => {
    const hass = home(false);
    const calls = recordCalls(hass);
    const element = await tile(hass, { buttons: [lampId, switchId] });
    const [button, ...others] = findAll(element, ".device");
    expect(others).toHaveLength(0);
    button!.click();
    expect(calls).toEqual([{ domain: "light", service: "turn_on", data: { entity_id: switchId } }]);
  });
});

describe("a lamp and its switch in the header", () => {
  const lightsOn = async (hass: HomeAssistant): Promise<string | undefined> => {
    const config = { type: "", dashboard };
    const element = await mount<HeaderCard>("fh-header-card", { hass, config });
    const chip = findAll(element, "button, .chip").find((item) => /lights? on/.test(textOf(item)));
    return chip && /\d+ lights? on/.exec(textOf(chip))![0];
  };

  it("count as one light that is on, also when the lamp does not answer", async () => {
    expect(await lightsOn(home(true))).toBe("1 light on");
    expect(await lightsOn(away())).toBe("1 light on");
    expect(await lightsOn(home(false))).toBe("0 lights on");
    expect(await lightsOn(withState(home(true), lampId, "off"))).toBe("0 lights on");
  });

  it("are switched off at the switch", async () => {
    const hass = home(true);
    const calls = recordCalls(hass);
    const element = await popup(hass, {
      title: "1 light on",
      icon: "mdi:lightbulb-outline",
      entities: [switchId],
      allOff: true,
    });
    find(element, ".wide").click();
    expect(calls).toEqual([
      { domain: "light", service: "turn_off", data: { entity_id: [switchId] } },
    ]);
  });
});

describe("the popup of a lamp and its switch", () => {
  const label = (element: Element): string => textOf(find(element, ".label > :first-child"));
  const embedded = (element: Element) =>
    findAll<EmbeddedCard>(element, "fh-embedded-card").map(({ config }) => config!);

  it("has the name of the lamp, the history of the switch and both devices", async () => {
    const element = await popup(home(true), { entityId: lampId });
    expect(textOf(find(element, "h2"))).toBe("Arc lamp");
    expect(label(element)).toBe("Hall · 50 %");
    const [device, history] = embedded(element);
    expect(history!.entities).toEqual([switchId]);
    expect(device!.entities).toEqual(["sensor.wall_switch_power", "sensor.arc_lamp_signal"]);
  });

  it("says that the lamp does not answer, in a space that is always there", async () => {
    const hass = away();
    const element = await popup(hass, { entityId: switchId });
    const text = "Hall · On · lamp not reachable";
    expect(label(element)).toBe(text);
    expect(findAll(element, "fh-switch")).toHaveLength(1);
    updatePopup(withState(home(true), lampId, "on"));
    await element.updateComplete;
    expect(label(element)).toBe("Hall · 50 %");
    expect(find(element, "[data-text]").dataset.text).toBe(text);
  });

  it("opens the details of the switch", async () => {
    const root = document.createElement("home-assistant");
    document.body.append(root);
    const opened = new Promise((resolve) =>
      root.addEventListener("hass-more-info", (event) => resolve((event as CustomEvent).detail)),
    );
    const element = await popup(home(true), { entityId: lampId });
    find(element, ".details").click();
    expect(await opened).toEqual({ entityId: switchId });
  });

  it("takes its own content from the switch, and that of the lamp again once released", async () => {
    const entities = { [switchId]: { title: "Both" }, [lampId]: { title: "Alone" } };
    const popups = { popups: { entities } };
    const both = await popup(home(true), { entityId: lampId }, { ...dashboard, ...popups });
    expect(textOf(find(both, "h2"))).toBe("Both");
    both.close();
    const released = { type: "", light_pairs: { [switchId]: false as const }, ...popups };
    const alone = await popup(home(true), { entityId: lampId }, released);
    expect(textOf(find(alone, "h2"))).toBe("Alone");
  });
});

describe("the controls of a lamp and its switch", () => {
  const controls = (hass: HomeAssistant): Promise<LightControls> =>
    mount<LightControls>("fh-light-controls", { hass, entity: switchId, dashboard });
  const values = (element: Element): string[] => findAll(element, ".value").map(textOf);

  it("turn the light on with a value, and show it while the lamp is starting", async () => {
    const hass = home(false);
    const calls = recordCalls(hass);
    const element = await controls(hass);
    expect(values(element)).toEqual(["–", "–", "–"]);
    slide(element, 30);
    await element.updateComplete;
    expect(calls).toEqual([{ domain: "light", service: "turn_on", data: { entity_id: switchId } }]);
    expect(values(element)).toEqual(["30 %", "–", "–"]);
    expect(slider(element).value).toBe(30);
    const card = await mount<EntityCard>("fh-entity-card", {
      hass,
      config: { type: "", dashboard, entity: switchId },
    });
    const on = withState(hass, switchId, "on");
    on.states[switchId]!.last_changed = new Date().toISOString();
    card.hass = element.hass = on;
    await element.updateComplete;
    expect(values(element)).toEqual(["30 %", "–", "–"]);
    expect(slider(element).disabled).toBe(false);
    card.hass = element.hass = withState(on, lampId, "on", { brightness: 255 });
    expect(calls.at(-1)!.data).toEqual({ entity_id: lampId, brightness_pct: 30 });
  });

  it("are pale and locked when the lamp does not answer", async () => {
    const element = await controls(away());
    const sliders = findAll<FullHouseSlider>(element, "fh-slider");
    expect(sliders.map(({ disabled }) => disabled)).toEqual([true, true, true]);
    expect(findAll<HTMLButtonElement>(element, ".color").every(({ disabled }) => disabled)).toBe(
      true,
    );
    expect(values(element)).toEqual(["–", "–", "–"]);
  });
});
