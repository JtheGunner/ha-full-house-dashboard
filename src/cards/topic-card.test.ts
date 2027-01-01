import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../test/fixture";
import { largeHome } from "../../test/homes/large-home";
import { detector, many, single, unregistered } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { hoursAgo, NOW, washer } from "../../test/washer";
import { limit } from "../../test/speed";
import { contrast, parseColor } from "../core/color";
import type { StyleName } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
import type { TopicCard } from "./topic-card";

const AREAS = { bath: "Bathroom", hall: "Hall" };
const smoke = (state: string): FixtureEntity => ({ ...detector("smoke", "smoke", "hall"), state });
const door = (state: string): FixtureEntity => ({ ...detector("door", "door", "hall"), state });
const plants = (state: string, name = "Fern"): FixtureEntity[] => [
  { ...unregistered("plant.a", state), attributes: { friendly_name: name } },
  unregistered("plant.b"),
];
/** Enough for a tile of their own, which then also takes a single door. */
const manyPlants = many(4, (index) => unregistered(`plant.many_${index}`));
const tile = (
  hass: HomeAssistant,
  topic: string,
  dashboard: object = { type: "x" },
): Promise<TopicCard> =>
  mount<TopicCard>("fh-topic-card", { hass, config: { type: "", topic, dashboard } });
const says = (element: Element): string[] =>
  [".name", ".figure", ".label"].map((part) => textOf(find(element, part)));

beforeEach(() => void vi.useFakeTimers({ now: NOW }));
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("fh-topic-card", () => {
  it("needs a topic", () => {
    const element = document.createElement("fh-topic-card") as TopicCard;
    const configure = (topic?: string) => () => element.setConfig({ type: "", topic } as never);
    expect(configure()).toThrow("Full House: topic is required");
    expect(configure("garden")).toThrow("Full House: topic is required");
    document.documentElement.lang = "fr";
    try {
      expect(configure()).toThrow("Full House: topic est obligatoire");
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("shows icon, name, figure and line, and opens its page", async () => {
    const element = await tile(topicHass([door("on"), smoke("off")], AREAS), "security");
    expect(says(element)).toEqual(["Security", "1 open", "Hall"]);
    expect(find<HTMLElement & { icon: string }>(element, "ha-icon").icon).toBe(
      "mdi:shield-home-outline",
    );
    window.history.replaceState(null, "", "/full-house/home");
    find(element, "button").click();
    expect(window.location.pathname).toBe("/full-house/topic-security");
  });

  it("has the name that the user chose, also on a shared tile", async () => {
    const names = { household: "Chores", security: "Safety" };
    const dashboard = { type: "x", topics: { names } };
    const own = await tile(topicHass(plants("ok")), "household", dashboard);
    expect(says(own)[0]).toBe("Chores");
    const shared = topicHass([...plants("ok"), door("off")], AREAS);
    expect(says(await tile(shared, "home", dashboard))[0]).toBe("Chores and Safety");
  });

  it("speaks German", async () => {
    expect(says(await tile(topicHass(plants("ok"), {}, "de"), "household"))).toEqual([
      "Haushalt",
      "Alles erledigt",
      "",
    ]);
  });

  it("becomes quiet and does not vanish when nothing is going on, or all is offline", async () => {
    const hass = topicHass([door("on"), smoke("off")], AREAS);
    const element = await tile(hass, "security");
    const isQuiet = (): boolean => find(element, ".surface").classList.contains("quiet");
    expect(isQuiet()).toBe(false);
    element.hass = withState(hass, "binary_sensor.door", "off");
    await element.updateComplete;
    expect([says(element)[1], isQuiet()]).toEqual(["All closed", true]);
    element.hass = topicHass([door("unavailable"), smoke("unavailable")], AREAS);
    await element.updateComplete;
    expect([says(element)[1], isQuiet()]).toEqual(["2 not reachable", false]);
  });

  describe("with a contact of which nobody knows whether it belongs to the building", () => {
    const withBox = (state: string, ...more: FixtureEntity[]): HomeAssistant =>
      topicHass(
        [
          {
            ...detector("window", "box", "hall"),
            state,
            attributes: { device_class: "window", friendly_name: "Box" },
          },
          single("switch", "box", "hall"),
          ...more,
        ],
        AREAS,
      );

    it("says that all is closed only while that one is closed, too", async () => {
      const element = await tile(withBox("off", door("off"), smoke("off")), "security");
      expect(says(element)).toEqual(["Security", "All closed", "1 watched"]);
      for (const state of ["on", "unavailable", "unknown"]) {
        element.hass = withState(element.hass!, "binary_sensor.box", state);
        await element.updateComplete;
        expect(says(element), state).toEqual(["Security", "2 watched", "Unsure: Box"]);
      }
      element.hass = withState(element.hass!, "binary_sensor.box", "off");
      await element.updateComplete;
      expect(says(element)[1]).toBe("All closed");
    });

    it.each<[string, string | undefined, object]>([
      ["without an area", undefined, {}],
      ["in a hidden room", "hall", { rooms: { hall: { hide: true } } }],
      ["in an area with nothing else", "attic", {}],
    ])("counts it wherever it is: %s", async (_, area, settings) => {
      const box = (state: string): HomeAssistant =>
        topicHass(
          [
            {
              ...detector("window", "box", area),
              state,
              attributes: { device_class: "window", friendly_name: "Box" },
            },
            single("switch", "box", area),
            { ...detector("door", "a"), state: "off" },
            { ...detector("door", "b"), state: "off" },
          ],
          { ...AREAS, attic: "Attic" },
        );
      const element = await tile(box("off"), "security", { type: "x", ...settings });
      expect(says(element)[1]).toBe("All closed");
      for (const state of ["on", "unavailable"]) {
        element.hass = box(state);
        await element.updateComplete;
        expect(says(element), state).toEqual(["Security", "2 watched", "Unsure: Box"]);
      }
    });

    it("says it on the tile Household, too, where that speaks for the windows", async () => {
      const element = await tile(withBox("on", door("off"), ...manyPlants), "household");
      expect(says(element)).toEqual(["Household", "1 watched", "Unsure: Box"]);
      element.hass = withState(element.hass!, "binary_sensor.box", "off");
      await element.updateComplete;
      expect(says(element)[1]).toBe("All done");
    });

    it("says nothing else that sounds as if all was fine", async () => {
      const home = [smoke("off"), ...plants("ok")];
      expect(says(await tile(withBox("on", smoke("off")), "security"))).toEqual([
        "Security",
        "1 watched",
        "Unsure: Box",
      ]);
      expect(says(await tile(withBox("on", ...home), "home"))[1]).not.toBe("All good");
      expect(says(await tile(withBox("on", ...home), "household"))).toEqual([
        "Household",
        "All done",
        "",
      ]);
    });

    it("speaks of what is open first and does not count it", async () => {
      const element = await tile(withBox("on", door("on"), smoke("off")), "security");
      expect(says(element)).toEqual(["Security", "1 open", "Hall"]);
    });

    it("says nothing of one that was left out", async () => {
      const dashboard = { type: "x", topics: { leave_out: ["binary_sensor.box"] } };
      const element = await tile(withBox("on", door("off")), "security", dashboard);
      expect(says(element)[1]).toBe("All closed");
    });
  });

  it("has a legible warning colour in danger only, in every style", async () => {
    const styles: StyleName[] = ["lamplight", "rooms", "sky", "focus"];
    for (const style of styles) {
      const hass = topicHass([door("on"), smoke("on")], AREAS);
      const element = await tile(hass, "security", { type: "x", style });
      const surface = find(element, ".surface");
      expect(surface.classList.contains("warning")).toBe(true);
      const color = parseColor(surface.style.getPropertyValue("--fh-warning-text"))!;
      expect(contrast(color, [255, 255, 255]), style).toBeGreaterThanOrEqual(4.5);
      element.hass = withState(hass, "binary_sensor.smoke", "off");
      await element.updateComplete;
      expect(find(element, ".surface").classList.contains("warning")).toBe(false);
    }
  });

  it("cuts a long name instead of growing", async () => {
    const long = "x".repeat(80);
    const element = await tile(topicHass(plants("problem", long)), "household");
    expect(says(element)[2]).toBe(long);
    for (const part of [".name", ".figure", ".label"]) {
      const { whiteSpace, overflow } = getComputedStyle(find(element, part));
      expect([whiteSpace, overflow], part).toEqual(["nowrap", "hidden"]);
    }
  });

  it("says the most urgent of both where topics share a tile", async () => {
    const contact = { ...detector("door", "door"), state: "off" };
    const machine = washer({ state: "finished", time: "0", changed: hoursAgo(1) });
    const hass = topicHass([...machine, contact], AREAS);
    expect(says(await tile(hass, "home"))).toEqual(["At home", "1 needs you", "Washing machine"]);
  });

  describe("when the layout changes without a new generation of the dashboard", () => {
    // Entities from YAML are in no registry, so that Home Assistant does not generate again.
    const contact = { ...detector("door", "door"), state: "off" };
    const [first, second] = plants("problem");
    const one = topicHass([contact, first!]);
    const two = topicHass([contact, first!, second!]);
    const show = async (element: TopicCard, hass: HomeAssistant): Promise<string[]> => {
      element.hass = hass;
      await element.updateComplete;
      return says(element);
    };

    it("goes on speaking of both topics, follows them, and opens its page", async () => {
      const element = await tile(one, "home");
      const before = ["At home", "1 needs you", "Fern"];
      expect(says(element)).toEqual(before);
      expect(await show(element, two)).toEqual(before);
      expect((await show(element, withState(two, "binary_sensor.door", "on")))[1]).toBe("1 open");
      expect((await show(element, withState(two, "plant.b", "problem")))[1]).toBe("2 need you");
      window.history.replaceState(null, "", "/full-house/home");
      find(element, "button").click();
      expect(window.location.pathname).toBe("/full-house/topic-home");
      expect(await show(element, one)).toEqual(before);
    });

    it("speaks of its own topic only", async () => {
      expect(says(await tile(one, "household"))).toEqual(["Household", "1 needs you", "Fern"]);
      expect(says(await tile(one, "security"))[1]).toBe("All closed");
    });

    it("is empty only when its topic has nothing left", async () => {
      expect(findAll(await tile(topicHass([contact]), "household"), ".surface")).toHaveLength(0);
      const none = topicHass([single("light", "lamp")]);
      expect(findAll(await tile(none, "home"), ".surface")).toHaveLength(0);
    });
  });

  it("stops reminding of a finished machine without a new state, and then its timer", async () => {
    const machine = washer({ state: "finished", time: "0", changed: hoursAgo(11.99) });
    const element = await tile(topicHass([...machine, ...plants("ok")], AREAS), "household");
    expect(says(element)[1]).toBe("1 needs you");
    vi.advanceTimersByTime(60_000);
    await element.updateComplete;
    expect(says(element)[1]).toBe("All done");
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("draws again only when something it shows changes", async () => {
    const hass = topicHass(
      [door("off"), smoke("off"), single("light", "lamp", "hall"), ...plants("ok")],
      AREAS,
    );
    const element = await tile(hass, "security");
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    for (const other of ["light.lamp", "plant.a"]) {
      element.hass = withState(element.hass!, other, "on");
      await element.updateComplete;
    }
    expect(render).not.toHaveBeenCalled();
    element.hass = withState(element.hass!, "binary_sensor.door", "on");
    await element.updateComplete;
    expect(render).toHaveBeenCalledOnce();
  });

  it("follows why a vacuum stopped, also in an entity of its own", async () => {
    const robot = (part: Partial<FixtureEntity>): FixtureEntity =>
      ({ device: "robot", deviceName: "Robot", area: "hall", ...part }) as FixtureEntity;
    const hass = topicHass(
      [
        robot({ id: "vacuum.robot", state: "error" }),
        robot({ id: "sensor.robot_error", key: "error", state: "stuck" }),
        ...plants("ok"),
      ],
      AREAS,
    );
    const element = await tile(hass, "household");
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    element.hass = withState(hass, "sensor.robot_error", "lost");
    await element.updateComplete;
    expect(render).toHaveBeenCalledOnce();
  });

  it("takes less than a millisecond per state with 4000 entities", async () => {
    vi.useRealTimers();
    const hass = largeHome(3700);
    const dashboard = { type: "x" };
    const cards = await Promise.all([
      tile(hass, "household", dashboard),
      tile(hass, "security", dashboard),
      ...[
        "fh-header-card",
        "fh-today-card",
        "fh-today-page-card",
        "fh-household-card",
        "fh-security-card",
        "fh-hints-card",
      ].map((tag) => mount<TopicCard>(tag, { hass, config: { type: "", dashboard } })),
    ]);
    // The copies are made before, because Home Assistant hands them out ready-made.
    const states = many(60, (index) => withState(hass, "sensor.repository_1_value_1", `${index}`));
    const times: number[] = [];
    for (const next of states) {
      const start = performance.now();
      for (const card of cards) card.hass = next;
      await Promise.all(cards.map((card) => card.updateComplete));
      times.push(performance.now() - start);
    }
    // The fastest, because a busy computer only ever adds time.
    expect(Math.min(...times)).toBeLessThan(limit(1));
  });
});
