import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import {
  everythingIn,
  find,
  findAll,
  mount,
  recordCalls,
  textOf,
  withState,
} from "../../test/mount";
import { withSocket, WASHER } from "../../test/washer";
import { accentStyle } from "../core/accent";
import { forgetDashboards } from "../core/shown-dashboard";
import { CLIMATE, COVER, FAN, MEDIA } from "../core/features";
import type { TopicsConfig } from "../core/config";
import type { HomeAssistant } from "../core/types";
import type { FullHouseSlider } from "../components/slider";
import type { FullHouseSwitch } from "../components/switch";
import { cardStyles, homeOf } from "./base-card";
import type { EntityCard } from "./entity-card";

const hass = (): HomeAssistant =>
  fixtureHass({ living: "Living room" }, [
    {
      id: "light.lamp",
      state: "on",
      area: "living",
      attributes: {
        friendly_name: "Living room lamp",
        brightness: 128,
        supported_color_modes: ["brightness"],
      },
    },
    {
      id: "climate.heating",
      state: "heat",
      area: "living",
      attributes: { temperature: 21, target_temp_step: 0.5, min_temp: 5, max_temp: 22 },
    },
    {
      id: "cover.blind",
      state: "open",
      area: "living",
      attributes: { current_position: 40, supported_features: COVER.POSITION },
    },
    {
      id: "media_player.tv",
      state: "playing",
      area: "living",
      attributes: { supported_features: MEDIA.PAUSE },
    },
    { id: "switch.gone", state: "unavailable", area: "living" },
  ]);

const card = (home: HomeAssistant, entity: string, extra: object = {}): Promise<EntityCard> =>
  mount<EntityCard>("fh-entity-card", { hass: home, config: { type: "", entity, ...extra } });

const slide = (element: Element, value: number): boolean =>
  find(element, "fh-slider").dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));

afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  forgetDashboards();
});

describe("fh-entity-card", () => {
  it("needs an entity", () => {
    const element = document.createElement("fh-entity-card") as EntityCard;
    expect(() => element.setConfig({ type: "" } as never)).toThrow(/entity is required/);
  });

  it.each(["text", "input_text"])("shows a secret %s nowhere", async (domain) => {
    const id = `${domain}.code`;
    const attributes = { friendly_name: "Code", mode: "password" };
    const home = fixtureHass({}, [{ id, state: "open-sesame-4711", attributes }]);
    home.formatEntityState = ({ state }) => `<${state}>`;
    const element = await card(home, id);
    expect(textOf(find(element, ".label"))).toBe("••••••");
    expect(everythingIn(document)).not.toContain("open-sesame");
  });

  it("drops the room from the name, except in lists that mix rooms", async () => {
    const home = hass();
    expect(textOf(find(await card(home, "light.lamp"), ".name"))).toBe("Lamp");
    expect(textOf(find(await card(home, "light.lamp", { full_name: true }), ".name"))).toBe(
      "Living room lamp",
    );
  });

  it("switches with the switch, which moves at once", async () => {
    const home = hass();
    const calls = recordCalls(home);
    const toggle = find<FullHouseSwitch>(await card(home, "light.lamp"), "fh-switch");
    await toggle.updateComplete;
    const button = find(toggle, "button");
    expect(button.getAttribute("aria-label")).toBe("Lamp");
    expect(button.getAttribute("aria-checked")).toBe("true");
    button.click();
    await toggle.updateComplete;
    expect(button.getAttribute("aria-checked")).toBe("false");
    expect(calls).toEqual([
      { domain: "light", service: "turn_off", data: { entity_id: "light.lamp" } },
    ]);
  });

  it("marks what is on, and follows the style of the dashboard", async () => {
    const on = await card(hass(), "light.lamp");
    expect(find(on, ".surface").classList.contains("on")).toBe(true);
    expect(on.getAttribute("look")).toBe("lamplight");
    const dashboard = { type: "", style: "sky" as const };
    const off = await card(withState(hass(), "light.lamp", "off"), "light.lamp", { dashboard });
    expect(find(off, ".surface").classList.contains("on")).toBe(false);
    expect(off.getAttribute("look")).toBe("sky");
    expect(document.documentElement.dataset.fhStyle).toBe("sky");
  });

  it("draws the ring for keyboard focus inside the card, where it can be seen", () => {
    const rule = /\.cover:focus-visible::before \{[^}]*outline-offset: (-?\d+)px/.exec(
      cardStyles.cssText,
    );
    expect(Number(rule?.[1])).toBeLessThan(0);
  });

  it("keeps the state on one line, so that a long title does not change the height", () => {
    const rule = /\n {2}\.label \{[^}]*\}/.exec(cardStyles.cssText)?.[0];
    expect(rule).toContain("white-space: nowrap");
    expect(rule).toContain("text-overflow: ellipsis");
  });

  it("changes the volume of what is playing", async () => {
    const player = { supported_features: MEDIA.VOLUME, volume_level: 0.35 };
    const home = withState(hass(), "media_player.tv", "playing", player);
    const calls = recordCalls(home);
    slide(await card(home, "media_player.tv"), 50);
    expect(calls.map(({ service, data }) => [service, data?.volume_level])).toEqual([
      ["volume_set", 0.5],
    ]);
  });

  it("dims a light and moves a cover", async () => {
    const home = hass();
    const calls = recordCalls(home);
    slide(await card(home, "light.lamp"), 30);
    slide(await card(home, "cover.blind"), 80);
    expect(calls.map(({ service, data }) => [service, data])).toEqual([
      ["turn_on", { entity_id: "light.lamp", brightness_pct: 30 }],
      ["set_cover_position", { entity_id: "cover.blind", position: 80 }],
    ]);
  });

  it("does not open a garage door with its slider, only moves one that is open", async () => {
    const door = (state: string) =>
      withState(hass(), "cover.blind", state, { device_class: "garage" });
    const isOff = async (state: string): Promise<boolean> =>
      find<FullHouseSlider>(await card(door(state), "cover.blind"), "fh-slider").disabled;
    expect(await isOff("closed")).toBe(true);
    expect(await isOff("open")).toBe(false);
  });

  it("switches a siren only off", async () => {
    const siren = (state: string) =>
      fixtureHass({}, [{ id: "switch.siren", key: "siren", device: "siren", state }]);
    expect(findAll(await card(siren("off"), "switch.siren"), "fh-switch")).toHaveLength(0);
    expect(findAll(await card(siren("on"), "switch.siren"), "fh-switch")).toHaveLength(1);
  });

  it("offers no control that the device does not support", async () => {
    const none = { supported_features: 0 };
    const cover = withState(hass(), "cover.blind", "open", none);
    expect(findAll(await card(cover, "cover.blind"), "fh-slider")).toHaveLength(0);
    const player = withState(hass(), "media_player.tv", "playing", none);
    expect(findAll(await card(player, "media_player.tv"), ".control > *")).toHaveLength(0);
  });

  it("keeps the controls of a device that is off, without effect", async () => {
    const states: [entity: string, on: string, off: string, attributes: object][] = [
      ["light.lamp", "on", "off", {}],
      ["climate.heating", "heat", "off", {}],
      [
        "media_player.tv",
        "playing",
        "idle",
        { supported_features: MEDIA.PAUSE | MEDIA.VOLUME, volume_level: 0.4 },
      ],
    ];
    for (const [entity, on, off, attributes] of states) {
      const controls = async (state: string) =>
        findAll(
          await card(withState(hass(), entity, state, { ...attributes }), entity),
          ".control > *",
        ) as (HTMLElement & { disabled: boolean })[];
      const [whileOn, whileOff] = [await controls(on), await controls(off)];
      expect(whileOff.map((control) => control.localName)).toEqual(
        whileOn.map((control) => control.localName),
      );
      expect(whileOn.some((control) => control.disabled)).toBe(false);
      expect(whileOff.every((control) => control.disabled)).toBe(true);
    }
  });

  it("keeps the height of a thermostat that has a range while it is on", async () => {
    const range = { temperature: null, supported_features: CLIMATE.RANGE };
    const home = withState(hass(), "climate.heating", "heat_cool", range);
    const buttons = findAll(await card(home, "climate.heating"), ".control button");
    expect(buttons.map((button) => (button as HTMLButtonElement).disabled)).toEqual([
      true,
      true,
      true,
    ]);
  });

  it("has no brightness for a light that cannot be dimmed", async () => {
    const plain = { supported_color_modes: ["onoff"] };
    const home = withState(hass(), "light.lamp", "on", plain);
    expect(findAll(await card(home, "light.lamp"), ".control")).toHaveLength(0);
  });

  it("pauses and plays, each only if the player can", async () => {
    const home = hass();
    const calls = recordCalls(home);
    find(await card(home, "media_player.tv"), ".control button").click();
    const paused = withState(home, "media_player.tv", "paused");
    expect(findAll(await card(paused, "media_player.tv"), ".control button")).toHaveLength(0);
    const player = { supported_features: MEDIA.PLAY };
    const playable = withState(home, "media_player.tv", "paused", player);
    find(await card(playable, "media_player.tv"), ".control button").click();
    expect(calls.map(({ service }) => service)).toEqual(["media_pause", "media_play"]);
  });

  it("switches a fan only if it can", async () => {
    const fan = (supported_features: number): HomeAssistant =>
      fixtureHass({}, [{ id: "fan.a", state: "off", attributes: { supported_features } }]);
    expect(findAll(await card(fan(FAN.TURN_OFF), "fan.a"), "fh-switch")).toHaveLength(0);
    const home = fan(FAN.TURN_ON);
    const calls = recordCalls(home);
    find(await card(home, "fan.a"), "fh-switch")
      .shadowRoot!.querySelector("button")!
      .click();
    expect(calls[0]?.service).toBe("turn_on");
  });

  it("offers no control for a device that is not available", async () => {
    const element = await card(hass(), "switch.gone");
    expect(findAll(element, "fh-switch")).toHaveLength(0);
    expect(find(element, ".surface").classList.contains("missing")).toBe(true);
    expect(textOf(find(element, ".label"))).toBe("Not available");
  });

  it("survives an entity that no longer exists", async () => {
    expect(textOf(find(await card(hass(), "light.deleted"), ".name"))).toBe("light.deleted");
  });

  it("opens the popup with a tap on the name", async () => {
    find(await card(hass(), "light.lamp"), "button.text").click();
    expect(document.querySelector("fh-popup")).not.toBeNull();
  });

  it("draws again only when its own entity changes", async () => {
    const home = hass();
    const element = await card(home, "light.lamp");
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    element.hass = withState(home, "media_player.tv", "paused");
    await element.updateComplete;
    expect(render).not.toHaveBeenCalled();
    element.hass = withState(home, "light.lamp", "off");
    await element.updateComplete;
    expect(render).toHaveBeenCalledOnce();
  });
});

describe("the socket of a machine", () => {
  const switches = async (topics?: TopicsConfig): Promise<number> => {
    const element = await card(withSocket(), "switch.plug", { dashboard: { type: "x", topics } });
    return findAll(element, "fh-switch").length;
  };

  it("has no switch on its card, but opens its popup", async () => {
    expect(await switches()).toBe(0);
    find(await card(withSocket(), "switch.plug"), "button.text").click();
    expect(document.querySelector("fh-popup")).not.toBeNull();
  });

  it("has its switch only when the user says so, not when the machine is left out", async () => {
    expect(await switches({ switchable: ["switch.plug"] })).toBe(1);
    expect(await switches({ leave_out: [WASHER] })).toBe(0);
  });

  it("has none on the card of a group with it, also when that names its members later", async () => {
    const group = (members?: string[]): FixtureEntity => ({
      id: "switch.all",
      state: "on",
      attributes: { entity_id: members },
    });
    const element = await card(withSocket("on", group()), "switch.all");
    expect(findAll(element, "fh-switch")).toHaveLength(1);
    element.hass = {
      ...element.hass!,
      states: {
        ...element.hass!.states,
        "switch.all": withSocket("on", group(["switch.plug"])).states["switch.all"]!,
      },
    };
    await element.updateComplete;
    expect(findAll(element, "fh-switch")).toHaveLength(0);
  });

  it("follows the settings of the dashboard a card was added to by hand", async () => {
    const strategy = { type: "custom:full-house", topics: { switchable: ["switch.plug"] } };
    const callWS = (async () => ({ strategy })) as HomeAssistant["callWS"];
    const element = await card({ ...withSocket(), callWS }, "switch.plug", {
      dashboard: undefined,
    });
    expect(findAll(element, "fh-switch")).toHaveLength(0);
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    expect(findAll(element, "fh-switch")).toHaveLength(1);
  });
});

describe("options of fh-entity-card", () => {
  afterEach(() => {
    document.documentElement.lang = "";
  });

  const rejected = (config: object): void => {
    const element = document.createElement("fh-entity-card") as EntityCard;
    element.setConfig({ type: "", entity: "light.lamp", ...config });
  };

  it("names the option it cannot use", () => {
    expect(() => rejected({ entity: undefined })).toThrow("Full House: entity is required");
    expect(() => rejected({ entity: "lamp" })).toThrow(/Full House: entity needs an entity/);
    expect(() => rejected({ name: 5 })).toThrow(/Full House: name needs a text/);
    expect(() => rejected({ full_name: "yes" })).toThrow(/full_name must be true or false/);
    expect(() => rejected({ icon: 5 })).toThrow(/icon needs a text/);
    expect(() => rejected({ color: "red" })).toThrow(/color must look like/);
    expect(() => rejected({ hide_control: "yes" })).toThrow(/hide_control must be true or false/);
    expect(() => rejected({ tap_action: "toggle" })).toThrow(/tap_action needs an action/);
    document.documentElement.lang = "de";
    expect(() => rejected({ entity: null })).toThrow("Full House: entity fehlt");
  });

  it("takes its own icon, and the automatic name for an empty one", async () => {
    const element = await card(hass(), "light.lamp", { icon: "mdi:sofa", name: "" });
    expect(find<HTMLElement & { icon?: string }>(element, ".icon ha-icon").icon).toBe("mdi:sofa");
    expect(textOf(find(element, ".name"))).toBe("Lamp");
  });

  it.each(["200, 30, 30", [200, 30, 30]])("takes its own colour, legible: %s", async (color) => {
    const expected = document.createElement("div");
    expected.setAttribute("style", accentStyle("200, 30, 30", "lamplight", "light"));
    const element = await card(hass(), "light.lamp", { color });
    expect(find(element, ".surface").style.getPropertyValue("--fh-accent")).toBe(
      expected.style.getPropertyValue("--fh-accent"),
    );
  });

  describe("a warm light in the style sky", () => {
    const sky = { type: "custom:full-house", style: "sky" };
    const accentOf = async (state: string, config: object = {}): Promise<string> => {
      const element = await card(withState(hass(), "light.lamp", state), "light.lamp", {
        dashboard: sky,
        ...config,
      });
      return find(element, ".surface").style.getPropertyValue("--fh-accent");
    };
    const expected = (ground: "on" | "rest", isLight: boolean): string =>
      /--fh-accent: (#\w+)/.exec(accentStyle("#ffc05c", "sky", "light", { ground, isLight }))![1]!;

    it("stands out from its card, on or at rest", async () => {
      expect(await accentOf("on")).toBe(expected("on", true));
      expect(await accentOf("off")).toBe(expected("rest", true));
    });

    it("is left to a colour of its own", async () => {
      expect(await accentOf("on", { color: "255, 192, 92" })).toBe(expected("on", false));
    });
  });

  it("has one colour in the style focus, also with a colour of its own", async () => {
    const dashboard = { type: "custom:full-house", style: "focus" };
    const element = await card(hass(), "light.lamp", { color: "200, 30, 30", dashboard });
    expect(find(element, ".surface").style.getPropertyValue("--fh-accent")).toBe("");
  });

  it("can do without the control, but keeps the switch", async () => {
    const element = await card(hass(), "light.lamp", { hide_control: true });
    expect(findAll(element, ".control")).toHaveLength(0);
    expect(findAll(element, "fh-switch")).toHaveLength(1);
  });

  it("runs the chosen action of a tap instead of opening the popup", async () => {
    const actions: unknown[] = [];
    const listen = (event: Event): void => void actions.push((event as CustomEvent).detail);
    document.body.addEventListener("hass-action", listen);
    const tap_action = { action: "toggle" };
    find(await card(hass(), "light.lamp", { tap_action }), "button.text").click();
    document.body.removeEventListener("hass-action", listen);
    expect(actions).toEqual([{ config: { entity: "light.lamp", tap_action }, action: "tap" }]);
    expect(document.querySelector("fh-popup")).toBeNull();
  });
});

describe("colour of a device", () => {
  const surface = async (home: HomeAssistant, entity: string, style?: "lamplight" | "rooms") => {
    const dashboard = { type: "custom:full-house" as const, ...(style && { style }) };
    return find(await card(home, entity, { dashboard }), ".surface");
  };
  const color = ({ style }: HTMLElement): string => style.getPropertyValue("--fh-switch-on");

  it("keeps the card of an idle thermostat back and its switch coloured", async () => {
    const home = withState(hass(), "climate.heating", "heat", { hvac_action: "idle" });
    const element = await surface(home, "climate.heating", "lamplight");
    expect(element.classList.contains("on")).toBe(false);
    expect(color(element)).toBe("#9c523b");
  });

  it("follows the light of the lamp", async () => {
    const home = withState(hass(), "light.lamp", "on", { rgb_color: [120, 40, 40] });
    expect(color(await surface(home, "light.lamp", "lamplight"))).toBe("#782828");
  });

  it("is that of its room in the style rooms, and none in focus", async () => {
    const [tv, lamp] = [
      await surface(hass(), "media_player.tv", "rooms"),
      await surface(hass(), "light.lamp", "rooms"),
    ];
    expect(color(tv)).not.toBe("");
    expect(color(tv)).toBe(color(lamp));
    const dashboard = { type: "custom:full-house", style: "focus" };
    expect(color(find(await card(hass(), "light.lamp", { dashboard }), ".surface"))).toBe("");
  });
});

describe("thermostat buttons", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const temperatures = (calls: ReturnType<typeof recordCalls>): unknown[] =>
    calls.map((call) => call.data?.temperature);
  const [LESS, TARGET, MORE] = [0, 1, 2];
  const button = (element: Element, index: number): HTMLElement =>
    findAll(element, ".control button")[index]!;

  it("counts every quick tap, before the thermostat has answered", async () => {
    const home = hass();
    const calls = recordCalls(home);
    const element = await card(home, "climate.heating");
    button(element, LESS).click();
    button(element, LESS).click();
    await element.updateComplete;
    button(element, LESS).click();
    await element.updateComplete;
    expect(temperatures(calls)).toEqual([20.5, 20, 19.5]);
    expect(textOf(button(element, TARGET))).toBe("19.5°");
  });

  it("says below the name how warm it is, also while another target is chosen", async () => {
    const measured = { ...hass().states["climate.heating"]!.attributes, current_temperature: 19.5 };
    const element = await card(
      withState(hass(), "climate.heating", "heat", measured),
      "climate.heating",
    );
    const label = (): string => textOf(find(element, ".label"));
    expect([label(), textOf(button(element, TARGET))]).toEqual(["heat · 19.5°", "21°"]);
    button(element, MORE).click();
    await element.updateComplete;
    expect([label(), textOf(button(element, TARGET))]).toEqual(["heat · 19.5°", "21.5°"]);
  });

  it("stops at the limits of the device", async () => {
    const home = hass();
    const calls = recordCalls(home);
    const element = await card(home, "climate.heating");
    for (let tap = 0; tap < 4; tap++) button(element, MORE).click();
    expect(calls.at(-1)?.data?.temperature).toBe(22);
  });

  it("goes on from the device's value once it has answered", async () => {
    const home = hass();
    const calls = recordCalls(home);
    const element = await card(home, "climate.heating");
    button(element, LESS).click();
    element.hass = withState(home, "climate.heating", "heat", { temperature: 20.5 });
    await element.updateComplete;
    element.hass = withState(home, "climate.heating", "heat", { temperature: 18 });
    await element.updateComplete;
    expect(textOf(button(element, TARGET))).toBe("18°");
    button(element, LESS).click();
    expect(temperatures(calls)).toEqual([20.5, 17.5]);
  });

  it("names the device on the buttons, so that several thermostats can be told apart", async () => {
    const element = await card(hass(), "climate.heating");
    const labels = findAll(element, ".control button.step").map((item) =>
      item.getAttribute("aria-label"),
    );
    const name = textOf(find(element, ".name"));
    expect(labels).toEqual([`${name}: Cooler`, `${name}: Warmer`]);
  });

  it("forgets the chosen temperature when the card shows another entity", async () => {
    const home = hass();
    home.states["climate.other"] = {
      ...home.states["climate.heating"]!,
      entity_id: "climate.other",
      attributes: { temperature: 18 },
    };
    const element = await card(home, "climate.heating");
    button(element, LESS).click();
    element.setConfig({ type: "", entity: "climate.other" });
    await element.updateComplete;
    expect(textOf(button(element, TARGET))).toBe("18°");
  });

  it("returns to the device's value when it never takes the new one", async () => {
    const element = await card(hass(), "climate.heating");
    button(element, LESS).click();
    await element.updateComplete;
    expect(textOf(button(element, TARGET))).toBe("20.5°");
    vi.advanceTimersByTime(10_000);
    await element.updateComplete;
    expect(textOf(button(element, TARGET))).toBe("21°");
  });
});

describe("what one presses, chooses or sets", () => {
  const NAMED = { friendly_name: "Thing" };
  const choice = { ...NAMED, options: ["Eco", "Boost"] };
  const level = { ...NAMED, min: 0, max: 10, step: 1 };

  it.each([
    ["button.bell", "unknown", NAMED, "button.press", "press"],
    ["input_button.bell", "unknown", NAMED, "button.press", "press"],
    ["scene.evening", "unknown", NAMED, "button.press", "turn_on"],
  ])("%s runs with one tap", async (id, state, attributes, selector, service) => {
    const home = fixtureHass({}, [{ id, state, attributes, key: "ring" }]);
    const calls = recordCalls(home);
    const element = await card(home, id);
    find(element, selector).click();
    expect(calls).toMatchObject([{ domain: id.split(".")[0], service, data: { entity_id: id } }]);
  });

  it.each([
    ["resets something", "button.factory_reset", "factory_reset"],
    ["says in no way what it does", "button.tor_auf", undefined],
  ])("leaves a button that %s to the popup, which asks", async (_, id, key) => {
    const element = await card(fixtureHass({}, [{ id, key, attributes: NAMED }]), id);
    expect(findAll(element, "button.press")).toEqual([]);
  });

  it("presses a helper at once, which never says what it does", async () => {
    const id = "input_button.licht_aus";
    const element = await card(fixtureHass({}, [{ id, attributes: NAMED }]), id);
    expect(findAll(element, "button.press")).toHaveLength(1);
  });

  it("stands for all keys of a remote control, which are in its popup", async () => {
    const pressed = new Date(Date.now() - 5 * 60_000).toISOString();
    const key = (name: string, state = "unknown"): FixtureEntity => ({
      id: `button.den_${name}`,
      key: name,
      state,
      area: "den",
      device: "remote",
    });
    const home = fixtureHass({ den: "Den" }, [key("up"), key("down", pressed), key("left")]);
    const [lead] = Object.keys(homeOf(home, { type: "" }).readings);
    const element = await card(home, lead!);
    expect(findAll(element, "button.press")).toEqual([]);
    expect(textOf(find(element, ".label"))).toContain("5 minutes ago");
  });

  it("changes no setting in passing on the card of a device that has only settings", async () => {
    const setting = { category: "config", area: "den", device: "panel" } as const;
    const home = fixtureHass({ den: "Den" }, [
      { id: "number.panel_volume", key: "volume", state: "3", attributes: level, ...setting },
      { id: "select.panel_mode", key: "mode", state: "Eco", attributes: choice, ...setting },
    ]);
    const [lead] = Object.keys(homeOf(home, { type: "" }).readings);
    const element = await card(home, lead!);
    expect(findAll(element, ".control")).toEqual([]);
    expect(textOf(find(element, ".label"))).not.toBe("");
  });

  it("says in words when a button was pressed", async () => {
    const pressed = new Date(Date.now() - 5 * 60_000).toISOString();
    const home = fixtureHass({}, [
      { id: "button.bell", state: pressed, attributes: NAMED },
      { id: "button.new", state: "unknown", attributes: NAMED },
      { id: "event.knob", state: pressed, attributes: { ...NAMED, event_type: "double_press" } },
    ]);
    const label = async (id: string): Promise<string> =>
      textOf(find(await card(home, id), ".label"));
    expect(await label("button.bell")).toContain("5 minutes ago");
    expect(await label("button.new")).not.toContain("unknown");
    expect(await label("event.knob")).toBe("Double press · 5 minutes ago");
  });

  it("chooses an option on the card", async () => {
    const home = fixtureHass({}, [{ id: "select.mode", state: "Eco", attributes: choice }]);
    const calls = recordCalls(home);
    const element = await card(home, "select.mode");
    const select = find<HTMLSelectElement>(element, "select");
    expect(select.value).toBe("Eco");
    expect(findAll(element, ".label")).toEqual([]);
    select.value = "Boost";
    select.dispatchEvent(new Event("change"));
    expect(calls).toMatchObject([
      { domain: "select", service: "select_option", data: { option: "Boost" } },
    ]);
  });

  it("sets a number in steps and not beyond its range", async () => {
    const home = fixtureHass({}, [{ id: "number.level", state: "9", attributes: level }]);
    const calls = recordCalls(home);
    const element = await card(home, "number.level");
    const higher = findAll<HTMLButtonElement>(element, "button.step")[1]!;
    higher.click();
    await element.updateComplete;
    expect(calls).toMatchObject([{ domain: "number", service: "set_value", data: { value: 10 } }]);
    expect(textOf(find(element, "button.value"))).toBe("10");
    expect(higher.disabled).toBe(true);
  });
});
