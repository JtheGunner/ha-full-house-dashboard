import type { LitElement } from "lit";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  onTestFinished,
} from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { detector, level, machine, single, vacuum } from "../../test/homes/parts";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import { bathroom, hoursAgo, NOW, RUNNING, WASHER, washer, type Says } from "../../test/washer";
import type { FullHouseConfig, TopicsConfig } from "../core/config";
import type { Room } from "../core/home-model";
import { dictionaries } from "../core/i18n";
import { en, type Locale } from "../core/locales/en";
import { forgetDashboards } from "../core/shown-dashboard";
import { forgetLastReports } from "../core/topics/last-report";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import { titleOnly } from "../strategy/view";
import type { ActiveCard } from "./active-card";
import { discoveryFor, homeOf } from "./base-card";
import type { DevicesCard } from "./devices-card";
import type { EntityCard } from "./entity-card";
import { CHIPS, greetingKey, HOME_CHIPS, type HeaderCard } from "./header-card";
import type { HeadingCard } from "./heading-card";
import { markGenerated, unmarkGenerated } from "../core/saved-dashboard";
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
  forgetLastReports();
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  forgetDashboards();
});

/** Has a language say these texts for the tests of a block; none may have asked for it before. */
function speakAs(language: string, texts: Partial<Locale>): void {
  const own = dictionaries[language];
  beforeAll(() => {
    dictionaries[language] = { ...en, ...texts };
  });
  afterAll(() => {
    if (own) dictionaries[language] = own;
    else delete dictionaries[language];
  });
}

/** A header without the hints, whose other chips say what is wrong. */
const withoutHints = (config: object & { hide_chips?: string[] }): object => ({
  type: "",
  ...config,
  hide_chips: ["hints", ...(config.hide_chips ?? [])],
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
    mount<HeaderCard>("fh-header-card", { hass, config: withoutHints(extra) });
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
    const finnish = await header(home("fi"));
    expect(textOf(find(finnish, "h1"))).toBe("Good morning");
    expect(textOf(find(finnish, ".label"))).toBe("Monday, January 5");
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

  describe("the disc behind the icon of a chip", () => {
    /** The colour of each disc, or the classes of the chip where it has none of its own. */
    const discs = async (
      style: string,
      { hass = home(), room }: { hass?: HomeAssistant; room?: string } = {},
    ): Promise<string[]> => {
      const element = await header(hass, { room, dashboard: { type: "custom:full-house", style } });
      return findAll(element, ".chip").map(
        (chip) =>
          chip.querySelector<HTMLElement>("ha-icon")!.style.backgroundColor ||
          [...chip.classList].join(" "),
      );
    };

    it.each(["lamplight", "rooms", "sky"])(
      "tells by its colour what it is in %s",
      async (style) => {
        const dark = { ...home(), themes: { darkMode: true } } as HomeAssistant;
        expect(await discs(style)).toEqual(["#4f6791", "#ffc05c", "#567a38"]);
        expect(await discs(style, { room: "living" })).toEqual(["#4f6791", "#237b87", "#6f5a94"]);
        expect(await discs(style, { hass: dark })).toEqual(["#8fa5c9", "#ffc05c", "#a5c288"]);
      },
    );

    it("is neutral for a zero and has the colour of a warning for a low battery", async () => {
      const off = withState(home(), "light.lamp", "off");
      const hass = withState(withState(off, "binary_sensor.door", "on"), "sensor.battery", "12");
      expect(await discs("sky", { hass })).toEqual([
        "#4f6791",
        "chip surface with-disc",
        "#3f7568",
        "chip surface warning with-disc",
      ]);
    });

    it.each(["focus", "theme"])("is missing in %s, which has one colour", async (style) => {
      expect(await discs(style)).toEqual(Array(3).fill("chip surface"));
    });
  });

  it("makes the icon of a warning legible on own colours where it has no disc", async () => {
    const hass = withState(home(), "sensor.battery", "12");
    const battery = async (style: string, backgrounds: object): Promise<HTMLElement> => {
      const dashboard = { type: "custom:full-house", style, backgrounds };
      return find(await header(hass, { dashboard }), ".chip.warning");
    };
    for (const own of [{ colors: ["#999999"] }, { evening: { image: "/local/a.jpg" } }]) {
      const plain = await battery("focus", { focus: own });
      expect(plain.classList).toContain("in-front-of-own");
      expect(plain.style.getPropertyValue("--fh-warning-text")).toMatch(/^#/);
      const withDisc = await battery("sky", { sky: own });
      expect(withDisc.classList).not.toContain("in-front-of-own");
      expect(withDisc.style.length).toBe(0);
    }
    // One with a mistake is not painted.
    for (const backgrounds of [
      { rooms: { colors: ["#999999"] } },
      { focus: { image: "media-source://camera/camera.door" } },
    ]) {
      const builtIn = await battery("focus", backgrounds);
      expect(builtIn.classList).not.toContain("in-front-of-own");
      expect(builtIn.style.length).toBe(0);
    }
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

      it("is not good news while it cannot be reached, but no warning either", async () => {
        for (const state of ["unavailable", "unknown"])
          expect(await chipsOf([lamp, ...box(state)]), state).toEqual(["0 lights on"]);
        const topics: TopicsConfig = { leave_out: ["binary_sensor.box"] };
        expect(await chipsOf([lamp, ...box("unavailable")], topics)).toContain("All good");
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

    describe("something open outside of the rooms", () => {
      const box = (state: string, area?: string): FixtureEntity[] => [
        { ...detector("window", "box", area), state },
        single("switch", "box", area),
      ];
      const PLACES: [string, string | undefined, object][] = [
        ["without an area", undefined, {}],
        ["in a hidden room", "living", { rooms: { living: { hide: true } } }],
      ];

      it.each(PLACES)("counts while nobody knows what it is: %s", async (_, area, settings) => {
        const make = (state: string): HomeAssistant =>
          fixtureHass({ living: "Living room" }, [contact("cellar", "off"), ...box(state, area)]);
        const element = await header(make("off"), { dashboard: { type: "x", ...settings } });
        expect(chips(element)).toEqual(["All good"]);
        element.hass = withState(element.hass!, "binary_sensor.box", "on");
        await element.updateComplete;
        expect(chips(element)).toEqual(["1 open"]);
        element.hass = withState(element.hass, "binary_sensor.box", "unavailable");
        await element.updateComplete;
        expect(chips(element)).toEqual([]);
      });

      it.each(PLACES)(
        "is not good news while Security is hidden: %s",
        async (_, area, settings) => {
          const dashboard = { type: "x", topics: { hide: ["security"] }, ...settings };
          const all = [...box("off", area), contact("cellar", "off", area)];
          const element = await header(fixtureHass({ living: "Living room" }, all), { dashboard });
          expect(chips(element)).toEqual(["All good"]);
          for (const id of ["binary_sensor.box", "binary_sensor.cellar"])
            for (const state of ["on", "unavailable"]) {
              const closed = element.hass!;
              element.hass = withState(closed, id, state);
              await element.updateComplete;
              expect(chips(element), `${id} ${state}`).toEqual([]);
              element.hass = closed;
              await element.updateComplete;
              expect(chips(element)).toEqual(["All good"]);
            }
        },
      );

      it("says nothing of what was left out or hidden", async () => {
        const hass = fixtureHass({}, [...box("on"), contact("cellar", "off")]);
        for (const settings of [
          { topics: { leave_out: ["binary_sensor.box"] } },
          { hide: ["binary_sensor.box"] },
        ])
          expect(chips(await header(hass, { dashboard: { type: "x", ...settings } }))).toEqual([
            "All good",
          ]);
      });
    });

    describe("a home in which something can be opened or closed from here", () => {
      const lock = (state: string, name = "front"): FixtureEntity =>
        single("lock", name, undefined, { state });
      const thirsty: FixtureEntity = { id: "plant.fern", state: "problem" };
      const slot = (element: HeaderCard): HTMLButtonElement =>
        find<HTMLButtonElement>(element, "button.chip");
      const widths = (element: HeaderCard): string[] =>
        find(element, ".steady").dataset.widest!.split("\n");

      it("keeps the chip with nothing open, which opens nothing then", async () => {
        const closed = await header(fixtureHass({}, [lock("locked"), thirsty]));
        expect(chips(closed)).toEqual(["0 open"]);
        expect(slot(closed).disabled).toBe(true);
        const open = await header(fixtureHass({}, [lock("unlocked"), thirsty]));
        expect(chips(open)).toEqual(["1 open"]);
        expect(slot(open).disabled).toBe(false);
        expect(widths(open)).toEqual(widths(closed));
      });

      describe("in a language in which the form for one is the longest", () => {
        const LANGUAGE = "eo";
        speakAs(LANGUAGE, {
          lights_on: { one: "{count} single light on", other: "{count} on" },
          count_open: { one: "{count} single door open", other: "{count} open" },
        });

        it.each([0, 1, 2])(
          "keeps the width of the chips for lights and doors at %i",
          async (on) => {
            const doors = [0, 1].map((index) =>
              lock(index < on ? "unlocked" : "locked", `door_${index}`),
            );
            const lights = [0, 1].map((index) =>
              single("light", `lamp_${index}`, "living", { state: index < on ? "on" : "off" }),
            );
            const element = await header(
              fixtureHass({ living: "Living room" }, [...doors, ...lights, thirsty], LANGUAGE),
            );
            const steady = findAll<HTMLElement>(element, ".steady");
            expect(steady.map((chip) => chip.dataset.widest)).toEqual([
              "8 on\n8 single light on",
              "8 open\n8 single door open",
            ]);
            expect(steady.map((chip) => chip.textContent)).toEqual(
              on === 1 ? ["1 single light on", "1 single door open"] : [`${on} on`, `${on} open`],
            );
          },
        );
      });

      it("says in the same place that all is good, and is as wide", async () => {
        const closed = await header(fixtureHass({}, [lock("locked")]));
        const open = await header(fixtureHass({}, [lock("unlocked")]));
        expect([chips(closed), chips(open)]).toEqual([["All good"], ["1 open"]]);
        expect(widths(closed)).toEqual(["8 open", "All good"]);
        expect(widths(open)).toEqual(widths(closed));
      });

      it("has room for as many as can be open", async () => {
        const doors = Array.from({ length: 10 }, (_, index) => lock("locked", `door_${index}`));
        expect(widths(await header(fixtureHass({}, doors)))[0]).toBe("88 open");
      });

      it("keeps the count where the chip for good news is hidden", async () => {
        const options = { hide_chips: ["all_good"] };
        const element = await header(fixtureHass({}, [lock("locked")]), options);
        expect(chips(element)).toEqual(["0 open"]);
      });

      it("does not sound as if all was closed while one cannot be reached", async () => {
        const doors = (state: string): FixtureEntity[] => [
          lock(state),
          contact("cellar", "unavailable"),
        ];
        const closed = await header(fixtureHass({}, doors("locked")));
        expect(chips(closed)).toEqual(["1 not reachable"]);
        slot(closed).click();
        expect(document.querySelector<FullHousePopup>("fh-popup")!.stack).toMatchObject([
          { title: "Not reachable", entities: ["binary_sensor.cellar"] },
        ]);
        const open = await header(fixtureHass({}, doors("unlocked")));
        expect(chips(open)).toEqual(["1 open"]);
        expect(widths(open)).toEqual(widths(closed));
      });

      it("counts a motorised window, also when only its contact says that it is open", async () => {
        const skylight = (cover: string, pane: string): FixtureEntity[] => [
          single("cover", "roof", undefined, {
            state: cover,
            attributes: { device_class: "window" },
          }),
          { ...detector("window", "roof"), state: pane },
        ];
        expect(await chipsOf(skylight("open", "on"))).toEqual(["1 open"]);
        expect(await chipsOf(skylight("closed", "on"))).toEqual(["1 open"]);
        expect(await chipsOf(skylight("closed", "off"))).toEqual(["All good"]);
      });

      it("has no chip for a blind or for contacts alone", async () => {
        const blind = single("cover", "blind", undefined, {
          state: "open",
          attributes: { device_class: "blind" },
        });
        expect(await chipsOf([blind, thirsty, contact("cellar", "off")])).toEqual([]);
      });
    });

    describe("chips that come and go, in a language with three forms", () => {
      const LANGUAGE = "pl";
      speakAs(LANGUAGE, {
        count_problems: {
          one: "{count} problem",
          few: "{count} problemy",
          many: "{count} problemów",
          other: "{count} problemu",
        },
        count_need_you: { one: "{count} a", few: "{count} b", many: "{count} c", other: "" },
      });
      const steady = async (entities: FixtureEntity[]): Promise<string[][]> =>
        findAll<HTMLElement>(
          await header(fixtureHass({ living: "Living room" }, entities, LANGUAGE)),
          ".steady",
        ).map((chip) => [textOf(chip), chip.dataset.widest!]);
      const alarms = (count: number): FixtureEntity[] =>
        Array.from({ length: count }, (_, index) => ({
          ...detector("smoke", `smoke_${index}`),
          state: "on",
        }));

      it.each([
        [1, "1 problem"],
        [2, "2 problemy"],
        [5, "5 problemów"],
      ])("keeps the width of the chip for %i problems", async (count, text) => {
        const widest = "8 problemów\n8 problem\n8 problemy";
        expect(await steady(alarms(count))).toContainEqual([text, widest]);
      });

      it("gives it another digit only when there is one", async () => {
        const [[, widest] = []] = await steady(alarms(10));
        expect(widest).toBe("88 problemów\n88 problem\n88 problemy");
      });

      it("keeps the width of the chip for devices", async () => {
        const plant = single("plant", "fern", "living", { state: "problem" });
        const lamp = single("light", "lamp", "living", { state: "off" });
        expect(await steady([plant, lamp])).toContainEqual(["1 a", "8 c\n8 a\n8 b"]);
      });
    });

    it("counts problems in the plural, also in the title of their list", async () => {
      const smoke = ["a", "b"].map((name) => ({ ...detector("smoke", name), state: "on" }));
      for (const [language, count, text, title] of [
        ["en", 1, "1 problem", "Problem"],
        ["en", 2, "2 problems", "Problems"],
        ["de", 1, "1 Problem", "Problem"],
        ["de", 2, "2 Probleme", "Probleme"],
      ] as const) {
        const element = await header(fixtureHass({}, smoke.slice(0, count), language));
        const chip = findAll(element, "button.chip").find((each) => textOf(each) === text)!;
        chip.click();
        expect(await popupTitle()).toBe(title);
        document.querySelector("fh-popup")!.remove();
      }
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
      // A door in no room, the lock and the garage are open: no chip names them, but all is not good.
      expect(await chipsOf(quiet, topics)).toEqual(["0 lights on"]);
      const dry: FixtureEntity = { id: "plant.fern", state: "problem" };
      expect(await chipsOf([lamp, contact("cellar", "off"), dry], topics)).toEqual([
        "0 lights on",
        "All good",
      ]);
      const smoke = { ...detector("smoke", "smoke"), state: "on" };
      expect(await chipsOf([smoke], topics)).toEqual(["1 problem"]);
      const leftOut = { ...topics, leave_out: ["binary_sensor.smoke"] };
      expect(await chipsOf([smoke], leftOut)).not.toContain("1 problem");
      const silent = { ...smoke, state: "unavailable" };
      expect(await chipsOf([silent], topics)).toEqual(["1 problem"]);
      forgetLastReports();
      expect(await chipsOf([silent], topics)).toEqual([]);
      const gone = { ...detector("window", "gone", "living"), state: "unavailable" };
      expect(await chipsOf([lamp, gone], topics)).toEqual(["0 lights on"]);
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
      const element = await header(home(), titleOnly("Security"));
      expect(textOf(find(element, "h1"))).toBe("Security");
      expect(chips(element)).toEqual([]);
      expect(findAll(element, ".date, .chips")).toHaveLength(0);
      const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
      element.hass = withState(element.hass!, "light.lamp", "off");
      await element.updateComplete;
      expect(render).not.toHaveBeenCalled();
    });

    it("hides the chip of a single device without saying that all is good", async () => {
      const [robot] = vacuum("robot", "living");
      const hass = fixtureHass({ living: "Living room" }, [
        lamp,
        { ...robot!, state: "unavailable" },
      ]);
      expect(chips(await header(hass))).toEqual(["0 lights on", "1 not reachable"]);
      expect(chips(await header(hass, { hide_chips: ["device"] }))).toEqual(["0 lights on"]);
      const others = HOME_CHIPS.filter((name) => name !== "device");
      expect(chips(await header(hass, { hide_chips: others }))).toEqual(["1 not reachable"]);
    });
  });

  it("shows name and climate of a room", async () => {
    const element = await header(home(), { room: "living" });
    expect(textOf(find(element, "h1"))).toBe("Living room");
    expect(chips(element)).toEqual(["21.4°", "43 %", "Occupied"]);
  });
});

describe("the round button for light and dark", () => {
  const themed = (darkMode?: boolean, language = "en"): HomeAssistant => ({
    ...home(language),
    themes: { darkMode, theme: "default", themes: {} },
  });
  const header = (hass: HomeAssistant, extra: object = {}): Promise<HeaderCard> =>
    mount<HeaderCard>("fh-header-card", { hass, config: withoutHints(extra) });
  const TO_DARK = "Switch to dark mode";
  const buttons = (element: Element): (string | null)[] =>
    findAll(element, ".top button").map((button) => button.getAttribute("aria-label"));

  it.each([
    ["en", false, TO_DARK],
    ["en", true, "Switch to light mode"],
    ["de", false, "Zu Dunkel wechseln"],
    ["de", true, "Zu Hell wechseln"],
  ])("names what it does and is no chip: %s, dark %s", async (language, dark, label) => {
    const element = await header(themed(dark, language));
    expect(buttons(element)).toEqual([label]);
    const button = find<HTMLButtonElement>(element, "button.mode");
    expect(button.title).toBe(label);
    expect(textOf(button)).toBe("");
    expect(button.querySelector<HTMLElement & { icon: string }>("ha-icon")!.icon).toBe(
      "mdi:theme-light-dark",
    );
    expect(findAll(element, ".chip")).toHaveLength(3);
  });

  it("asks Home Assistant for the other mode with every tap", async () => {
    const element = await header({ ...themed(false), selectedTheme: { theme: "default" } });
    const asked: unknown[] = [];
    element.addEventListener("settheme", (event) => asked.push((event as CustomEvent).detail));
    find(element, "button.mode").click();
    element.hass = { ...themed(true), selectedTheme: { theme: "default", dark: true } };
    await element.updateComplete;
    find(element, "button.mode").click();
    expect(asked).toEqual([
      { theme: "default", dark: true },
      { theme: "default", dark: false },
    ]);
    expect(document.querySelector("fh-popup")).toBeNull();
  });

  it("is on every page, also without a chip, and open to everybody", async () => {
    const hass = { ...themed(false), user: { name: "Alex", is_admin: false } };
    for (const extra of [{}, { room: "living" }, titleOnly("Security")])
      expect(buttons(await header(hass, extra)), JSON.stringify(extra)).toEqual([TO_DARK]);
  });

  it("is missing when hidden and when Home Assistant cannot switch, without a gap", async () => {
    for (const element of [
      await header(themed(false), { hide_chips: ["dark_mode"] }),
      await header(themed(false), { hide_chips: ["dark_mode"], room: "living" }),
      await header(themed()),
    ]) {
      expect(find(element, ".top").children).toHaveLength(1);
      expect(findAll(element, ".chip")).toHaveLength(3);
    }
  });
});

describe("options of fh-header-card", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 0, 5, 9));
  });

  const header = (extra: object = {}, hass = troubled()): Promise<HeaderCard> =>
    mount<HeaderCard>("fh-header-card", { hass, config: withoutHints(extra) });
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

  const HOME_CHIP_TEXTS = {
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
    expect(chips(await header(hidden))).toEqual(without(HOME_CHIP_TEXTS, name));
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
      expect(findAll(element, ".date")).toHaveLength(room ? 0 : 1);
      expect(chips(element)).toEqual(Object.values(room ? ROOM_CHIPS : HOME_CHIP_TEXTS));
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
    [{ hide_chips: ["clock"] }, /hide_chips must be a list of: weather, hints, problems/],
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
      lightPairs: {},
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
      openings: ["binary_sensor.a"],
      // It has a place of its own on the tile.
      presence: ["binary_sensor.b"],
    };
    expect(tileEntities(states(), room(lists), 5)).toEqual([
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
    expect(roomText(hass, room(lists), discoveryFor(hass, { type: "" }))).toBe(expected);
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

  describe("on a card with options", () => {
    const hass = fixtureHass({ bath: "Bathroom", living: "Living room", cellar: "Cellar" }, [
      { id: "light.bath", area: "bath" },
      { id: "light.living", area: "living" },
      { id: "fan.living", state: "on", area: "living" },
      ...washer(RUNNING),
      // An area without anything that makes it a room.
      ...washer(RUNNING, "dryer", "cellar"),
    ]);
    const DRYER = "sensor.dryer_state";
    const shown = async (extra: object): Promise<string[]> =>
      listed(await mount<ActiveCard>("fh-active-card", { hass, config: { type: "", ...extra } }));

    it("lists only the machines of the chosen areas, also in one that is no room", async () => {
      const [first, second] = [`fh-appliance-card ${WASHER}`, `fh-appliance-card ${DRYER}`];
      expect(await shown({})).toEqual([first, second, "fh-entity-card fan.living"]);
      expect(await shown({ areas: ["bath"] })).toEqual([first]);
      expect(await shown({ areas: ["cellar", "living"] })).toEqual([
        second,
        "fh-entity-card fan.living",
      ]);
    });

    it("never lists a machine of which an entity is excluded", async () => {
      const exclude = [{ entity: WASHER }, "sensor.dryer_time_remaining"];
      expect(await shown({ exclude })).toEqual(["fh-entity-card fan.living"]);
    });

    it("treats null like an option that is not there", async () => {
      expect(await shown({ areas: null, exclude: null })).toHaveLength(3);
    });

    it("says that nothing is active when only machines run and all are excluded", async () => {
      const element = await mount<ActiveCard>("fh-active-card", {
        hass,
        config: { type: "", areas: ["bath"], exclude: [WASHER] },
      });
      expect(textOf(find(element, ".empty"))).toBe("Nothing is active right now");
    });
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
    [{ robots: false }, /Full House: entities is required/],
    [{ robots: "yes" }, /robots must be true or false/],
    [{ machines: true }, /Full House: entities is required/],
    [{ robots: true, machines: "yes" }, /machines must be true or false/],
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
  it.each(["entity_id", "group_entities"])(
    "notices a light group that reports %s later",
    (name) => {
      const config = { type: "custom:full-house" };
      const hass = home();
      expect(homeOf(hass, config).rooms[0]!.lightMembers).toEqual({});
      const later = withState(hass, "light.lamp", "on", { [name]: ["light.spot"] });
      expect(homeOf(later, config).rooms[0]!.lightMembers).toEqual({
        "light.lamp": ["light.spot"],
      });
    },
  );

  it("notices each time that a group of switches is edited, and nothing else about it", () => {
    const config = { type: "custom:full-house" };
    const hass = fixtureHass({ living: "Living room" }, [
      { id: "switch.group", area: "living" },
      { id: "switch.lamp", area: "living" },
    ]);
    const first = homeOf(hass, config);
    const edited = withState(hass, "switch.group", "on", { entity_id: ["switch.lamp"] });
    const second = homeOf(edited, config);
    expect(second).not.toBe(first);
    const renamed = withState(edited, "switch.group", "off", { friendly_name: "All" });
    expect(homeOf(renamed, config)).toBe(second);
    const switched = withState(renamed, "switch.lamp", "off");
    expect(homeOf(switched, config)).toBe(second);
    expect(homeOf(withState(switched, "switch.group", "off", { entity_id: [] }), config)).not.toBe(
      second,
    );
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

  describe("a header that reports what no tile says", () => {
    const TILE = { type: "custom:fh-topic-card", topic: "security" };
    const window = (name: string, state = "unavailable"): FixtureEntity => ({
      ...detector("window", name, "living"),
      state,
    });
    const plant = (state: string): FixtureEntity => ({ id: "plant.fern", state });
    const chips = (element: Element): string[] =>
      findAll(element, ".chip:not(.reserved)").map(textOf);
    /** The chips before and after the saved dashboard is known. */
    const chipsOn = async (
      saved: unknown,
      entities: FixtureEntity[],
      extra: object = {},
    ): Promise<[HeaderCard, string[], string[]]> => {
      forgetDashboards();
      const { hass, answer } = waiting(saved);
      const element = await mount<HeaderCard>("fh-header-card", {
        hass: { ...fixtureHass({ living: "Living room" }, entities), callWS: hass.callWS },
        config: withoutHints(extra),
      });
      const before = chips(element);
      await answer();
      await element.updateComplete;
      return [element, before, chips(element)];
    };
    const listed = (element: Element): unknown => {
      findAll(element, "button.chip").at(-1)!.click();
      return document.querySelector<FullHousePopup>("fh-popup")!.stack.at(-1);
    };

    it("names all devices on a dashboard of another kind", async () => {
      const [element, before, after] = await chipsOn(FOREIGN, [window("a"), window("b")]);
      expect([before, after]).toEqual([[], ["2 not reachable"]]);
      expect(listed(element)).toMatchObject({
        title: "Not reachable",
        entities: ["binary_sensor.a", "binary_sensor.b"],
      });
    });

    it("leaves two devices to the tile on the generated dashboard", async () => {
      const generated = { dashboard: SKY.strategy };
      markGenerated(SKY.strategy as FullHouseConfig);
      onTestFinished(() => unmarkGenerated(SKY.strategy as FullHouseConfig));
      for (const extra of [{}, generated])
        expect((await chipsOn(SKY, [window("a"), window("b")], extra)).slice(1)).toEqual([[], []]);
      const [, before, after] = await chipsOn(SKY, [window("a")], generated);
      expect([before, after]).toEqual([["1 not reachable"], ["1 not reachable"]]);
    });

    it("shows nothing that the settings of the dashboard take back", async () => {
      const topics = { leave_out: ["binary_sensor.a"] };
      const strategy = { type: "custom:full-house", topics };
      expect((await chipsOn({ strategy }, [window("a")])).slice(1)).toEqual([[], ["All good"]]);
    });

    it("speaks for a tile that was removed after Home Assistant took over", async () => {
      const extra = { dashboard: { type: "custom:full-house" } };
      const two = [window("a"), window("b")];
      const [, , without] = await chipsOn({ views: [{ cards: [] }] }, two, extra);
      expect(without).toEqual(["2 not reachable"]);
      const [, , kept] = await chipsOn({ views: [{ cards: [TILE] }] }, two, extra);
      expect(kept).toEqual([]);
    });

    it("waits after Home Assistant took over, where a tile may say it already", async () => {
      const extra = { dashboard: { type: "custom:full-house" } };
      const saved = { full_house: {}, views: [{ cards: [TILE] }] };
      expect((await chipsOn(saved, [window("a")], extra)).slice(1)).toEqual([[], []]);
    });

    it("speaks only for the topic that has no tile", async () => {
      const plants = [plant("problem"), { id: "plant.palm", state: "problem" }];
      const all = [window("a"), window("b"), ...plants];
      const [element, , after] = await chipsOn({ views: [{ cards: [TILE] }] }, all);
      expect(after).toEqual(["2 need you"]);
      expect(listed(element)).toMatchObject({ entities: ["plant.fern", "plant.palm"] });
    });

    it("does not repeat what is open, and lists devices of every kind together", async () => {
      const all = [window("a", "on"), window("b"), window("c"), plant("problem")];
      const [element, , after] = await chipsOn(FOREIGN, all);
      expect(after).toEqual(["1 open", "1 needs you"]);
      expect(listed(element)).toMatchObject({
        title: "Devices",
        entities: ["plant.fern", "binary_sensor.b", "binary_sensor.c"],
      });
    });

    describe("beside the chip that stays for what can be opened from here", () => {
      const lock = (state: string): FixtureEntity => single("lock", "front", undefined, { state });
      const widths = (element: Element): string[] =>
        find(element, ".steady").dataset.widest!.split("\n");
      const ROOM = ["8 open", "8 not reachable"];

      it("does not hide a silent window behind a plant that needs water", async () => {
        const all = [lock("locked"), window("a"), plant("problem")];
        const [element, , after] = await chipsOn(FOREIGN, all);
        expect(after).toEqual(["1 not reachable", "1 needs you"]);
        findAll(element, "button.chip")[0]!.click();
        expect(document.querySelector<FullHousePopup>("fh-popup")!.stack.at(-1)).toMatchObject({
          title: "Not reachable",
          entities: ["binary_sensor.a"],
        });
      });

      it.each(["problem", "unavailable"])(
        "says it beside the tile Security while only Household has none, plant %s",
        async (state) => {
          const plants = [plant(state), { id: "plant.palm", state: "ok" }];
          const all = [lock("locked"), window("a"), ...plants];
          const [, , after] = await chipsOn({ views: [{ cards: [TILE] }] }, all);
          const rest = state === "problem" ? "1 needs you" : "1 not reachable";
          expect(after).toEqual(["1 not reachable", rest]);
        },
      );

      it("does not repeat it where the chip for devices says it of every opening", async () => {
        const [, , alone] = await chipsOn(FOREIGN, [lock("locked"), window("a")]);
        expect(alone).toEqual(["0 open", "1 not reachable"]);
        const all = [lock("locked"), window("a"), window("b"), plant("unavailable")];
        const [element, , after] = await chipsOn(FOREIGN, all);
        expect(after).toEqual(["0 open", "3 not reachable"]);
        expect(widths(element)).toEqual(ROOM);
      });

      it("says it while the chip for devices leaves one of them out", async () => {
        // Nobody knows yet whether this one belongs to the building.
        const box = [window("box"), single("switch", "box", "living")];
        const [, , after] = await chipsOn(FOREIGN, [lock("locked"), window("a"), ...box]);
        expect(after).toEqual(["2 not reachable", "1 not reachable"]);
      });

      it("says it while the chip for devices is hidden", async () => {
        const all = [lock("locked"), window("a")];
        const [, , after] = await chipsOn(FOREIGN, all, { hide_chips: ["device"] });
        expect(after).toEqual(["1 not reachable"]);
      });

      it("stays as wide while a door is unlocked, whatever the other chip says", async () => {
        // The contact of the door itself is silent, so the other chip goes while the door is open.
        const pane = { ...detector("door", "front"), state: "unavailable" };
        for (const others of [[], [plant("problem")], [window("a")]]) {
          const [element, , closed] = await chipsOn(FOREIGN, [lock("locked"), pane, ...others]);
          expect(closed).toHaveLength(2);
          expect(widths(element)).toEqual(ROOM);
          element.hass = withState(element.hass!, "lock.front", "unlocked");
          await element.updateComplete;
          expect(chips(element)[0]).toBe("1 open");
          expect(widths(element)).toEqual(ROOM);
        }
      });
    });

    it("names an alarm system that is about to go off", async () => {
      const alarm = single("alarm_control_panel", "alarm", undefined, { state: "pending" });
      const [element, , after] = await chipsOn(FOREIGN, [alarm]);
      expect(after).toEqual(["pending"]);
      expect(listed(element)).toMatchObject({ entities: ["alarm_control_panel.alarm"] });
    });
  });

  it("does not let the cards of machines change the style of the page early", async () => {
    const { hass, answer } = waiting(SKY);
    const element = await mount<ActiveCard>("fh-active-card", {
      hass: { ...bathroom(...washer(RUNNING)), callWS: hass.callWS },
      config: { type: "" },
    });
    const inner = find<EntityCard>(element, "fh-appliance-card");
    await inner.updateComplete;
    expect(document.documentElement.dataset.fhStyle).toBe("sky");
    await answer();
    await inner.updateComplete;
    expect(inner.look).toBe("sky");
  });

  it("takes the topics of the dashboard, too", async () => {
    const strategy = { type: "custom:full-house", topics: { leave_out: [WASHER] } };
    const { hass, answer } = waiting({ strategy });
    const element = await mount<ActiveCard>("fh-active-card", {
      hass: { ...bathroom(...washer(RUNNING)), callWS: hass.callWS },
      config: { type: "" },
    });
    expect(findAll(element, "fh-appliance-card")).toHaveLength(1);
    await answer();
    await element.updateComplete;
    expect(findAll(element, "fh-appliance-card")).toHaveLength(0);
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
    Object.assign(element, { hass, config: withoutHints(extra) });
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

describe("the topics after Home Assistant has taken control", () => {
  const copy: FullHouseConfig = { type: "custom:full-house" };
  /** Cards keep the settings they were made with; what was saved since is in the block. */
  const show = async (
    tag: string,
    config: object,
    topics: TopicsConfig,
    entities: FixtureEntity[],
  ): Promise<LitElement> => {
    const callWS = (async () => ({
      full_house: { topics },
      views: [],
    })) as HomeAssistant["callWS"];
    const element = await mount<LitElement>(tag, {
      hass: { ...fixtureHass({ bath: "Bathroom" }, entities), callWS },
      config: { type: "", dashboard: copy, ...config },
    });
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    return element;
  };
  const machine = washer(RUNNING, "washer", "bath");
  const doors = ["front", "back"].map((name) => detector("door", name, "bath"));

  it("are read from the block by tile, page and machine", async () => {
    const shown = (element: Element): number =>
      findAll(element, "fh-appliance-card, .figure").length;
    const cards: [string, object, string, FixtureEntity[]][] = [
      ["fh-topic-card", { topic: "household" }, WASHER, machine],
      ["fh-appliance-card", { entity: WASHER }, WASHER, machine],
      ["fh-active-card", {}, WASHER, [...machine, detector("motion", "hall", "bath")]],
    ];
    for (const [tag, config, id, entities] of cards) {
      expect(shown(await show(tag, config, {}, entities)), tag).toBe(1);
      forgetDashboards();
      expect(shown(await show(tag, config, { leave_out: [id] }, entities)), tag).toBe(0);
      forgetDashboards();
    }
    const page = await show("fh-security-card", {}, { leave_out: ["binary_sensor.front"] }, doors);
    expect(findAll(page, "button.line")).toHaveLength(1);
  });

  it("decide which robots are in the list of the page, but never filter a list of one's own", async () => {
    const robots = [...vacuum("robot", "bath"), ...vacuum("mopper", "bath")];
    const listed = async (config: object, topics: TopicsConfig): Promise<number> => {
      forgetDashboards();
      return findAll(await show("fh-devices-card", config, topics, robots), "fh-entity-card")
        .length;
    };
    const own = { entities: ["vacuum.robot"] };
    expect(await listed({ robots: true }, {})).toBe(2);
    expect(await listed({ robots: true }, { leave_out: ["vacuum.robot"] })).toBe(1);
    expect(await listed({ robots: true }, { hide: ["household"] })).toBe(0);
    expect(await listed(own, { leave_out: ["vacuum.robot"] })).toBe(1);
    // Whoever chooses devices for the generated card has a list of their own.
    expect(await listed({ robots: true, ...own }, { leave_out: ["vacuum.robot"] })).toBe(1);
  });

  it("decide which machines stand before the robots in the same list", async () => {
    const robots = vacuum("robot", "bath");
    const listed = async (config: object, topics: TopicsConfig = {}): Promise<string[]> => {
      forgetDashboards();
      const list = await show("fh-devices-card", config, topics, [...robots, ...machine]);
      const cards = findAll<EntityCard>(list, ".devices > *");
      return cards.map(({ config }) => config!.entity);
    };
    const both = { robots: true, machines: true };
    expect(await listed(both)).toEqual([WASHER, "vacuum.robot"]);
    expect(await listed({ robots: true })).toEqual(["vacuum.robot"]);
    expect(await listed(both, { leave_out: [WASHER] })).toEqual(["vacuum.robot"]);
    expect(await listed(both, { leave_out: ["vacuum.robot"] })).toEqual([WASHER]);
    expect(await listed({ ...both, entities: ["light.a"] })).toEqual(["light.a"]);
  });

  it("tell a machine in the list what it does now", async () => {
    const list = await show("fh-devices-card", { robots: true, machines: true }, {}, machine);
    const figure = (): string =>
      textOf(find(list, "fh-appliance-card").shadowRoot!.querySelector(".figure")!);
    expect(figure()).toBe("42 min");
    (list as DevicesCard).hass = withState((list as DevicesCard).hass!, WASHER, "off");
    await list.updateComplete;
    await find<LitElement>(list, "fh-appliance-card").updateComplete;
    expect(figure()).toBe("Off");
  });

  it("let the list of machines and robots say that nothing is left", async () => {
    const config = { robots: true, machines: true };
    const list = await show("fh-devices-card", config, { leave_out: [WASHER] }, machine);
    expect(textOf(find(list, "p"))).toBe("No machine or robot is left here");
  });

  it("let the list of robots say that nothing is left, unless a machine is", async () => {
    const list = async (entities: FixtureEntity[], topics: TopicsConfig): Promise<Element> => {
      forgetDashboards();
      return show("fh-devices-card", { robots: true }, topics, entities);
    };
    const robot = vacuum("robot", "bath");
    const left = "No machine or robot is left here";
    expect(textOf(find(await list(robot, { leave_out: ["vacuum.robot"] }), "p"))).toBe(left);
    expect(textOf(find(await list(machine, { leave_out: [WASHER] }), "p"))).toBe(left);
    const beside = (await list(machine, {})) as DevicesCard;
    expect(findAll(beside, "p, .notice, .devices")).toEqual([]);
    // Whoever edits the page has to see that there is a card.
    beside.preview = true;
    await beside.updateComplete;
    expect(textOf(find(beside, ".notice"))).toBe("No robots at the moment");
    expect(findAll(await list([...machine, ...robot], {}), "p")).toEqual([]);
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
    ["where the dashboard builds itself", { strategy: { type } }, {}, 1],
    ["not for others there", { strategy: { type } }, { isAdmin: false }, 0],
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
    // A dashboard that builds itself is known at once and without a question.
    expect(findAll(card, "button.settings")).toHaveLength(1);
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
    expect(dialog.source).toBe("block");
    dialog.remove();
  });

  it("opens them as those of a dashboard that builds itself", async () => {
    const [gear] = await gears({ strategy: { type, style: "sky" } });
    gear!.click();
    const dialog = document.querySelector<SettingsDialog>("fh-settings-dialog")!;
    expect(dialog.opened).toEqual({ type, style: "sky" });
    expect(dialog.source).toBe("strategy");
    dialog.remove();
  });

  it("keeps its place while the answer is awaited, so that the button beside it stays", async () => {
    const hass: HomeAssistant = {
      ...home(),
      user: { is_admin: true },
      callWS: (async () => ({ views: [] })) as HomeAssistant["callWS"],
    };
    const card = await mount<HeaderCard>("fh-header-card", { hass, config: { type: "" } });
    expect(findAll(card, ".top .reserved")).toHaveLength(1);
    await new Promise((resolve) => setTimeout(resolve));
    await card.updateComplete;
    expect(find(card, ".top").children).toHaveLength(1);
  });
});
