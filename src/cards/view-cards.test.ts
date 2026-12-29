import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { detector, level, machine, single, vacuum } from "../../test/homes/parts";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import { bathroom, hoursAgo, NOW, RUNNING, WASHER, washer, type Says } from "../../test/washer";
import type { TopicsConfig } from "../core/config";
import type { Room } from "../core/home-model";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import type { ActiveCard } from "./active-card";
import { homeOf } from "./base-card";
import { greetingKey, type HeaderCard } from "./header-card";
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
    const element = await header(home());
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
    const [first, second] = [await header(home()), await header(home())];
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

  describe("with topics", () => {
    const contact = (name: string, state: string, area?: string): FixtureEntity => ({
      ...detector("door", name, area),
      state,
    });
    const lamp: FixtureEntity = { id: "light.lamp", area: "living" };
    const HOUSE: FixtureEntity[] = [
      lamp,
      contact("terrace", "on", "living"),
      contact("cellar", "on"),
      single("lock", "front", undefined, { state: "unlocked" }),
      single("cover", "garage", undefined, {
        state: "open",
        attributes: { device_class: "garage" },
      }),
    ];
    const chipsOf = async (entities: FixtureEntity[], topics?: TopicsConfig): Promise<string[]> =>
      chips(
        await header(fixtureHass({ living: "Living room" }, entities), {
          dashboard: { type: "x", topics },
        }),
      );

    it("counts what is open exactly like the tile, and lists the same", async () => {
      const hass = fixtureHass({ living: "Living room" }, HOUSE);
      const config = { type: "", topic: "security", dashboard: { type: "x" } };
      const tile = await mount<HeaderCard>("fh-topic-card", { hass, config });
      const element = await header(hass, config);
      expect(chips(element)).toEqual(["0 lights on", "4 open"]);
      expect(textOf(find(tile, ".figure"))).toBe("4 open");
      findAll(element, "button.chip")[1]!.click();
      const [target] = document.querySelector<FullHousePopup>("fh-popup")!.stack;
      expect((target as { entities: string[] }).entities).toEqual([
        "binary_sensor.terrace",
        "binary_sensor.cellar",
        "lock.front",
        "cover.garage",
      ]);
    });

    it("lists the contact of a door that stands open with its bolt out", async () => {
      const hass = fixtureHass({}, [
        single("lock", "front", undefined, { state: "locked" }),
        { ...contact("front", "on"), id: "binary_sensor.front_contact" },
      ]);
      const element = await header(hass);
      expect(chips(element)).toEqual(["1 open"]);
      find(element, "button.chip").click();
      expect(document.querySelector<FullHousePopup>("fh-popup")!.stack).toMatchObject([
        { entities: ["binary_sensor.front_contact"] },
      ]);
    });

    it("says that all is good only when no topic has anything to report", async () => {
      const plant = (state: string): FixtureEntity => ({ id: "plant.fern", state });
      expect(await chipsOf([plant("ok"), contact("cellar", "off")])).toEqual(["All good"]);
      expect(await chipsOf([plant("problem"), contact("cellar", "off")])).toEqual([]);
      expect(await chipsOf([plant("ok"), contact("cellar", "unavailable")])).toEqual([]);
      const alarm = single("alarm_control_panel", "alarm", undefined, { state: "pending" });
      expect(await chipsOf([alarm])).toEqual([]);
    });

    describe("a contact of which nobody knows whether it belongs to the building", () => {
      const box = (state: string): FixtureEntity[] => [
        { ...detector("window", "box", "living"), state },
        single("switch", "box", "living"),
      ];

      it("counts in the chip while it is open, and is in its popup", async () => {
        const element = await header(
          fixtureHass({ living: "Living room" }, [lamp, ...box("on"), contact("cellar", "off")]),
        );
        expect(chips(element)).toEqual(["0 lights on", "1 open"]);
        findAll(element, "button.chip")[1]!.click();
        expect(document.querySelector<FullHousePopup>("fh-popup")!.stack).toMatchObject([
          { entities: ["binary_sensor.box"] },
        ]);
        expect(await chipsOf([lamp, ...box("off")])).toEqual(["0 lights on", "All good"]);
      });

      it("adds to what the tile counts, which speaks only of what it watches", async () => {
        const hass = fixtureHass({ living: "Living room" }, [...HOUSE, ...box("on")]);
        const config = { type: "", topic: "security", dashboard: { type: "x" } };
        const tile = await mount<HeaderCard>("fh-topic-card", { hass, config });
        expect(chips(await header(hass, config))).toEqual(["0 lights on", "5 open"]);
        expect(textOf(find(tile, ".figure"))).toBe("4 open");
      });

      it("counts once and in both when the user says that it does", async () => {
        const topics = { show: ["binary_sensor.box"] };
        expect(await chipsOf([lamp, ...box("on")], topics)).toEqual(["0 lights on", "1 open"]);
      });

      it("stays out when the user left it out, or as the door of a machine", async () => {
        const topics = { leave_out: ["binary_sensor.box"] };
        const good = ["0 lights on", "All good"];
        expect(await chipsOf([lamp, ...box("on")], topics)).toEqual(good);
        const door = { ...detector("door", "washer", "living"), state: "on" };
        expect(await chipsOf([lamp, ...machine("washer", "miele", "living"), door])).toEqual([
          "0 lights on",
          "1 not reachable",
        ]);
      });
    });

    describe("a single device without a tile", () => {
      const stack = (): unknown => document.querySelector<FullHousePopup>("fh-popup")!.stack;
      const robot = (state: string, filter = "50"): FixtureEntity[] => {
        const [cleaner, part] = vacuum("robot", "living");
        return [
          { ...cleaner!, state },
          { ...part!, state: filter },
        ];
      };
      const inLiving = (entities: FixtureEntity[]): Promise<HeaderCard> =>
        header(fixtureHass({ living: "Living room" }, [lamp, ...entities]));

      it("says in a chip that it needs the user, and lists it", async () => {
        const element = await inLiving(robot("docked", "5"));
        expect(chips(element)).toEqual(["0 lights on", "1 needs you"]);
        findAll(element, "button.chip")[1]!.click();
        expect(stack()).toMatchObject([{ title: "Needs you", entities: ["vacuum.robot"] }]);
        expect(chips(await inLiving(robot("docked")))).toEqual(["0 lights on", "All good"]);
      });

      it("says in a chip that it cannot be reached, and lists it once", async () => {
        const element = await inLiving(robot("unavailable"));
        expect(chips(element)).toEqual(["0 lights on", "1 not reachable"]);
        findAll(element, "button.chip")[1]!.click();
        expect(stack()).toMatchObject([{ title: "Not reachable", entities: ["vacuum.robot"] }]);
        const lock = single("lock", "front", "living", { state: "unavailable" });
        const part = { ...level("filter_left", "front", "living"), state: "unavailable" };
        const both = await inLiving([lock, part]);
        expect(chips(both)).toEqual(["0 lights on", "1 not reachable"]);
        findAll(both, "button.chip")[1]!.click();
        expect((stack() as { entities: string[] }[])[0]!.entities).toHaveLength(1);
      });

      it("has no second chip for what is open", async () => {
        const lock = single("lock", "front", "living", { state: "unlocked" });
        expect(chips(await inLiving([lock]))).toEqual(["0 lights on", "1 open"]);
      });

      it("also says it beside a chip that is about something else", async () => {
        const box = [
          { ...detector("window", "box", "living"), state: "on" },
          single("switch", "box", "living"),
        ];
        expect(chips(await inLiving([...robot("docked", "5"), ...box]))).toEqual([
          "0 lights on",
          "1 open",
          "1 needs you",
        ]);
      });

      it("leaves it to the tile where there is one", async () => {
        const two = [...robot("docked", "5"), { id: "plant.fern", state: "ok" }];
        expect(chips(await inLiving(two))).toEqual(["0 lights on"]);
      });
    });

    it("counts a danger like the tile", async () => {
      const smoke = { ...detector("smoke", "smoke"), state: "on" };
      expect(await chipsOf([smoke])).toEqual(["1 problem"]);
      expect(await chipsOf([smoke], { leave_out: ["binary_sensor.smoke"] })).toEqual(["All good"]);
    });

    it("counts as before while both topics are hidden", async () => {
      const topics: TopicsConfig = { hide: ["household", "security"] };
      expect(await chipsOf(HOUSE, topics)).toEqual(["0 lights on", "1 open"]);
      const quiet = HOUSE.filter(({ id }) => id !== "binary_sensor.terrace");
      expect(await chipsOf([...quiet, { id: "plant.fern", state: "problem" }], topics)).toEqual([
        "0 lights on",
        "All good",
      ]);
      const smoke = { ...detector("smoke", "smoke"), state: "on" };
      expect(await chipsOf([smoke], topics)).toEqual(["1 problem"]);
    });

    it("follows an entity that only a topic knows", async () => {
      const hass = fixtureHass({}, HOUSE);
      const element = await header(hass);
      element.hass = withState(hass, "cover.garage", "closed");
      await element.updateComplete;
      expect(chips(element)).toEqual(["3 open"]);
    });

    it("ignores the topics on the page of a room", async () => {
      const hass = fixtureHass({ living: "Living room" }, HOUSE);
      const element = await header(hass, { room: "living" });
      const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
      element.hass = withState(hass, "cover.garage", "closed");
      await element.updateComplete;
      expect(render).not.toHaveBeenCalled();
    });

    it("has only a title on the page of a topic", async () => {
      const element = await header(home(), { title: "Security" });
      expect(textOf(find(element, "h1"))).toBe("Security");
      expect(chips(element)).toEqual([]);
      expect(findAll(element, ".date, .chips")).toHaveLength(0);
    });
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
    const element = await tile(home());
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

describe("fh-active-card with machines", () => {
  beforeEach(() => void vi.useFakeTimers({ now: NOW }));
  afterEach(() => vi.useRealTimers());

  type Listed = HTMLElement & { config: { entity: string } };
  const active = (hass: HomeAssistant, topics?: TopicsConfig): Promise<ActiveCard> =>
    mount<ActiveCard>("fh-active-card", {
      hass,
      config: { type: "", dashboard: { type: "x", topics } },
    });
  const listed = (element: Element): string[] =>
    findAll<Listed>(element, ".devices > *").map(
      ({ localName, config }) => `${localName} ${config.entity}`,
    );
  const machines = (first: Says, second: Says): FixtureEntity[] => [
    ...washer(first, "dryer"),
    ...washer(second),
  ];

  it("lists running ones first, then finished ones, then everything else", async () => {
    const finished = { ...RUNNING, state: "finished", changed: hoursAgo(1) };
    const hass = bathroom(
      { id: "media_player.radio", state: "playing", area: "bath" },
      ...machines(finished, RUNNING),
    );
    expect(listed(await active(hass))).toEqual([
      `fh-appliance-card ${WASHER}`,
      "fh-appliance-card sensor.dryer_state",
      "fh-entity-card media_player.radio",
    ]);
  });

  it("keeps a finished one only as long as it needs the user, also without a new state", async () => {
    const finished = { ...RUNNING, state: "finished", changed: hoursAgo(11.99) };
    const element = await active(bathroom(...machines({ ...RUNNING, state: "off" }, finished)));
    expect(listed(element)).toEqual([`fh-appliance-card ${WASHER}`]);
    expect(findAll(element, ".empty")).toHaveLength(0);
    vi.advanceTimersByTime(60_000);
    await element.updateComplete;
    expect(findAll(element, ".empty")).toHaveLength(1);
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaves out what the user left out", async () => {
    const element = await active(bathroom(...washer(RUNNING)), { leave_out: [WASHER] });
    expect(findAll(element, ".empty")).toHaveLength(1);
  });

  it("has one card for a machine that is a fan as well", async () => {
    const hass = bathroom(...washer(RUNNING), {
      id: "fan.washer",
      state: "on",
      device: "washer",
      deviceName: "Washing machine",
      area: "bath",
    });
    expect(listed(await active(hass))).toEqual([`fh-appliance-card ${WASHER}`]);
  });

  it("hands on what the machine reports", async () => {
    const hass = bathroom(...washer(RUNNING));
    const element = await active(hass);
    element.hass = withState(hass, "sensor.washer_time_remaining", "41");
    await element.updateComplete;
    const card = find<ActiveCard>(element, "fh-appliance-card");
    await card.updateComplete;
    expect(textOf(find(card, ".figure"))).toBe("41 min");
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
