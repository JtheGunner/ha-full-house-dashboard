import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { socket } from "../../test/homes/parts";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import { bathroom, RUNNING, WASHER, washer, withSocket } from "../../test/washer";
import { accentStyle } from "../core/accent";
import type { FullHouseConfig, TopicsConfig } from "../core/config";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { presenceOf, RoomCard, type RoomCardConfig } from "./room-card";

const ENTITIES: FixtureEntity[] = [
  { id: "light.lamp", state: "on", area: "living" },
  { id: "light.spot", state: "off", area: "living" },
  { id: "media_player.tv", state: "off", area: "living" },
  { id: "climate.heating", state: "heat", area: "living", attributes: { hvac_action: "idle" } },
  { id: "binary_sensor.door", state: "off", area: "living", attributes: { device_class: "door" } },
  { id: "sensor.air", state: "21.4", area: "living", attributes: { device_class: "temperature" } },
  { id: "sensor.wet", state: "43.4", area: "living", attributes: { device_class: "humidity" } },
  { id: "scene.film", state: "2026-01-05T20:00:00+00:00", area: "living" },
  { id: "sensor.outside", state: "6", attributes: { rain: 0 } },
];

const OURS = { type: "custom:full-house" };

const home = (): HomeAssistant =>
  fixtureHass({ living: "Living room", online: "Online" }, ENTITIES);

/** A home that answers the question for the saved dashboard. */
const saved = (dashboard: unknown): HomeAssistant => ({
  ...home(),
  callWS: (async () => dashboard) as HomeAssistant["callWS"],
});

const tile = (extra: Partial<RoomCardConfig> = {}, hass = home()): Promise<RoomCard> =>
  mount<RoomCard>("fh-room-card", { hass, config: { type: "", room: "living", ...extra } });

const settle = (): Promise<unknown> => new Promise((resolve) => setTimeout(resolve));
const buttons = (card: Element): HTMLButtonElement[] => findAll<HTMLButtonElement>(card, ".device");
const names = (card: Element): string[] =>
  buttons(card).map((button) => button.getAttribute("aria-label")!.split(":")[0]!);
const iconOf = (element: Element): unknown =>
  (element.querySelector("ha-icon") as HTMLElement & { icon?: string }).icon;

async function popup(): Promise<HTMLElement> {
  const element = document.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>(
    "fh-popup",
  )!;
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  forgetDashboards();
  window.history.replaceState(null, "", "/");
});

describe("fh-room-card options", () => {
  it("shows the room as it is with nothing but its id", async () => {
    const card = await tile();
    expect(textOf(find(card, ".name"))).toBe("Living room");
    expect(textOf(find(card, ".label"))).toBe("1 light on");
    expect(textOf(find(card, ".temperature"))).toBe("21.4°");
    expect(iconOf(find(card, ".top .icon"))).toBe("mdi:home-outline");
    expect(names(card)).toEqual(["light.lamp", "media_player.tv", "climate.heating"]);
  });

  it("keeps space for everything a tile can say, unseen and unsaid", async () => {
    const card = await tile();
    const hidden = findAll(card, "[data-text]").map((element) => element.getAttribute("data-text"));
    expect(hidden).toEqual([
      "All off",
      "8 lights on",
      "8 light on",
      "Heating",
      "Climate on",
      "Media on",
      "8 devices on",
      "8 device on",
    ]);
    // What the user wrote stays one line that can be cut.
    expect(findAll(await tile({ subtitle: "Upstairs" }), ".words")).toHaveLength(0);
  });

  it("takes its own name, icon and colour, for the device icons in rooms too", async () => {
    const dashboard = { ...OURS, style: "rooms" as const };
    const plain = await tile({ dashboard });
    const card = await tile({ dashboard, name: "Den", icon: "mdi:sofa", color: [200, 30, 30] });
    expect(textOf(find(card, ".name"))).toBe("Den");
    expect(iconOf(find(card, ".top .icon"))).toBe("mdi:sofa");
    expect((find(card, ".mark") as HTMLElement & { icon?: string }).icon).toBe("mdi:sofa");
    const surface = (element: RoomCard) => find(element, ".surface").getAttribute("style");
    expect(surface(card)).not.toBe(surface(plain));
    const expected = document.createElement("div");
    expected.setAttribute("style", accentStyle("200, 30, 30", "rooms", "light"));
    for (const button of buttons(card))
      expect(button.style.getPropertyValue("--fh-accent")).toBe(
        expected.style.getPropertyValue("--fh-accent"),
      );
  });

  it("shows a warm light in sky as bright as its tile allows", async () => {
    const dashboard = { ...OURS, style: "sky" as const };
    const accent = (element: RoomCard): string =>
      buttons(element)[0]!.style.getPropertyValue("--fh-accent");
    const expected = (ground: "on" | "rest"): string =>
      /--fh-accent: (#\w+)/.exec(
        accentStyle("#ffc05c", "sky", "light", { ground, isLight: true }),
      )![1]!;
    expect(accent(await tile({ dashboard }))).toBe(expected("on"));
    // The lamp of another room on a tile without light.
    const hass = fixtureHass({ living: "Living room", hall: "Hall" }, [
      ...ENTITIES,
      { id: "light.hall", state: "off", area: "hall" },
    ]);
    const other = await tile({ dashboard, room: "hall", buttons: ["light.lamp"] }, hass);
    expect(accent(other)).toBe(expected("rest"));
  });

  it("glows in sky in the colour of a lit room, over the surface of the page", async () => {
    const dashboard = { ...OURS, style: "sky" as const };
    const glow = (element: RoomCard): string =>
      find(element, ".surface").style.getPropertyValue("--fh-glow");
    expect(glow(await tile({ dashboard, color: "106, 86, 184" }))).toContain("rgba(106, 86, 184,");
    const dark = withState(home(), "light.lamp", "off");
    expect(glow(await tile({ dashboard }, dark))).toBe("");
    expect(String(RoomCard.styles)).toMatch(/var\(--fh-glow\)\),\s*var\(--fh-surface-on\)/);
  });

  it("weakens a loud glow in sky in front of an own background", async () => {
    const strength = async (backgrounds?: FullHouseConfig["backgrounds"]): Promise<number> => {
      const dashboard = { ...OURS, style: "sky" as const, backgrounds };
      const hass = { ...home(), themes: { darkMode: true } };
      const card = await tile({ dashboard, color: "255, 255, 0" }, hass);
      const glow = find(card, ".surface").style.getPropertyValue("--fh-glow");
      return Number(/^rgba\(255, 255, 0, ([\d.]+)\)/.exec(glow)![1]);
    };
    expect(await strength({ sky: { colors: ["#a28270"] } })).toBeLessThan(await strength());
  });

  it("prefers a fixed subtitle to that of an entity", async () => {
    const card = await tile({ subtitle: "Upstairs", subtitle_entity: "sensor.wet" });
    expect(textOf(find(card, ".label"))).toBe("Upstairs");
    const shown = await tile({ subtitle_entity: "sensor.wet" });
    expect(textOf(find(shown, ".label"))).toBe("43.4");
    const attribute = { subtitle_entity: "sensor.outside", subtitle_attribute: "rain" };
    expect(textOf(find(await tile(attribute), ".label"))).toBe("0");
    const ignored = await tile({ subtitle_attribute: "rain" });
    expect(textOf(find(ignored, ".label"))).toBe("1 light on");
    const hidden = await tile({ hide_subtitle: true, subtitle: "Upstairs" });
    expect(findAll(hidden, ".label")).toHaveLength(0);
  });

  it.each<[string, Partial<RoomCardConfig>, string]>([
    ["a state", { value_entity: "sensor.outside" }, "6"],
    ["an attribute of 0", { value_entity: "sensor.outside", value_attribute: "rain" }, "0"],
    ["a deleted entity", { value_entity: "sensor.gone" }, "–"],
    ["nothing when hidden", { value_entity: "sensor.outside", hide_value: true }, ""],
    ["the temperature with only an attribute", { value_attribute: "rain" }, "21.4°"],
  ])("shows at the top right: %s", async (_, extra, expected) => {
    expect(textOf(find(await tile(extra), ".temperature"))).toBe(expected);
  });

  const FIVE = [
    { entity: "scene.film" },
    { entity: "sensor.wet", icon: "mdi:water" },
    { entity: "light.spot" },
    { entity: "light.lamp" },
    { entity: "media_player.tv" },
  ];

  it("shows all of its own buttons in the given order, on a narrow tile too", async () => {
    const card = await tile({ buttons: FIVE });
    expect(names(card)).toEqual(FIVE.map((button) => button.entity));
    expect(iconOf(buttons(card)[1]!)).toBe("mdi:water");
    expect(iconOf(buttons(card)[0]!)).toBe("mdi:palette-outline");
  });

  it.each<[string, string, boolean]>([
    ["sensor.a", "21", false],
    ["event.a", "2026-01-05T20:00:00+00:00", false],
    ["select.a", "eco", false],
    ["input_number.a", "3", false],
    ["weather.a", "sunny", false],
    ["sun.sun", "above_horizon", false],
    ["light.a", "on", true],
    ["light.a", "off", false],
    ["binary_sensor.a", "on", true],
    ["cover.a", "open", true],
    ["lock.a", "unlocked", true],
  ])("draws its own button of %s, %s, as active: %s", async (id, state, isDrawnActive) => {
    const hass = fixtureHass({ living: "Living room" }, [
      { id: "light.lamp", area: "living" },
      { id, state },
    ]);
    const [button] = buttons(await tile({ buttons: [{ entity: id }] }, hass));
    expect(button!.classList.contains("active")).toBe(isDrawnActive);
  });

  it("takes plain ids as buttons", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const card = await tile({ buttons: ["light.spot", { entity: "sensor.outside" }] }, hass);
    expect(names(card)).toEqual(["light.spot", "sensor.outside"]);
    buttons(card)[0]!.click();
    expect(calls).toEqual([
      { domain: "light", service: "toggle", data: { entity_id: "light.spot" } },
    ]);
    card.hass = withState(card.hass!, "sensor.outside", "7");
    await card.updateComplete;
    expect(buttons(card)[1]!.getAttribute("aria-label")).toBe("sensor.outside: 7");
  });

  it("treats null like an option that is not there", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const card = document.createElement("fh-room-card") as RoomCard;
    const button = { entity: "light.spot", icon: null, tap_action: null };
    card.setConfig({ type: "", room: "living", buttons: [button] } as never);
    card.hass = hass;
    document.body.append(card);
    await card.updateComplete;
    expect(iconOf(buttons(card)[0]!)).toBe("mdi:lightbulb-outline");
    buttons(card)[0]!.click();
    expect(calls).toHaveLength(1);
    card.setConfig({ type: "", room: "living", buttons: null } as never);
    await card.updateComplete;
    expect(names(card)).toHaveLength(3);
  });

  it("wraps only its own buttons; the automatic ones keep their row", () => {
    const css = RoomCard.styles.map(({ cssText }) => cssText).join("");
    const rule = (selector: string): string =>
      css.split(`\n      ${selector} {`)[1]!.split("}")[0]!;
    expect(rule(".icons")).not.toContain("flex-wrap");
    expect(rule(".icons.own")).toContain("flex-wrap: wrap");
  });

  it("opens the popup of another entity that more-info names on a button", async () => {
    const tap_action = { action: "more-info", entity: "media_player.tv" };
    const card = await tile({ buttons: [{ entity: "light.lamp", tap_action }] });
    buttons(card)[0]!.click();
    expect(textOf(find(await popup(), "h2"))).toBe("Media_player.tv");
  });

  it("chooses the buttons itself for an empty list, and can hide them", async () => {
    expect(names(await tile({ buttons: [] }))).toHaveLength(3);
    const hidden = await tile({ buttons: FIVE, hide_buttons: true });
    expect(findAll(hidden, ".icons")).toHaveLength(0);
  });

  it("runs a scene with a tap, and runs nothing where the action is none", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const card = await tile(
      {
        buttons: [
          { entity: "scene.film" },
          { entity: "light.lamp", tap_action: { action: "none" } },
        ],
      },
      hass,
    );
    const [scene, lamp] = buttons(card);
    expect(scene!.classList.contains("active")).toBe(false);
    lamp!.click();
    scene!.click();
    expect(calls).toEqual([
      { domain: "scene", service: "turn_on", data: { entity_id: "scene.film" } },
    ]);
    expect(document.querySelector("fh-popup")).toBeNull();
    lamp!.dispatchEvent(new Event("contextmenu", { cancelable: true }));
    expect(textOf(find(await popup(), "h2"))).toBe("Light.lamp");
  });

  it.each<[string, Partial<RoomCardConfig>]>([
    ["an automatic", {}],
    ["an own", { buttons: ["light.lamp"] }],
  ])("opens the popup when %s button is held", async (_, extra) => {
    const hass = home();
    const calls = recordCalls(hass);
    const [lamp] = buttons(await tile(extra, hass));
    vi.useFakeTimers();
    try {
      lamp!.dispatchEvent(new PointerEvent("pointerdown", { isPrimary: true, bubbles: true }));
      vi.advanceTimersByTime(500);
    } finally {
      vi.useRealTimers();
    }
    expect(textOf(find(await popup(), "h2"))).toBe("Light.lamp");
    expect(calls).toEqual([]);
  });

  it("keeps the button of a deleted entity, without effect", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const card = await tile(
      { buttons: [{ entity: "light.gone", icon: "mdi:sofa", tap_action: { action: "toggle" } }] },
      hass,
    );
    const heard = vi.fn();
    card.addEventListener("hass-action", heard);
    const [button] = buttons(card);
    expect(button!.classList.contains("missing")).toBe(true);
    expect(iconOf(button!)).toBe("mdi:alert-circle-outline");
    button!.click();
    button!.dispatchEvent(new Event("contextmenu", { cancelable: true }));
    vi.useFakeTimers();
    try {
      button!.dispatchEvent(new PointerEvent("pointerdown", { isPrimary: true, bubbles: true }));
      vi.advanceTimersByTime(500);
    } finally {
      vi.useRealTimers();
    }
    expect(calls).toEqual([]);
    expect(heard).not.toHaveBeenCalled();
    expect(document.querySelector("fh-popup")).toBeNull();
  });

  it.each<[string, Partial<RoomCardConfig>, string]>([
    ["value_entity", { value_entity: "sensor.outside" }, ".temperature"],
    ["subtitle_entity", { subtitle_entity: "sensor.outside" }, ".label"],
  ])("draws again when only %s changes", async (_, extra, selector) => {
    const card = await tile(extra);
    card.hass = withState(card.hass!, "sensor.outside", "7");
    await card.updateComplete;
    expect(textOf(find(card, selector))).toBe("7");
  });

  it("draws again when only the entity of a button changes", async () => {
    const card = await tile({ buttons: [{ entity: "sensor.outside" }] });
    card.hass = withState(card.hass!, "sensor.outside", "7");
    await card.updateComplete;
    expect(buttons(card)[0]!.getAttribute("aria-label")).toBe("sensor.outside: 7");
  });
});

describe("the presence on a room tile", () => {
  const RADAR = "binary_sensor.radar";
  const MOTION = "binary_sensor.motion";
  const sensor = (id: string, state: string, device_class = "occupancy"): FixtureEntity => ({
    id,
    state,
    area: "living",
    attributes: { device_class },
  });
  const withPresence = (...states: string[]): HomeAssistant =>
    fixtureHass({ living: "Living room" }, [
      ...ENTITIES,
      ...[RADAR, MOTION].slice(0, states.length).map((id, index) => sensor(id, states[index]!)),
    ]);
  const presences = (card: Element): HTMLElement[] => findAll(card, ".presence");
  const labels = (card: Element): (string | null)[] =>
    presences(card).map((element) => element.getAttribute("aria-label"));
  const topOf = (card: Element): (string | undefined)[] =>
    [...find(card, ".top").children].map(({ classList }) => classList[0]);

  it.each([
    ["on", "Presence: Occupied", "present"],
    ["off", "Presence: Empty", "absent"],
    ["unavailable", "Presence: Not reachable", "unreachable"],
    ["unknown", "Presence: Not reachable", "unreachable"],
  ])("tells %s by words and the look of the icon", async (state, label, look) => {
    const card = await tile({}, withPresence(state));
    const [presence] = presences(card);
    expect(labels(card)).toEqual([label]);
    expect(presence!.getAttribute("role")).toBe("img");
    expect([...presence!.classList]).toEqual(["icon", "presence", look]);
    expect(iconOf(presence!)).toBe("mdi:home-outline");
  });

  it("says it in German", async () => {
    const hass = { ...withPresence("on"), locale: { language: "de" } };
    expect(labels(await tile({}, hass))).toEqual(["Anwesenheit: Belegt"]);
  });

  it.each<[string[], string | undefined]>([
    [["off", "on"], "present"],
    [["unavailable", "on"], "present"],
    [["off", "unavailable"], "unreachable"],
    [["unknown", "off"], "unreachable"],
    [["off", "off"], "absent"],
    [[], undefined],
  ])("makes one answer of %j", (states, expected) => {
    const devices = [[RADAR], [MOTION]].slice(0, states.length);
    expect(presenceOf(withPresence(...states), devices)).toBe(expected);
  });

  it.each<[string[], string]>([
    [["off", "on"], "present"],
    [["unknown", "off"], "absent"],
    [["unavailable", "unavailable"], "unreachable"],
  ])("makes one answer of a device that says %j in two ways", (states, expected) => {
    expect(presenceOf(withPresence(...states), [[RADAR, MOTION]])).toBe(expected);
  });

  it("does not depend on which reading of a device is listed", async () => {
    const parts = ["a", "b"].map((name) => ({
      ...sensor(`binary_sensor.${name}`, name === "b" ? "on" : "off"),
      device: "radar",
    }));
    const card = await tile({}, fixtureHass({ living: "Living room" }, [...ENTITIES, ...parts]));
    expect(labels(card)).toEqual(["Presence: Occupied"]);
  });

  // Home Assistant writes this for a registered entity that its integration no longer provides.
  it.each<[string, string[], string]>([
    ["beside one that is off", ["off", "unavailable"], MOTION],
    ["as the only one", ["unavailable"], RADAR],
  ])("says that a restored sensor is not reachable, %s", async (_, states, restored) => {
    const hass = withState(withPresence(...states), restored, "unavailable", { restored: true });
    expect(hass.states[restored]!.attributes).toEqual({
      device_class: "occupancy",
      restored: true,
    });
    expect(labels(await tile({}, hass))).toEqual(["Presence: Not reachable"]);
  });

  it("shows several sensors as one", async () => {
    expect(labels(await tile({}, withPresence("off", "on")))).toEqual(["Presence: Occupied"]);
  });

  it.each([false, true])(
    "is told by the icon in a full room, not among the buttons, wide: %s",
    async (wide) => {
      const card = await tile({ wide }, withPresence("on"));
      expect(topOf(card)).toEqual(["icon", "temperature"]);
      expect(presences(card)).toEqual([find(card, ".top .icon")]);
      expect(names(card)).toHaveLength(wide ? 5 : 3);
      expect(names(card)).not.toContain(RADAR);
    },
  );

  it("leaves nothing behind in a room without a sensor", async () => {
    const card = await tile();
    expect(topOf(card)).toEqual(["icon", "temperature"]);
    expect(presences(card)).toHaveLength(0);
    expect(find(card, ".top .icon").hasAttribute("role")).toBe(false);
  });

  it("shows no row of buttons in a room with nothing else", async () => {
    const hass = fixtureHass({ living: "Living room" }, [sensor(RADAR, "off", "motion")]);
    const card = await tile({}, hass);
    expect(labels(card)).toEqual(["Presence: Empty"]);
    expect(findAll(card, ".icons")).toHaveLength(0);
  });

  it.each<[string, Partial<RoomCardConfig>, number]>([
    ["own buttons", { buttons: ["light.lamp"] }, 0],
    ["hidden buttons", { hide_buttons: true }, 0],
    ["an empty list of buttons", { buttons: [] }, 1],
    ["a hidden value", { hide_value: true }, 1],
  ])("counts how often it is there with %s", async (_, extra, count) => {
    expect(presences(await tile(extra, withPresence("on")))).toHaveLength(count);
  });

  it("draws again when only the presence changes", async () => {
    const card = await tile({}, withPresence("off"));
    for (const [state, label] of [
      ["on", "Presence: Occupied"],
      ["unavailable", "Presence: Not reachable"],
    ] as const) {
      card.hass = withState(card.hass!, RADAR, state);
      await card.updateComplete;
      expect(labels(card)).toEqual([label]);
    }
  });

  describe("highlights the tile", () => {
    const dark = (hass: HomeAssistant): HomeAssistant => withState(hass, "light.lamp", "off");
    const lookOf = (card: Element): string[] =>
      [...find(card, ".surface").classList].filter((name) => name !== "surface");

    it.each<[string[], string[], string[]]>([
      [["on"], ["occupied"], ["on"]],
      [["off", "on"], ["occupied"], ["on"]],
      [["unavailable", "on"], ["occupied"], ["on"]],
      [["off"], [], ["on"]],
      [["unavailable"], [], ["on"]],
      [["unknown"], [], ["on"]],
      [["off", "unavailable"], [], ["on"]],
      [[], [], ["on"]],
    ])("with sensors that say %j", async (states, withoutLight, withLight) => {
      const hass = withPresence(...states);
      expect(lookOf(await tile({}, dark(hass)))).toEqual(withoutLight);
      expect(lookOf(await tile({}, hass))).toEqual(withLight);
    });

    it("for as long as a light is on or somebody is there", async () => {
      const card = await tile({}, dark(withPresence("off")));
      const seen = [lookOf(card)];
      for (const [id, state] of [
        [RADAR, "on"],
        ["light.lamp", "on"],
        [RADAR, "off"],
        [RADAR, "on"],
        ["light.lamp", "off"],
        [RADAR, "unavailable"],
      ] as const) {
        card.hass = withState(card.hass!, id, state);
        await card.updateComplete;
        seen.push(lookOf(card));
      }
      expect(seen).toEqual([[], ["occupied"], ["on"], ["on"], ["on"], ["occupied"], []]);
    });

    it.each(["lamplight", "rooms", "sky", "focus", "theme"] as const)(
      "in the style %s, and looks as always with a light",
      async (style) => {
        const dashboard: FullHouseConfig = { ...OURS, style };
        const styleOfTile = async (hass: HomeAssistant): Promise<string | null> =>
          find(await tile({ dashboard }, hass), ".surface").getAttribute("style");
        expect(lookOf(await tile({ dashboard }, dark(withPresence("on"))))).toEqual(["occupied"]);
        expect(await styleOfTile(withPresence("on"))).toBe(await styleOfTile(withPresence("off")));
      },
    );

    it.each<[string, Partial<RoomCardConfig>]>([
      ["own buttons", { buttons: ["light.spot"] }],
      ["hidden buttons", { hide_buttons: true }],
      ["hidden buttons and own ones", { hide_buttons: true, buttons: [RADAR] }],
    ])("with %s, says it once, and follows a change", async (_, extra) => {
      const card = await tile(extra, dark(withPresence("off")));
      const icon = (): (string | null)[] =>
        ["class", "role", "aria-label"].map((name) => find(card, ".top .icon").getAttribute(name));
      expect([lookOf(card), icon()]).toEqual([[], ["icon", null, null]]);
      card.hass = withState(card.hass!, RADAR, "on");
      await card.updateComplete;
      expect([lookOf(card), icon()]).toEqual([["occupied"], ["icon", "img", "Presence: Occupied"]]);
    });

    it("leaves the words to an own button that says it already", async () => {
      const extra = { buttons: [RADAR] };
      const labelWith = async (...states: string[]): Promise<string | null> =>
        find(await tile(extra, dark(withPresence(...states))), ".top .icon").getAttribute(
          "aria-label",
        );
      expect(await labelWith("on")).toBeNull();
      // The button says that nobody is seen, but another sensor of the room sees somebody.
      expect(await labelWith("off", "on")).toBe("Presence: Occupied");
    });

    it.each<[string, Partial<RoomCardConfig>, string | null]>([
      ["the second line says it", { subtitle_entity: RADAR }, null],
      ["the value says it", { value_entity: RADAR }, null],
      ["the second line is hidden", { subtitle_entity: RADAR, hide_subtitle: true }, "said"],
      ["the value is hidden", { value_entity: RADAR, hide_value: true }, "said"],
      ["a fixed text takes the second line", { subtitle_entity: RADAR, subtitle: "Hi" }, "said"],
      [
        "the second line has an attribute",
        { subtitle_entity: RADAR, subtitle_attribute: "device_class" },
        "said",
      ],
      [
        "the value is an attribute",
        { value_entity: RADAR, value_attribute: "device_class" },
        "said",
      ],
      ["they show something else", { subtitle_entity: "light.spot", value_entity: MOTION }, "said"],
    ])("says it at the plain icon only if nothing else does: %s", async (_, extra, expected) => {
      const hass = dark(withPresence("on", "off"));
      for (const plain of [{ buttons: ["light.spot"] }, { hide_buttons: true }]) {
        const icon = find(await tile({ ...extra, ...plain }, hass), ".top .icon");
        expect(icon.getAttribute("aria-label")).toBe(expected && "Presence: Occupied");
      }
      // With automatic buttons the icon always tells it.
      expect(labels(await tile(extra, hass))).toEqual(["Presence: Occupied"]);
    });

    it("by every reading of a device", async () => {
      const parts = ["a", "b"].map((name) => ({
        ...sensor(`binary_sensor.${name}`, name === "b" ? "on" : "off"),
        device: "radar",
      }));
      const hass = fixtureHass({ living: "Living room" }, [...ENTITIES, ...parts]);
      expect(lookOf(await tile({}, dark(hass)))).toEqual(["occupied"]);
    });
  });

  describe("when a sensor loses its state while the tile is shown", () => {
    const without = (hass: HomeAssistant, id: string): HomeAssistant => ({
      ...hass,
      states: Object.fromEntries(Object.entries(hass.states).filter(([known]) => known !== id)),
    });

    it.each<[string, string[], string]>([
      ["the only one", ["on"], "Presence: Not reachable"],
      ["one beside another that is off", ["off", "off"], "Presence: Not reachable"],
      ["one beside another that is on", ["off", "on"], "Presence: Occupied"],
    ])("counts %s as not reachable until it is back", async (_, states, expected) => {
      const hass = withPresence(...states);
      const card = await tile({}, hass);
      const before = labels(card);
      card.hass = without(hass, RADAR);
      await card.updateComplete;
      expect(labels(card)).toEqual([expected]);
      card.hass = { ...card.hass };
      await card.updateComplete;
      expect(labels(card)).toEqual([expected]);
      card.hass = hass;
      await card.updateComplete;
      expect(labels(card)).toEqual(before);
    });

    it("keeps a room that has nothing else, until the sensor is removed", async () => {
      const hass = fixtureHass({ living: "Living room" }, [sensor(RADAR, "on")]);
      const card = await tile({}, hass);
      card.hass = without(hass, RADAR);
      await card.updateComplete;
      expect(labels(card)).toEqual(["Presence: Not reachable"]);
      expect(find(card, ".name").textContent).toContain("Living room");
      card.hass = { ...card.hass, entities: {} };
      await card.updateComplete;
      expect(labels(card)).toEqual([]);
      expect(card.shadowRoot!.textContent).toContain("This room is hidden");
    });

    it("forgets one that is removed or moved to another room", async () => {
      const hass = withPresence("off", "off");
      const { [RADAR]: entry, ...entities } = hass.entities;
      const moved = { ...entities, [RADAR]: { ...entry!, area_id: "elsewhere" } };
      for (const registry of [entities, moved]) {
        const card = await tile({}, hass);
        card.hass = { ...without(hass, RADAR), entities: registry };
        await card.updateComplete;
        expect(labels(card)).toEqual(["Presence: Empty"]);
      }
    });
  });
});

describe("a tap on a room tile", () => {
  const open = (card: RoomCard): void => find(card, "button.open").click();

  async function tapped(extra: Partial<RoomCardConfig>, hass: HomeAssistant): Promise<string> {
    window.history.replaceState(null, "", "/full-house/home");
    const card = await tile(extra, hass);
    await settle();
    await card.updateComplete;
    open(card);
    return window.location.pathname;
  }

  const isListShown = async (): Promise<void> => {
    const element = await popup();
    expect(textOf(find(element, "h2"))).toBe("Living room");
    expect(findAll(element, "h3").map(textOf)).toEqual([
      "Lights",
      "Climate",
      "Media",
      "Devices",
      "Sensors",
    ]);
    expect(findAll(element, "fh-entity-card")).toHaveLength(6);
  };

  it.each<[string, Partial<RoomCardConfig>]>([
    ["without", {}],
    ["with", { dashboard: OURS }],
  ])("opens the page of the room %s its own configuration", async (_, extra) => {
    const hass = saved({ strategy: OURS });
    expect(await tapped(extra, hass)).toBe("/full-house/room-living");
    expect(document.querySelector("fh-popup")).toBeNull();
  });

  it.each<[string, Partial<RoomCardConfig>]>([
    ["without", {}],
    ["with", { dashboard: OURS }],
  ])("lists the devices where there is no such page, %s configuration", async (_, extra) => {
    expect(await tapped(extra, saved({ views: [] }))).toBe("/full-house/home");
    await isListShown();
  });

  it.each<[string, () => HomeAssistant]>([
    ["pending", () => ({ ...home(), callWS: () => new Promise<never>(() => undefined) })],
    ["unknown", home],
  ])("while the dashboard is %s, only a generated tile goes to the page", async (_, hass) => {
    expect(await tapped({ dashboard: OURS }, hass())).toBe("/full-house/room-living");
    expect(await tapped({}, hass())).toBe("/full-house/home");
    await isListShown();
  });

  it("lists the devices under its own name with more-info", async () => {
    open(await tile({ name: "Den", tap_action: { action: "more-info" } }));
    expect(textOf(find(await popup(), "h2"))).toBe("Den");
  });

  it("opens the popup of the entity that more-info names", async () => {
    open(await tile({ tap_action: { action: "more-info", entity: "light.spot" } }));
    expect(textOf(find(await popup(), "h2"))).toBe("Light.spot");
  });

  it("hands other actions to Home Assistant", async () => {
    const action = { action: "navigate", navigation_path: "/lovelace/0" };
    const card = await tile({ tap_action: action });
    const heard = vi.fn((event: Event) => (event as CustomEvent).detail);
    document.body.addEventListener("hass-action", heard, { once: true });
    open(card);
    expect(heard).toHaveReturnedWith({
      config: { entity: undefined, tap_action: action },
      action: "tap",
    });
  });
});

describe("a room tile that cannot show its room", () => {
  it.each<[string, string | undefined, string]>([
    ["no room", undefined, "Choose a room"],
    ["a room that is gone", "gone", "This room no longer exists"],
    [
      "an area without devices that count",
      "online",
      "This room is hidden or has no devices to show",
    ],
  ])("says so: %s", async (_, room, message) => {
    for (const dashboard of [undefined, OURS]) {
      const card = await tile({ room, dashboard });
      expect(textOf(find(card, ".surface.notice"))).toBe(message);
    }
  });

  it("says so for a room that the dashboard hides", async () => {
    const dashboard = { ...OURS, rooms: { living: { hide: true } } };
    expect(textOf(find(await tile({ dashboard }), ".surface.notice"))).toBe(
      "This room is hidden or has no devices to show",
    );
  });

  it("shows the room once it exists", async () => {
    const card = await tile({ room: "online" });
    card.hass = fixtureHass({ online: "Online" }, [{ id: "light.a", area: "online" }]);
    await card.updateComplete;
    expect(textOf(find(card, ".name"))).toBe("Online");
  });

  it("rejects a colour that is none, naming the option", () => {
    const card = document.createElement("fh-room-card") as RoomCard;
    expect(() => card.setConfig({ type: "", room: "living", color: "red" })).toThrow(
      "Full House: color",
    );
  });
});

describe("fh-room-card with a machine", () => {
  const bath = (extra: Partial<RoomCardConfig>, hass = withSocket()): Promise<RoomCard> =>
    tile({ room: "bath", ...extra }, hass);

  it("opens the popup of a socket, whose button asks, instead of switching it", async () => {
    const hass = withSocket();
    const calls = recordCalls(hass);
    buttons(await bath({ buttons: ["switch.plug"] }, hass))[0]!.click();
    const element = await popup();
    expect(find(element, "fh-socket-controls")).toBeTruthy();
    expect(findAll(element, "header fh-switch")).toHaveLength(0);
    expect(calls).toEqual([]);
  });

  it("does not count the network of a router as a device that is on", async () => {
    // What counts more in the words of a room is off.
    const resting = ENTITIES.map((entity) =>
      entity.id.startsWith("light.") ? { ...entity, state: "off" } : entity,
    );
    const wordsWith = async (key: string): Promise<string> => {
      const added = {
        id: "switch.gate",
        state: "on",
        area: "living",
        device: "gate",
        platform: "mystery",
        key,
      };
      const hass = fixtureHass({ living: "Living room" }, [...resting, added]);
      return textOf(find(await tile({}, hass), ".words"));
    };
    expect(await wordsWith("relay")).not.toBe(await wordsWith("guest_wifi"));
    expect(await wordsWith("guest_wifi")).toContain("All off");
  });

  it("leaves a socket to the action that was chosen for it", async () => {
    const actions: unknown[] = [];
    const listen = (event: Event): void => void actions.push((event as CustomEvent).detail);
    document.body.addEventListener("hass-action", listen);
    const tap_action = { action: "toggle" };
    buttons(await bath({ buttons: [{ entity: "switch.plug", tap_action }] }))[0]!.click();
    document.body.removeEventListener("hass-action", listen);
    expect(actions).toHaveLength(1);
    expect(document.querySelector("fh-popup")).toBeNull();
  });

  it("opens the popup of a machine, whose button never looks switched on", async () => {
    const card = await bath({ buttons: [WASHER] }, bathroom(...washer(RUNNING)));
    expect(buttons(card)[0]!.classList.contains("active")).toBe(false);
    buttons(card)[0]!.click();
    expect(find(await popup(), "fh-appliance-controls")).toBeTruthy();
  });

  it("lists a socket without its switch where the room has no page", async () => {
    const callWS = (async () => ({ views: [] })) as HomeAssistant["callWS"];
    const card = await bath({}, { ...withSocket(), callWS });
    await settle();
    find(card, "button.open").click();
    const devices = findAll<RoomCard>(await popup(), "fh-entity-card");
    await Promise.all(devices.map((device) => device.updateComplete));
    const switches = devices.map((device) => findAll(device, "fh-switch").length);
    expect(devices.map(({ config }) => (config as unknown as { entity: string }).entity)).toEqual([
      "light.bath",
      "switch.plug",
      WASHER,
    ]);
    expect(switches).toEqual([1, 0, 0]);
  });

  const says = (card: Element): string => textOf(find(card, ".words .label"));
  const topics = (topics: TopicsConfig): Partial<RoomCardConfig> => ({
    dashboard: { ...OURS, topics },
  });
  const STOPPED = { ...RUNNING, state: "off" };
  const fan: FixtureEntity = { id: "fan.washer", device: "washer", area: "bath", state: "on" };

  it("does not count the socket of a machine that is off", async () => {
    const hass = withState(withSocket(), WASHER, "off");
    expect(hass.states["switch.plug"]!.state).toBe("on");
    expect(says(await bath({}, hass))).toBe("All off");
  });

  it("counts a machine that runs once, with its socket and the entities of its device", async () => {
    expect(says(await bath({}))).toBe("1 device on");
    const hass = withSocket("on", fan, ...socket("washer", "bath"));
    expect(says(await bath({}, withState(hass, "switch.washer", "on")))).toBe("1 device on");
  });

  it.each([
    ["paused", "1 device on"],
    ["delay_wait", "1 device on"],
    ["finished", "All off"],
    ["interrupted", "All off"],
    ["unavailable", "All off"],
  ])("counts a machine only while its program is under way: %s", async (state, expected) => {
    expect(says(await bath({}, withState(withSocket(), WASHER, state)))).toBe(expected);
  });

  it("counts a fan of a machine that is off like any other", async () => {
    expect(says(await bath({}, bathroom(...washer(STOPPED), fan)))).toBe("1 device on");
  });

  it("counts a socket without a machine", async () => {
    expect(
      says(await bath({}, withState(bathroom(...socket("plug", "bath")), "switch.plug", "on"))),
    ).toBe("1 device on");
  });

  it("counts any other switch beside a machine", async () => {
    const pump: FixtureEntity = { id: "switch.pump", area: "bath", state: "on" };
    const hass = withState(withSocket("on", pump), WASHER, "off");
    expect(says(await bath({}, hass))).toBe("1 device on");
  });

  it("counts a socket that the user wants to switch", async () => {
    const hass = withState(withSocket(), WASHER, "off");
    const card = await bath(topics({ switchable: ["switch.plug"] }), hass);
    expect(says(card)).toBe("1 device on");
  });

  it("counts neither a machine that the user left out nor its socket", async () => {
    expect(says(await bath(topics({ leave_out: [WASHER] })))).toBe("All off");
  });

  it("counts a machine only in its own room", async () => {
    const hass = bathroom(...washer(RUNNING, "washer", "cellar"));
    expect(says(await bath({}, hass))).toBe("All off");
  });

  it("speaks of the lights before a machine", async () => {
    expect(says(await bath({}, withState(withSocket(), "light.bath", "on")))).toBe("1 light on");
  });

  it("follows a machine that starts and stops while nothing else changes", async () => {
    const card = await bath({}, withState(withSocket(), WASHER, "off"));
    for (const [state, expected] of [
      ["running", "1 device on"],
      ["off", "All off"],
    ] as const) {
      card.hass = withState(card.hass!, WASHER, state);
      await card.updateComplete;
      expect(says(card)).toBe(expected);
    }
  });
});

describe("a lit room in the colour of the theme", () => {
  const { style } = document.documentElement;
  const surface = (card: Element): string =>
    find(card, ".surface").style.getPropertyValue("--fh-surface-on");
  const themed = (): Promise<RoomCard> =>
    tile({ dashboard: { ...OURS, theme_color: true } } as Partial<RoomCardConfig>);
  afterEach(() => void style.removeProperty("--primary-color"));

  it("uses it only when the dashboard asks for it", async () => {
    style.setProperty("--primary-color", "#009ac7");
    const [byLamps, byTheme] = [surface(await tile()), surface(await themed())];
    expect(byTheme).toContain("radial-gradient");
    expect(byTheme).not.toBe(byLamps);
  });

  it("stays in the light of the lamps when the theme has no colour", async () => {
    expect(surface(await themed())).toBe(surface(await tile()));
  });

  it("follows when another theme is chosen", async () => {
    style.setProperty("--primary-color", "#009ac7");
    const card = await themed();
    const before = surface(card);
    // Home Assistant keeps the list of themes and only names another one.
    style.setProperty("--primary-color", "#d0453a");
    card.hass = { ...card.hass!, selectedTheme: { theme: "Red" } };
    await card.updateComplete;
    expect(surface(card)).not.toBe(before);
  });
});
