import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import type { FullHouseConfig } from "../core/config";
import type { Room } from "../core/home-model";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { ActiveCard } from "./active-card";
import { homeOf } from "./base-card";
import type { DevicesCard } from "./devices-card";
import type { EntityCard } from "./entity-card";
import { CHIPS, greetingKey, type HeaderCard } from "./header-card";
import type { HeadingCard } from "./heading-card";
import { generateDashboard } from "../strategy/dashboard";
import type { SettingsDialog } from "../strategy/settings-dialog";
import { roomText, tileEntities, type RoomCard } from "./room-card";

const ENTITIES: FixtureEntity[] = [
  { id: "light.lamp", state: "on", area: "living" },
  { id: "light.spot", state: "off", area: "living" },
  { id: "media_player.tv", state: "off", area: "living" },
  { id: "climate.heating", state: "heat", area: "living", attributes: { hvac_action: "idle" } },
  { id: "binary_sensor.door", state: "off", area: "living", attributes: { device_class: "door" } },
  {
    id: "binary_sensor.radar",
    state: "on",
    area: "living",
    attributes: { device_class: "occupancy" },
  },
  { id: "sensor.air", state: "21.4", area: "living", attributes: { device_class: "temperature" } },
  { id: "sensor.wet", state: "43.4", area: "living", attributes: { device_class: "humidity" } },
  { id: "sensor.battery", state: "80", area: "living", attributes: { device_class: "battery" } },
  { id: "weather.home", state: "sunny", attributes: { temperature: 6.5 } },
];

const home = (language = "en"): HomeAssistant =>
  fixtureHass({ living: "Living room" }, ENTITIES, language);
const popupTitle = async (): Promise<string> => {
  const popup = document.querySelector("fh-popup")! as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await popup.updateComplete;
  return textOf(find(popup, "h2"));
};

afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  forgetDashboards();
});

describe("greetingKey", () => {
  it.each([
    [0, "good_night"],
    [4, "good_night"],
    [5, "good_morning"],
    [11, "good_afternoon"],
    [18, "good_evening"],
    [23, "good_evening"],
  ])("at %i it is %s", (hour, key) => {
    expect(greetingKey(hour)).toBe(key);
  });
});

describe("fh-header-card", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 0, 5, 9));
  });

  const header = (hass: HomeAssistant, extra: object = {}): Promise<HeaderCard> =>
    mount<HeaderCard>("fh-header-card", { hass, config: { type: "", ...extra } });
  const chips = (element: Element): string[] => findAll(element, ".chip").map(textOf);

  it("greets by first name and shows only what needs attention", async () => {
    const element = await header({ ...home(), user: { name: "Alex Example" } });
    expect(textOf(find(element, "h1"))).toBe("Good morning, Alex");
    expect(textOf(find(element, ".label"))).toBe("Monday, January 5");
    expect(chips(element)).toEqual(["6.5°", "1 light on", "All good"]);
  });

  it("writes text and date in German, and both in English for other languages", async () => {
    const german = await header(home("de"));
    expect(textOf(find(german, ".label"))).toBe("Montag, 5. Januar");
    const french = await header(home("fr"));
    expect(textOf(find(french, "h1"))).toBe("Good morning");
    expect(textOf(find(french, ".label"))).toBe("Monday, January 5");
  });

  it("keeps the chip for lights when none is on, so that the rooms stay where they are", async () => {
    const element = await header(withState(home(), "light.lamp", "off"));
    expect(chips(element)).toEqual(["6.5°", "0 lights on", "All good"]);
    expect(findAll<HTMLButtonElement>(element, "button.chip").map((item) => item.disabled)).toEqual(
      [false, true],
    );
    expect(chips(await header(fixtureHass({}, [])))).toEqual(["All good"]);
  });

  it("replaces the all-good chip when something is wrong", async () => {
    const hass = withState(withState(home(), "binary_sensor.door", "on"), "sensor.battery", "12");
    expect(chips(await header(hass))).toEqual(["6.5°", "1 light on", "1 open", "1 battery low"]);
  });

  it("colours the icons of the chips by meaning in lamplight and rooms only", async () => {
    const colors = async (style: string): Promise<string[]> => {
      const element = await header(home(), { dashboard: { type: "custom:full-house", style } });
      return findAll(element, ".chip").map((chip) =>
        chip.style.getPropertyValue("--fh-accent-text"),
      );
    };
    const [weather, lights, good] = await colors("lamplight");
    expect(weather).toBe("#4f6791");
    expect(lights).toMatch(/^#/);
    expect(new Set([weather, lights, good]).size).toBe(3);
    expect(await colors("rooms")).toEqual([weather, lights, good]);
    expect(await colors("sky")).toEqual(["", "", ""]);
    expect(await colors("focus")).toEqual(["", "", ""]);
  });

  it("changes the background with the clock, although nothing changes in the home", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.setSystemTime(new Date(2026, 0, 5, 10, 59));
    await header(home());
    expect(document.documentElement.dataset.fhTime).toBe("morning");
    await vi.advanceTimersByTimeAsync(120_000);
    expect(document.documentElement.dataset.fhTime).toBe("day");
  });

  it("changes the background with the sun, which no card shows", async () => {
    const element = await header(home());
    const attributes = { elevation: -20, rising: false };
    const sun = { entity_id: "sun.sun", state: "below_horizon", attributes };
    element.hass = { ...home(), states: { ...home().states, "sun.sun": sun } };
    expect(document.documentElement.dataset.fhTime).toBe("night");
  });

  it("holds the background in place only while it is shown", async () => {
    const page = document.body.appendChild(document.createElement("hui-root"));
    const root = page.attachShadow({ mode: "open" });
    const background = root.appendChild(document.createElement("hui-view-background"));
    const element = await header(home(), { dashboard: { type: "custom:full-house" } });
    root.append(element);
    expect(background.style.position).toBe("fixed");
    // Beside the sidebar and not behind it, else its middle is not the middle of the page.
    expect(background.style.getPropertyValue("left")).toContain("--ha-sidebar-width");
    element.remove();
    expect(background.style.position).toBe("");
  });

  it("adapts Home Assistant's bar only while it is shown", async () => {
    const page = document.body.appendChild(document.createElement("hui-root"));
    const root = page.attachShadow({ mode: "open" });
    const color = (): string => page.style.getPropertyValue("--app-header-background-color");
    const generated = { dashboard: { type: "custom:full-house" } };
    const [first, second] = [await header(home(), generated), await header(home(), generated)];
    root.append(first);
    root.append(second);
    first.remove();
    expect(color()).toBe("var(--fh-header)");
    second.remove();
    expect(color()).toBe("");
  });

  it("lists the lights that are on and switches them all off", async () => {
    const hass = withState(home(), "light.spot", "on");
    const calls = recordCalls(hass);
    const element = await header(hass);
    findAll(element, "button.chip")[1]!.click();
    expect(await popupTitle()).toBe("Lights on");
    find(document.querySelector("fh-popup")!, ".wide").click();
    expect(calls).toEqual([
      {
        domain: "light",
        service: "turn_off",
        data: { entity_id: ["light.lamp", "light.spot"] },
      },
    ]);
  });

  it("shows name and climate of a room", async () => {
    const element = await header(home(), { room: "living" });
    expect(textOf(find(element, "h1"))).toBe("Living room");
    expect(chips(element)).toEqual(["21.4°", "43 %", "Occupied"]);
  });
});

describe("the chip for light and dark", () => {
  const themed = (darkMode?: boolean, language = "en"): HomeAssistant => ({
    ...home(language),
    themes: { darkMode, theme: "default", themes: {} },
  });
  const header = (hass: HomeAssistant, extra: object = {}): Promise<HeaderCard> =>
    mount<HeaderCard>("fh-header-card", { hass, config: { type: "", ...extra } });
  const labels = (element: Element): (string | null)[] =>
    findAll(element, ".chip").map((chip) => chip.getAttribute("aria-label"));

  it.each([
    ["en", false, "Switch to dark mode"],
    ["en", true, "Switch to light mode"],
    ["de", false, "Zu Dunkel wechseln"],
    ["de", true, "Zu Hell wechseln"],
  ])("is the last one and names what it does: %s, dark %s", async (language, dark, label) => {
    const element = await header(themed(dark, language));
    expect(labels(element)).toEqual([null, null, null, label]);
    const chip = find<HTMLButtonElement>(element, "button.chip:last-child");
    expect(chip.title).toBe(label);
    expect(textOf(chip)).toBe("");
    expect(chip.querySelector<HTMLElement & { icon: string }>("ha-icon")!.icon).toBe(
      "mdi:theme-light-dark",
    );
    expect(chip.style.getPropertyValue("--fh-accent-text")).toBe("");
  });

  it("asks Home Assistant for the other mode with every tap", async () => {
    const element = await header({ ...themed(false), selectedTheme: { theme: "default" } });
    const asked: unknown[] = [];
    element.addEventListener("settheme", (event) => asked.push((event as CustomEvent).detail));
    find(element, ".chip:last-child").click();
    element.hass = { ...themed(true), selectedTheme: { theme: "default", dark: true } };
    await element.updateComplete;
    find(element, ".chip:last-child").click();
    expect(asked).toEqual([
      { theme: "default", dark: true },
      { theme: "default", dark: false },
    ]);
    expect(document.querySelector("fh-popup")).toBeNull();
  });

  it("is missing when hidden, on a room and when Home Assistant cannot switch", async () => {
    const others = [null, null, null];
    expect(labels(await header(themed(false), { hide_chips: ["dark_mode"] }))).toEqual(others);
    expect(labels(await header(themed(false), { room: "living" }))).toEqual(others);
    expect(labels(await header(themed()))).toEqual(others);
  });
});

describe("options of fh-header-card", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 0, 5, 9));
  });

  const header = (extra: object = {}, hass = troubled()): Promise<HeaderCard> =>
    mount<HeaderCard>("fh-header-card", { hass, config: { type: "", ...extra } });
  const chips = (element: Element): string[] => findAll(element, ".chip").map(textOf);

  /** A home in which every kind of warning is active. */
  function troubled(): HomeAssistant {
    const hass = fixtureHass({ living: "Living room" }, [
      ...ENTITIES,
      {
        id: "binary_sensor.leak",
        state: "on",
        area: "living",
        attributes: { device_class: "moisture" },
      },
    ]);
    return withState(withState(hass, "binary_sensor.door", "on"), "sensor.battery", "12");
  }

  const HOME_CHIPS = {
    weather: "6.5°",
    problems: "1 problem",
    lights: "1 light on",
    openings: "1 open",
    batteries: "1 battery low",
  };
  const ROOM_CHIPS = { temperature: "21.4°", humidity: "43 %", presence: "Occupied" };
  const without = (all: Record<string, string>, name: string): string[] =>
    Object.entries(all)
      .filter(([key]) => key !== name)
      .map(([, text]) => text);

  it.each(CHIPS)("hides exactly the chip %s", async (name) => {
    const hidden = { hide_chips: [name] };
    expect(chips(await header(hidden))).toEqual(without(HOME_CHIPS, name));
    expect(chips(await header({ ...hidden, room: "living" }))).toEqual(without(ROOM_CHIPS, name));
    const quiet = { weather: "6.5°", lights: "1 light on", all_good: "All good" };
    expect(chips(await header(hidden, home()))).toEqual(without(quiet, name));
  });

  it("does not claim that all is good while a hidden warning is active", async () => {
    const hass = withState(home(), "sensor.battery", "12");
    expect(chips(await header({ hide_chips: ["batteries"] }, hass))).toEqual([
      "6.5°",
      "1 light on",
    ]);
  });

  it("shows its own title instead of the greeting or the name of the room", async () => {
    for (const room of [undefined, "living"]) {
      const element = await header({ room, title: "Our home" });
      expect(textOf(find(element, "h1"))).toBe("Our home");
    }
    expect(textOf(find(await header({ title: "" }), "h1"))).toBe("Good morning");
  });

  it("leaves no date and no empty row behind", async () => {
    const element = await header({ hide_date: true, hide_chips: [...CHIPS] });
    expect(findAll(element, ".date")).toHaveLength(0);
    expect(findAll(element, ".chips")).toHaveLength(0);
  });

  describe.each([
    ["without counted devices", "attic", {}],
    ["hidden in the settings", "living", { rooms: { living: { hide: true } } }],
  ])("for a room %s", (_, room, settings) => {
    const dashboard = { type: "custom:full-house", ...settings };
    const names: Record<string, string> = { living: "Living room", attic: "Attic" };
    const withAttic = (): HomeAssistant => fixtureHass(names, ENTITIES);

    it.each([
      [undefined, names[room]],
      ["Our home", "Our home"],
    ])("stays the header of that room, with the title %s", async (title, shown) => {
      const element = await header({ room, title, dashboard }, withAttic());
      expect(textOf(find(element, "h1"))).toBe(shown);
      expect(findAll(element, ".date, .chips, .notice")).toHaveLength(0);
    });
  });

  it("says so for a room that no longer exists", async () => {
    const element = await header({ room: "gone" });
    expect(textOf(find(element, ".notice"))).toBe("This room no longer exists");
    expect(findAll(element, "h1, .chips")).toHaveLength(0);
  });

  it.each([
    [{ hide_chips: ["clock"] }, /hide_chips must be a list of: weather, problems/],
    [{ hide_chips: "lights" }, /hide_chips must be a list of/],
    [{ hide_date: "yes" }, /hide_date must be true or false/],
    [{ title: 5 }, /title needs a text/],
    [{ room: 5 }, /room needs a text/],
  ])("rejects %j", (config, message) => {
    const element = document.createElement("fh-header-card") as HeaderCard;
    expect(() => element.setConfig({ type: "", ...config } as never)).toThrow(message);
  });
});

describe("fh-heading-card", () => {
  const heading = (extra: object = {}): Promise<HeadingCard> =>
    mount<HeadingCard>("fh-heading-card", {
      hass: home(),
      config: { type: "", heading: "Lights", ...extra },
    });

  it("shows only its text without an icon", async () => {
    const element = await heading();
    expect(find(element, "h2").children).toHaveLength(0);
    expect(find(element, "h2").textContent).toBe("Lights");
  });

  it("puts a decorative icon before the text", async () => {
    const element = await heading({ icon: "mdi:lamp-outline" });
    const icon = find<HTMLElement & { icon?: string }>(element, "h2 ha-icon");
    expect(icon.icon).toBe("mdi:lamp-outline");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(textOf(find(element, "h2"))).toBe("Lights");
  });

  it.each([
    [{}, /Full House: heading is required/],
    [{ heading: 5 }, /heading needs a text/],
    [{ heading: "Lights", icon: 5 }, /icon needs a text/],
  ])("rejects %j", (config, message) => {
    const element = document.createElement("fh-heading-card") as HeadingCard;
    expect(() => element.setConfig({ type: "", ...config } as never)).toThrow(message);
  });
});

describe("fh-room-card", () => {
  const tile = (hass: HomeAssistant, room = "living"): Promise<RoomCard> =>
    mount<RoomCard>("fh-room-card", { hass, config: { type: "", room } });

  const room = (lists: Partial<Room>): Room =>
    ({
      lights: [],
      media: [],
      climates: [],
      covers: [],
      openings: [],
      presence: [],
      ...lists,
    }) as unknown as Room;
  const states = (...entities: [string, string][]): HomeAssistant =>
    fixtureHass(
      {},
      entities.map(([id, state]) => ({ id, state })),
    );

  it("shows one icon per kind first, then more of a kind, up to the limit", () => {
    const lists = {
      lights: ["light.a", "light.b"],
      climates: ["climate.a"],
      presence: ["binary_sensor.a"],
    };
    expect(tileEntities(states(), room(lists), 4)).toEqual([
      "light.a",
      "climate.a",
      "binary_sensor.a",
      "light.b",
    ]);
    expect(
      tileEntities(states(), room({ ...lists, media: ["media_player.a"], covers: ["cover.a"] }), 4),
    ).toEqual(["light.a", "media_player.a", "climate.a", "cover.a"]);
  });

  describe("light and colour", () => {
    const styled = async (style: string, hass: HomeAssistant): Promise<RoomCard> =>
      mount<RoomCard>("fh-room-card", {
        hass,
        config: { type: "", room: "living", dashboard: { type: "custom:full-house", style } },
      });
    const surfaceOf = (element: RoomCard) => find(element, ".surface");
    const lightOf = (element: RoomCard): string =>
      surfaceOf(element).style.getPropertyValue("--fh-surface-on");

    it("lights a tile in the style lamplight only while a lamp is on", async () => {
      const element = await styled("lamplight", home());
      expect(lightOf(element)).toContain("radial-gradient");
      element.hass = withState(home(), "light.lamp", "off");
      await element.updateComplete;
      expect(lightOf(element)).toBe("");
      expect(surfaceOf(element).classList.contains("on")).toBe(false);
    });

    it("ignores a lamp that is unavailable", async () => {
      const element = await styled("lamplight", withState(home(), "light.lamp", "unavailable"));
      expect(lightOf(element)).toBe("");
      expect(surfaceOf(element).classList.contains("on")).toBe(false);
    });

    it("shows the large icon in the style rooms only, hidden from screen readers", async () => {
      const mark = find(await styled("rooms", home()), ".mark");
      expect(mark.getAttribute("aria-hidden")).toBe("true");
      for (const style of ["lamplight", "sky", "focus"])
        expect(findAll(await styled(style, home()), ".mark")).toHaveLength(0);
    });

    it("gives the small icons the colour of their device, except in focus", async () => {
      const accent = async (style: string): Promise<string> =>
        find(await styled(style, home()), ".device").style.getPropertyValue("--fh-accent");
      expect(await accent("sky")).not.toBe("");
      expect(await accent("focus")).toBe("");
    });
  });

  it("shows the active one of a kind first", () => {
    const hass = states(["media_player.idle", "idle"], ["media_player.tv", "playing"]);
    const media = ["media_player.idle", "media_player.tv"];
    expect(tileEntities(hass, room({ media }), 4)).toEqual([
      "media_player.tv",
      "media_player.idle",
    ]);
  });

  it("keeps lights in place, because a tap switches them", () => {
    const hass = states(["light.a", "off"], ["light.b", "on"]);
    expect(tileEntities(hass, room({ lights: ["light.a", "light.b"] }), 4)).toEqual([
      "light.a",
      "light.b",
    ]);
  });

  it("changes the icon when another device of the room starts", async () => {
    const base = fixtureHass({ living: "Living room" }, [
      { id: "light.lamp", area: "living" },
      { id: "climate.a", state: "off", area: "living" },
      { id: "cover.a", state: "closed", area: "living" },
      { id: "media_player.a", state: "idle", area: "living" },
      { id: "media_player.tv", state: "off", area: "living" },
    ]);
    const element = await tile(base);
    const labels = (): (string | null)[] =>
      findAll(element, ".icons button").map((icon) => icon.getAttribute("aria-label"));
    expect(labels()[1]).toMatch(/^media_player\.a:/);
    element.hass = withState(base, "media_player.tv", "playing");
    await element.updateComplete;
    expect(labels()[1]).toMatch(/^media_player\.tv:/);
  });

  it("shows name, temperature and what goes on, and opens the room", async () => {
    const config = { type: "", room: "living", dashboard: { type: "custom:full-house" } };
    const element = await mount<RoomCard>("fh-room-card", { hass: home(), config });
    expect(textOf(find(element, "button.open"))).toBe("Living room 1 light on");
    expect(textOf(find(element, ".temperature"))).toBe("21.4°");
    window.history.replaceState(null, "", "/full-house/home");
    const moved = vi.fn();
    window.addEventListener("location-changed", moved, { once: true });
    find(element, "button.open").click();
    expect(window.location.pathname).toBe("/full-house/room-living");
    expect(moved).toHaveBeenCalledOnce();
  });

  it("switches lights with a tap and opens everything else", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const icons = findAll(await tile(hass), ".icons button");
    icons[0]!.click();
    expect(calls).toEqual([
      { domain: "light", service: "toggle", data: { entity_id: "light.lamp" } },
    ]);
    expect(document.querySelector("fh-popup")).toBeNull();
    icons[1]!.click();
    expect(await popupTitle()).toBe("Media_player.tv");
  });

  it("opens the light's popup with a long press", async () => {
    const icon = find(await tile(home()), ".icons button");
    const event = new Event("contextmenu", { cancelable: true });
    icon.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(await popupTitle()).toBe("Light.lamp");
  });

  it.each<[string, [string, string, object?][], string]>([
    [
      "lights first",
      [
        ["light.a", "on"],
        ["light.b", "on"],
        ["climate.a", "heat"],
      ],
      "2 lights on",
    ],
    ["heating", [["climate.a", "heat", { hvac_action: "heating" }]], "Heating"],
    ["cooling", [["climate.a", "cool", { hvac_action: "cooling" }]], "Climate on"],
    [
      "media",
      [
        ["climate.a", "off"],
        ["media_player.a", "playing"],
      ],
      "Media on",
    ],
    [
      "nothing",
      [
        ["light.a", "off"],
        ["media_player.a", "idle"],
      ],
      "All off",
    ],
    [
      "a device",
      [
        ["fan.a", "on"],
        ["switch.a", "off"],
        ["media_player.a", "off"],
      ],
      "1 device on",
    ],
    [
      "devices",
      [
        ["fan.a", "on"],
        ["switch.a", "on"],
        ["vacuum.a", "cleaning"],
      ],
      "3 devices on",
    ],
    [
      "no lock or plant",
      [
        ["lock.a", "unlocked"],
        ["plant.a", "problem"],
      ],
      "All off",
    ],
    ["a device out of reach", [["switch.a", "unavailable"]], "All off"],
  ])("says what goes on: %s", (_, entities, expected) => {
    const hass = fixtureHass(
      {},
      entities.map(([id, state, attributes]) => ({ id, state, attributes: { ...attributes } })),
    );
    const of = (domain: string) => entities.map(([id]) => id).filter((id) => id.startsWith(domain));
    const lists = {
      lights: of("light."),
      climates: of("climate."),
      media: of("media_player."),
      devices: entities
        .map(([id]) => id)
        .filter((id) => !/^(light|climate|media_player)\./.test(id)),
    };
    expect(roomText(hass, room(lists))).toBe(expected);
  });

  it("follows a device that is only in its text", async () => {
    const of = (state: string) =>
      fixtureHass({ living: "Living room" }, [
        { id: "light.a", area: "living", state: "off" },
        { id: "fan.a", area: "living", state },
      ]);
    const element = await tile(of("on"), "living");
    expect(textOf(find(element, "button.open"))).toBe("Living room 1 device on");
    element.hass = withState(element.hass!, "fan.a", "off");
    await element.updateComplete;
    expect(textOf(find(element, "button.open"))).toBe("Living room All off");
  });

  it("is twice as wide as the main room and shows more icons there", async () => {
    const config = { type: "", room: "living" };
    const small = await mount<RoomCard>("fh-room-card", { hass: home(), config });
    const wide = await mount<RoomCard>("fh-room-card", {
      hass: home(),
      config: { ...config, wide: true },
    });
    expect([small, wide].map((card) => card.getGridOptions().columns)).toEqual([6, 12]);
    expect([small, wide].map((card) => findAll(card, ".icons button").length)).toEqual([3, 5]);
  });

  it("says so for a room that no longer exists", async () => {
    expect(textOf(find(await tile(home(), "gone"), ".notice"))).toBe("This room no longer exists");
  });
});

describe("fh-active-card", () => {
  const active = (hass: HomeAssistant): Promise<ActiveCard> =>
    mount<ActiveCard>("fh-active-card", { hass, config: { type: "" } });

  it("says so when nothing runs", async () => {
    expect(textOf(find(await active(home()), ".empty"))).toBe("Nothing is active right now");
  });

  it("lists what runs, without lights and without devices that are gone", async () => {
    let hass = withState(home(), "media_player.tv", "playing");
    hass = withState(hass, "climate.heating", "unavailable", { hvac_action: "heating" });
    const cards = findAll<HTMLElement & { config: { entity: string } }>(
      await active(hass),
      "fh-entity-card",
    );
    expect(cards.map((card) => card.config.entity)).toEqual(["media_player.tv"]);
  });
});

describe("options of fh-active-card", () => {
  const running = (): HomeAssistant =>
    fixtureHass({ living: "Living room", bath: "Bathroom", attic: "Attic" }, [
      { id: "media_player.tv", state: "playing", area: "living" },
      { id: "fan.living", state: "on", area: "living" },
      { id: "fan.bath", state: "on", area: "bath" },
      { id: "light.living", area: "living" },
      { id: "light.bath", area: "bath" },
    ]);

  const listed = async (extra: object): Promise<string[]> => {
    const element = await mount<ActiveCard>("fh-active-card", {
      hass: running(),
      config: { type: "", ...extra },
    });
    return findAll<HTMLElement & { config: { entity: string } }>(element, "fh-entity-card").map(
      (card) => card.config.entity,
    );
  };

  it("lists only the chosen rooms", async () => {
    expect(await listed({ areas: ["living"] })).toEqual(["media_player.tv", "fan.living"]);
    expect(await listed({ areas: ["gone", "bath"] })).toEqual(["fan.bath"]);
    expect(await listed({ areas: [] })).toHaveLength(3);
  });

  it.each<[string, string, object]>([
    ["only rooms that are gone", "This room no longer exists", { areas: ["gone", "lost"] }],
    ["an area without devices", "Nothing is active right now", { areas: ["attic"] }],
    [
      "such an area and one that is gone",
      "Nothing is active right now",
      { areas: ["attic", "gone"] },
    ],
    [
      "a room hidden in the settings",
      "Nothing is active right now",
      {
        areas: ["bath"],
        dashboard: { type: "custom:full-house", rooms: { bath: { hide: true } } },
      },
    ],
  ])("says why nothing is listed for %s", async (_, text, extra) => {
    const element = await mount<ActiveCard>("fh-active-card", {
      hass: running(),
      config: { type: "", ...extra },
    });
    expect(textOf(find(element, ".surface"))).toBe(text);
    expect(findAll(element, ".notice")).toHaveLength(text.startsWith("This") ? 1 : 0);
  });

  it("never lists what is excluded, however it is written", async () => {
    const exclude = ["media_player.tv", { entity: "fan.bath" }];
    expect(await listed({ exclude })).toEqual(["fan.living"]);
    expect(await listed({ exclude, areas: ["bath"] })).toEqual([]);
  });

  it("says that nothing is active when everything is excluded", async () => {
    const element = await mount<ActiveCard>("fh-active-card", {
      hass: running(),
      config: { type: "", exclude: ["media_player.tv", "fan.living", "fan.bath"] },
    });
    expect(textOf(find(element, ".empty"))).toBe("Nothing is active right now");
  });

  it.each([
    [{ areas: "living" }, /areas needs a list of area ids/],
    [{ exclude: "fan.bath" }, /exclude needs a list of entities/],
  ])("rejects %j", (config, message) => {
    const element = document.createElement("fh-active-card") as ActiveCard;
    expect(() => element.setConfig({ type: "", ...config } as never)).toThrow(message);
  });
});

describe("fh-devices-card", () => {
  const entities = [
    "light.lamp",
    { entity: "light.spot" },
    { entity: "media_player.tv", name: "Cinema", icon: "mdi:filmstrip" },
  ];
  const devices = (extra: object = {}): Promise<DevicesCard> =>
    mount<DevicesCard>("fh-devices-card", {
      hass: home(),
      config: { type: "", entities, ...extra },
    });
  const inner = async (element: Element): Promise<EntityCard[]> => {
    const cards = findAll<EntityCard>(element, "fh-entity-card");
    await Promise.all(cards.map((card) => card.updateComplete));
    return cards;
  };
  const names = async (element: Element): Promise<string[]> =>
    (await inner(element)).map((card) => textOf(find(card, ".name")));

  it("takes ids and entries with a name and an icon of their own", async () => {
    const element = await devices();
    expect(await names(element)).toEqual(["Light.lamp", "Light.spot", "Cinema"]);
    const cards = await inner(element);
    expect(find<HTMLElement & { icon?: string }>(cards[2]!, ".icon ha-icon").icon).toBe(
      "mdi:filmstrip",
    );
  });

  it("treats null in an entry like an option that is not there", async () => {
    const element = document.createElement("fh-devices-card") as DevicesCard;
    const entry = { entity: "light.lamp", name: null, icon: null };
    element.setConfig({ type: "", entities: [entry] } as never);
    element.hass = home();
    document.body.append(element);
    await element.updateComplete;
    expect(await names(element)).toEqual(["Light.lamp"]);
    const [card] = await inner(element);
    expect(find<HTMLElement & { icon?: string }>(card!, ".icon ha-icon").icon).toBe(
      "mdi:lightbulb-outline",
    );
  });

  it("can show full names, except where an entry has its own", async () => {
    const hass = withState(home(), "light.lamp", "on", { friendly_name: "Living room lamp" });
    const element = await devices();
    element.hass = hass;
    await element.updateComplete;
    expect((await names(element))[0]).toBe("Lamp");
    element.setConfig({ type: "", entities, full_name: true });
    await element.updateComplete;
    expect(await names(element)).toEqual(["Living room lamp", "light.spot", "Cinema"]);
  });

  it("draws again when the entity of an entry changes", async () => {
    const element = await devices();
    element.hass = withState(element.hass!, "media_player.tv", "playing");
    await element.updateComplete;
    const cards = await inner(element);
    expect(find(cards[2]!, ".surface").classList.contains("on")).toBe(true);
  });

  it("asks for devices while it has none", async () => {
    const element = document.createElement("fh-devices-card") as DevicesCard;
    expect(() => element.setConfig({ type: "", entities: [] })).not.toThrow();
    element.hass = home();
    document.body.append(element);
    await element.updateComplete;
    expect(textOf(find(element, ".surface.notice"))).toBe("Choose devices");
    element.hass = home("de");
    await element.updateComplete;
    expect(textOf(find(element, ".surface.notice"))).toBe("Wähle Geräte");
    element.setConfig({ type: "", entities });
    await element.updateComplete;
    expect(findAll(element, ".notice")).toHaveLength(0);
    expect(findAll(element, "fh-entity-card")).toHaveLength(3);
  });

  it.each([
    [{}, /Full House: entities is required/],
    [{ entities: "light.lamp" }, /entities needs a list of entities/],
    [{ entities: [{ name: "Lamp" }] }, /entities needs a list of entities/],
    [{ entities: [{ entity: "light.lamp", name: 5 }] }, /entities needs a list of entities/],
    [{ entities: [{ entity: "light.lamp", icon: 5 }] }, /entities needs a list of entities/],
    [{ entities: [], full_name: "yes" }, /full_name must be true or false/],
  ])("rejects %j", (config, message) => {
    const element = document.createElement("fh-devices-card") as DevicesCard;
    expect(() => element.setConfig({ type: "", ...config } as never)).toThrow(message);
  });
});

describe("fh-active-card with thermostats", () => {
  it("never carries a chosen temperature over to the next thermostat in the list", async () => {
    const heating = (id: string, temperature: number): FixtureEntity => ({
      id,
      state: "heat",
      area: "living",
      attributes: { hvac_action: "heating", temperature },
    });
    const hass = fixtureHass({ living: "Living room" }, [
      heating("climate.a", 23),
      heating("climate.b", 18),
    ]);
    const calls = recordCalls(hass);
    const element = await mount<ActiveCard>("fh-active-card", { hass, config: { type: "" } });
    find(find(element, "fh-entity-card"), ".control button").click();
    const next = withState(hass, "climate.a", "heat", { hvac_action: "idle" });
    element.hass = next;
    await element.updateComplete;
    const card = find<HTMLElement & { updateComplete: Promise<unknown> }>(
      element,
      "fh-entity-card",
    );
    await card.updateComplete;
    find(card, ".control button").click();
    expect(calls.map((call) => call.data)).toEqual([
      { entity_id: "climate.a", temperature: 22.5 },
      { entity_id: "climate.b", temperature: 17.5 },
    ]);
  });
});

describe("homeOf", () => {
  it("notices a light group that reports its lights later", () => {
    const config = { type: "custom:full-house" };
    const hass = home();
    expect(homeOf(hass, config).rooms[0]!.lightMembers).toEqual({});
    const later = withState(hass, "light.lamp", "on", { entity_id: ["light.spot"] });
    expect(homeOf(later, config).rooms[0]!.lightMembers).toEqual({ "light.lamp": ["light.spot"] });
  });

  it("draws again when a device moves to another room", async () => {
    const hass = fixtureHass({ living: "Living room", bath: "Bathroom" }, [
      { id: "light.lamp", area: "living", device: "lamp" },
      { id: "light.other", area: "bath" },
    ]);
    const element = await mount<RoomCard>("fh-room-card", {
      hass,
      config: { type: "", room: "bath" },
    });
    expect(findAll(element, ".icons button")).toHaveLength(1);
    element.hass = { ...hass, devices: { lamp: { id: "lamp", area_id: "bath" } } };
    await element.updateComplete;
    expect(findAll(element, ".icons button")).toHaveLength(2);
  });

  it("computes the rooms again only when the home itself changes", () => {
    const config = { type: "custom:full-house" };
    const hass = home();
    const first = homeOf(hass, config);
    expect(homeOf(withState(hass, "light.lamp", "off"), config)).toBe(first);
    expect(homeOf({ ...hass, entities: { ...hass.entities } }, config)).not.toBe(first);
  });
});

describe("a card added by hand", () => {
  const SKY = { strategy: { type: "custom:full-house", style: "sky" } };
  const FOREIGN = { views: [] };

  /** A home whose dashboard is read only when the test says so. */
  function waiting(saved: unknown): { hass: HomeAssistant; answer: () => Promise<void> } {
    let release = (): void => undefined;
    const request = new Promise((resolve) => (release = () => resolve(saved)));
    const hass = { ...home(), callWS: (() => request) as HomeAssistant["callWS"] };
    const answer = async (): Promise<void> => {
      release();
      await new Promise((resolve) => setTimeout(resolve));
    };
    return { hass, answer };
  }

  beforeEach(() => {
    document.documentElement.dataset.fhStyle = "sky";
  });

  const heading = (hass: HomeAssistant): Promise<HeadingCard> =>
    mount<HeadingCard>("fh-heading-card", { hass, config: { type: "", heading: "Lights" } });

  it("takes the style of the dashboard and leaves the page alone until it knows it", async () => {
    const { hass, answer } = waiting(SKY);
    const card = await heading(hass);
    card.hass = { ...hass };
    await card.updateComplete;
    expect(document.documentElement.dataset.fhStyle).toBe("sky");
    await answer();
    await card.updateComplete;
    expect(document.documentElement.dataset.fhStyle).toBe("sky");
    expect(card.look).toBe("sky");
  });

  it("uses the defaults on a dashboard of another kind", async () => {
    const { hass, answer } = waiting(FOREIGN);
    const card = await heading(hass);
    await answer();
    await card.updateComplete;
    expect(document.documentElement.dataset.fhStyle).toBe("lamplight");
  });

  it("learns the answer that came while it was away", async () => {
    const { hass, answer } = waiting(SKY);
    const card = await heading(hass);
    card.remove();
    await answer();
    document.body.append(card);
    await card.updateComplete;
    expect(card.look).toBe("sky");
  });

  it("does not let the cards inside it change the style of the page early", async () => {
    const { hass, answer } = waiting(SKY);
    const element = await mount<DevicesCard>("fh-devices-card", {
      hass,
      config: { type: "", entities: ["light.lamp"] },
    });
    const inner = find<EntityCard>(element, "fh-entity-card");
    await inner.updateComplete;
    expect(document.documentElement.dataset.fhStyle).toBe("sky");
    await answer();
    await inner.updateComplete;
    expect(inner.look).toBe("sky");
  });

  it.each([
    ["leaves the bar of a foreign dashboard alone", FOREIGN, {}, "", ""],
    ["adapts the bar of a dashboard of ours", SKY, {}, "", "var(--fh-header)"],
    [
      "adapts the bar at once with its own configuration",
      FOREIGN,
      { dashboard: { type: "custom:full-house" } },
      "var(--fh-header)",
      "var(--fh-header)",
    ],
  ])("%s", async (_, saved, extra, before, after) => {
    const page = document.body.appendChild(document.createElement("hui-root"));
    const root = page.attachShadow({ mode: "open" });
    const color = (): string => page.style.getPropertyValue("--app-header-background-color");
    const { hass, answer } = waiting(saved);
    const element = document.createElement("fh-header-card") as HeaderCard;
    Object.assign(element, { hass, config: { type: "", ...extra } });
    root.append(element);
    await element.updateComplete;
    expect(color()).toBe(before);
    await answer();
    await element.updateComplete;
    expect(color()).toBe(after);
    element.remove();
    expect(color()).toBe("");
  });

  it.each([
    ["never where the dashboard turns out to be foreign", FOREIGN, ""],
    ["once the dashboard turns out to be ours", SKY, "var(--fh-header)"],
  ])("adapts the bar after a question that failed: %s", async (_, saved, after) => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    let isDown = true;
    const hass = {
      ...home(),
      callWS: (async () => {
        if (isDown) throw new Error("down");
        return saved;
      }) as HomeAssistant["callWS"],
    };
    const page = document.body.appendChild(document.createElement("hui-root"));
    const color = (): string => page.style.getPropertyValue("--app-header-background-color");
    const element = document.createElement("fh-header-card") as HeaderCard;
    Object.assign(element, { hass, config: { type: "" } });
    page.attachShadow({ mode: "open" }).append(element);
    await vi.advanceTimersByTimeAsync(0);
    await element.updateComplete;
    expect(color()).toBe("");
    isDown = false;
    // The next question is asked with a change of the home, half a minute later at the earliest.
    await vi.advanceTimersByTimeAsync(30_000);
    element.hass = withState(hass, "light.lamp", "off");
    await vi.advanceTimersByTimeAsync(0);
    await element.updateComplete;
    expect(color()).toBe(after);
  });
});

describe("a card with a copy of the configuration", () => {
  const COPY: FullHouseConfig = { type: "custom:full-house", style: "rooms" };
  const heading = (hass: HomeAssistant, dashboard: FullHouseConfig): Promise<HeadingCard> =>
    mount<HeadingCard>("fh-heading-card", {
      hass,
      config: { type: "", heading: "Lights", dashboard },
    });
  const answering = (answer: () => unknown): HomeAssistant => ({
    ...home(),
    callWS: vi.fn(async () => answer()) as HomeAssistant["callWS"],
  });
  const settled = async (card: HeadingCard): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve));
    await card.updateComplete;
  };

  it.each([
    ["the block of the dashboard", () => ({ full_house: { style: "sky" }, views: [] }), "sky"],
    ["its copy without a block", () => ({ views: [] }), "rooms"],
  ])("follows %s", async (_, answer, look) => {
    document.documentElement.dataset.fhStyle = "focus";
    const card = await heading(answering(answer), COPY);
    expect(document.documentElement.dataset.fhStyle).toBe("focus");
    await settled(card);
    expect(card.look).toBe(look);
    expect(document.documentElement.dataset.fhStyle).toBe(look);
  });

  it("follows its copy when the dashboard cannot be read", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const hass = answering(() => {
      throw new Error("down");
    });
    const card = await heading(hass, COPY);
    await settled(card);
    expect(card.look).toBe("rooms");
    expect(document.documentElement.dataset.fhStyle).toBe("rooms");
  });

  it("does not ask while the dashboard builds itself", async () => {
    const hass = answering(() => ({ full_house: { style: "sky" } }));
    const config: FullHouseConfig = { ...COPY };
    generateDashboard(config, hass);
    const card = await heading(hass, config);
    expect(document.documentElement.dataset.fhStyle).toBe("rooms");
    await settled(card);
    expect(card.look).toBe("rooms");
    expect(hass.callWS).not.toHaveBeenCalled();
  });
});

describe("the way to the settings", () => {
  const type = "custom:full-house";
  const COPY = { views: [{ cards: [{ type: "", dashboard: { type, style: "rooms" } }] }] };
  const BLOCK = { full_house: { type, style: "sky" }, views: [] };

  async function gears(
    saved: unknown,
    { isAdmin = true, ...props }: { isAdmin?: boolean; room?: string; preview?: boolean } = {},
  ): Promise<HTMLElement[]> {
    const hass: HomeAssistant = {
      ...home(),
      user: { is_admin: isAdmin },
      callWS: (async () => saved) as HomeAssistant["callWS"],
    };
    const { room, preview } = props;
    const card = await mount<HeaderCard>("fh-header-card", {
      hass,
      config: { type: "", room },
      preview,
    });
    expect(findAll(card, "button.settings")).toHaveLength(0);
    await new Promise((resolve) => setTimeout(resolve));
    await card.updateComplete;
    return findAll(card, "button.settings");
  }

  it.each([
    ["with the block", BLOCK, {}, 1],
    ["with only a copy on a card", COPY, {}, 1],
    ["on the page of a room", BLOCK, { room: "living" }, 1],
    ["not for others than administrators", BLOCK, { isAdmin: false }, 0],
    ["not while cards are edited or previewed", BLOCK, { preview: true }, 0],
    ["not where the dashboard builds itself", { strategy: { type } }, {}, 0],
    ["not on a dashboard of another kind", { views: [] }, {}, 0],
  ])("is there %s", async (_, saved, options, count) => {
    expect(await gears(saved, options)).toHaveLength(count);
  });

  it("appears without a reload once Home Assistant has taken control", async () => {
    const config: FullHouseConfig = { type };
    const hass: HomeAssistant = {
      ...home(),
      user: { is_admin: true },
      callWS: vi.fn(async () => BLOCK) as HomeAssistant["callWS"],
    };
    generateDashboard(config, hass);
    const card = await mount<HeaderCard>("fh-header-card", {
      hass,
      config: { type: "", dashboard: config },
      preview: false,
    });
    expect(hass.callWS).not.toHaveBeenCalled();
    // It keeps the cards and starts its edit mode, which a dashboard that builds itself never has.
    for (const preview of [true, false]) {
      card.preview = preview;
      await card.updateComplete;
      await new Promise((resolve) => setTimeout(resolve));
      await card.updateComplete;
      expect(findAll(card, "button.settings")).toHaveLength(preview ? 0 : 1);
    }
    expect(card.look).toBe("sky");
  });

  it("opens them", async () => {
    const [gear] = await gears(BLOCK);
    expect(gear!.getAttribute("aria-label")).toBe("Dashboard settings");
    gear!.click();
    const dialog = document.querySelector<SettingsDialog>("fh-settings-dialog")!;
    await dialog.updateComplete;
    expect(textOf(find(dialog, "h2"))).toBe("Dashboard settings");
    expect(dialog.opened).toEqual({ type, style: "sky" });
    dialog.remove();
  });
});
