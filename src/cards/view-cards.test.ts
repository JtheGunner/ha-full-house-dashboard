import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import type { Room } from "../core/home-model";
import type { HomeAssistant } from "../core/types";
import type { ActiveCard } from "./active-card";
import { homeOf } from "./base-card";
import { greetingKey, type HeaderCard } from "./header-card";
import { tileEntities, type RoomCard } from "./room-card";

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
    expect(chips(element)).toEqual(["6.5°", "1 Light on", "All good"]);
  });

  it("writes text and date in German, and both in English for other languages", async () => {
    const german = await header(home("de"));
    expect(textOf(find(german, ".label"))).toBe("Montag, 5. Januar");
    const french = await header(home("fr"));
    expect(textOf(find(french, "h1"))).toBe("Good morning");
    expect(textOf(find(french, ".label"))).toBe("Monday, January 5");
  });

  it("replaces the all-good chip when something is wrong", async () => {
    const hass = withState(withState(home(), "binary_sensor.door", "on"), "sensor.battery", "12");
    expect(chips(await header(hass))).toEqual(["6.5°", "1 Light on", "1 Open", "1 Battery low"]);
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

describe("fh-room-card", () => {
  const tile = (hass: HomeAssistant, room = "living"): Promise<RoomCard> =>
    mount<RoomCard>("fh-room-card", { hass, config: { type: "", room } });

  it("shows one icon per kind first, then more of a kind", () => {
    const room = {
      lights: ["light.a", "light.b"],
      media: [],
      climates: ["climate.a"],
      covers: [],
      openings: [],
      presence: ["binary_sensor.a"],
    } as unknown as Room;
    expect(tileEntities(room)).toEqual(["light.a", "climate.a", "binary_sensor.a", "light.b"]);
    expect(tileEntities({ ...room, media: ["media_player.a"], covers: ["cover.a"] })).toHaveLength(
      4,
    );
  });

  it("shows name and temperature and opens the room", async () => {
    const element = await tile(home());
    expect(textOf(find(element, "button.open"))).toBe("Living room 21.4°");
    window.history.replaceState(null, "", "/full-house/home");
    const moved = vi.fn();
    window.addEventListener("location-changed", moved, { once: true });
    find(element, "button.open").click();
    expect(window.location.pathname).toBe("/full-house/living");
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
    expect(await popupTitle()).toBe("media_player.tv");
  });

  it("opens the light's popup with a long press", async () => {
    const icon = find(await tile(home()), ".icons button");
    const event = new Event("contextmenu", { cancelable: true });
    icon.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(await popupTitle()).toBe("light.lamp");
  });

  it("is empty for a room that no longer exists", async () => {
    expect(findAll(await tile(home(), "gone"), ".surface")).toHaveLength(0);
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

describe("homeOf", () => {
  it("computes the rooms again only when the home itself changes", () => {
    const config = { type: "custom:full-house" };
    const hass = home();
    const first = homeOf(hass, config);
    expect(homeOf(withState(hass, "light.lamp", "off"), config)).toBe(first);
    expect(homeOf({ ...hass, entities: { ...hass.entities } }, config)).not.toBe(first);
  });
});
