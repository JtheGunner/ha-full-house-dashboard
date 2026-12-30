import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../test/fixture";
import { detector, many, reading, single, unregistered } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { historyWith, person } from "../../test/presence";
import { topicHass } from "../../test/topics";
import { NOW } from "../../test/washer";
import type { FullHouseConfig } from "../core/config";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import { forgetPresenceChecks } from "../core/topics/presence-store";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import type { HeaderCard } from "./header-card";
import type { HintsCard } from "./hints-card";
import type { TopicCard } from "./topic-card";

const AREAS = { hall: "Hall" };

const battery = (name: string, state = "8"): FixtureEntity =>
  reading("battery", name, "hall", { deviceName: name, state });
const smoke: FixtureEntity = {
  ...detector("smoke", "smoke", "hall"),
  deviceName: "Detector",
  state: "on",
};
const batteries = (count: number): FixtureEntity[] =>
  many(count, (index) => battery(`remote_${index}`));
const plants = (state: string): FixtureEntity[] => [
  { ...unregistered("plant.fern", state), attributes: { friendly_name: "Fern" } },
  unregistered("plant.palm"),
];
const home = (...entities: FixtureEntity[]): HomeAssistant => topicHass(entities, AREAS);

const generated = (settings: object = {}): FullHouseConfig => {
  const dashboard = { type: "custom:full-house", ...settings };
  markGenerated(dashboard);
  return dashboard;
};
const card = (hass: HomeAssistant, extra: object = {}, props: object = {}): Promise<HintsCard> =>
  mount<HintsCard>("fh-hints-card", {
    hass,
    config: { type: "", dashboard: generated(), ...extra },
    ...props,
  });
const names = (element: HintsCard): string[] => findAll(element, ".line .name").map(textOf);

/** The header alone, as on the generated home view. */
const page = (hass: HomeAssistant, config: object = {}): Promise<HeaderCard> =>
  mount<HeaderCard>("fh-header-card", {
    hass,
    config: { type: "", dashboard: generated(), ...config },
  });
/** What the chip with the hints says to a screen reader; undefined where it is missing. */
const hintsIn = (header: HeaderCard): string | null | undefined => {
  const [chip] = findAll(header, "fh-hint-chip");
  return chip && find(chip, "button").getAttribute("aria-label");
};
const chips = (header: HeaderCard): string[] => findAll(header, ".chip:not(.reserved)").map(textOf);
/** Every chip, also one that only keeps its space, by the longest text it has space for. */
const spaces = (header: HeaderCard): string[] =>
  findAll(header, ".chip").map(
    (chip) => chip.querySelector(".steady")?.getAttribute("data-widest") ?? textOf(chip),
  );

beforeEach(() => void vi.useFakeTimers({ now: NOW, toFake: ["Date"] }));
afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  forgetDashboards();
  forgetPresenceChecks();
});

describe("fh-hints-card", () => {
  it("says how many hints there are, and what each is about", async () => {
    const element = await card(home(battery("Remote"), smoke));
    expect(textOf(find(element, "h2"))).toBe("2 hints");
    expect(findAll(element, ".line").map(textOf)).toEqual([
      "Detector Smoke Hall",
      "Remote Battery low 8 %",
    ]);
    expect(findAll(element, ".danger")).toHaveLength(1);
    expect(textOf(find(await card(home(smoke)), "h2"))).toBe("1 hint");
  });

  it("opens the popup of the device", async () => {
    const door = detector("door", "door", "hall");
    const element = await card(home(door, battery("door")));
    find(element, ".line").click();
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    expect(popup.stack.at(-1)).toMatchObject({ entityId: "binary_sensor.door" });
  });

  it("leaves nothing behind without a hint, and tells Home Assistant", async () => {
    const hass = home(battery("Remote"));
    const element = await card(hass);
    const told: unknown[] = [];
    element.addEventListener("card-visibility-changed", (event) =>
      told.push((event as CustomEvent).detail),
    );
    const show = async (level: string): Promise<boolean> => {
      element.hass = withState(hass, "sensor.Remote_battery", level);
      await element.updateComplete;
      return element.hidden === true;
    };
    expect(await show("80")).toBe(true);
    expect(findAll(element, "h2, .surface")).toHaveLength(0);
    expect(await show("5")).toBe(false);
    expect(names(element)).toEqual(["Remote"]);
    expect(told).toEqual([{ value: false }, { value: true }]);
    // Else Home Assistant would take it off the page, where others look for it.
    expect(element.connectedWhileHidden).toBe(true);
  });

  it("stays with a short text while cards are edited and in the card picker", async () => {
    const element = await card(home(), {}, { preview: true });
    expect(element.hidden).toBe(false);
    expect(textOf(find(element, ".empty"))).toBe("No hints at the moment");
  });

  it.each([
    ["on a phone", true, 3],
    ["on a desktop", false, 5],
  ])("shows a few %s and opens the rest in place", async (_, isNarrow, limit) => {
    const matches = (query: string): boolean => isNarrow && query.includes("max-width");
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query) =>
        Object.assign(new EventTarget(), { matches: matches(query) }) as unknown as MediaQueryList,
    );
    const element = await card(home(...batteries(limit)));
    expect([names(element).length, findAll(element, ".more").length]).toEqual([limit, 0]);

    element.hass = home(...batteries(limit + 2));
    await element.updateComplete;
    const more = find(element, ".more");
    const look = (): unknown[] => [
      names(element).length,
      textOf(more),
      more.getAttribute("aria-expanded"),
    ];
    expect(look()).toEqual([limit, "and 2 more", "false"]);
    more.click();
    await element.updateComplete;
    expect(look()).toEqual([limit + 2, "Show less", "true"]);
    more.click();
    await element.updateComplete;
    expect(look()).toEqual([limit, "and 2 more", "false"]);
  });

  it("follows the settings of the dashboard", async () => {
    const hints = { leave_out: ["sensor.b_battery"] };
    const element = await card(home(battery("a"), battery("b")), {
      dashboard: generated({ hints }),
    });
    expect(names(element)).toEqual(["a"]);
  });
});

describe("the chip with the hints in the header", () => {
  it("replaces those for problems and batteries, on every dashboard", async () => {
    const hass = home(battery("Remote"), smoke);
    for (const config of [{}, { dashboard: undefined }]) {
      const header = await page(hass, config);
      expect([hintsIn(header), chips(header)]).toEqual([
        "Danger: Detector · Smoke · Hall. 2 hints",
        [],
      ]);
    }
  });

  it("stays without a hint, and is missing only where there can be none", async () => {
    const hass = home(battery("Remote", "80"));
    const header = await page(hass);
    expect(hintsIn(header)).toBe("No hints at the moment");
    header.hass = withState(hass, "sensor.Remote_battery", "8");
    await header.updateComplete;
    expect(hintsIn(header)).toBe("1 hint");
    expect(hintsIn(await page(home({ ...smoke, state: "off" })))).toBe("No hints at the moment");
    expect(hintsIn(await page(home(detector("window", "window", "hall"))))).toBeUndefined();
    expect(hintsIn(await page(hass, { room: "hall" }))).toBeUndefined();
  });

  it("opens the list of all hints", async () => {
    const header = await page(home(battery("Remote")));
    find(find(header, "fh-hint-chip"), "button").click();
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    expect(popup.stack).toEqual([{ hints: true }]);
  });

  it("can be hidden; then the card or the former chips say it", async () => {
    const hidden = { hide_chips: ["hints"], dashboard: undefined };
    const hass = home(battery("Remote"), smoke);
    const header = await page(hass, hidden);
    expect([hintsIn(header), chips(header)]).toEqual([undefined, ["1 problem", "1 battery low"]]);
    const hints = await card(hass, { dashboard: undefined });
    await header.updateComplete;
    expect(chips(header)).toEqual([]);
    hints.remove();
    await header.updateComplete;
    expect(chips(header)).toEqual(["1 problem", "1 battery low"]);
  });

  it("leaves out what the settings leave out, but then nothing says that all is good", async () => {
    const hints = { leave_out: ["sensor.Remote_battery"] };
    const header = await page(home(battery("Remote")), { dashboard: generated({ hints }) });
    expect([hintsIn(header), chips(header)]).toEqual(["No hints at the moment", []]);
  });
});

describe("hints before the settings are known", () => {
  /** A dashboard made by hand whose settings come when the test says so. */
  function slow(...entities: FixtureEntity[]): {
    hass: HomeAssistant;
    answer: () => Promise<void>;
  } {
    let resolve: (saved: object) => void = () => undefined;
    const callWS = (() =>
      new Promise<object>((done) => (resolve = done))) as unknown as HomeAssistant["callWS"];
    const full_house = { hints: { leave_out: ["sensor.Remote_battery"] } };
    return {
      hass: { ...home(...entities), callWS },
      answer: async () => {
        resolve({ full_house, views: [{ cards: [{ type: "custom:fh-header-card" }] }] });
        await new Promise((done) => setTimeout(done));
      },
    };
  }

  it.each([
    ["without a configuration of its own", undefined],
    ["with a copy that may be old", { type: "custom:full-house" }],
  ])("are no other than dangers in a header %s", async (_, dashboard) => {
    const { hass, answer } = slow(battery("Remote"), battery("Lamp"));
    const header = await page(hass, { dashboard });
    expect(hintsIn(header)).toBe("Hints");
    await answer();
    await header.updateComplete;
    expect(hintsIn(header)).toBe("1 hint");
  });

  it("show a danger at once", async () => {
    const { hass } = slow(battery("Remote"), smoke);
    expect(hintsIn(await page(hass, { dashboard: undefined }))).toBe("Detector · Smoke · Hall");
    const element = await card(hass, { dashboard: undefined });
    expect(names(element)).toEqual(["Detector"]);
    expect(textOf(find(element, "h2"))).toBe("Hints");
  });

  it("do not appear on their card, which does not say either that there is none", async () => {
    const { hass, answer } = slow(battery("Remote"), battery("Lamp"));
    const element = await card(hass, { dashboard: undefined });
    expect(element.hidden).toBe(true);
    const edited = await card(hass, { dashboard: undefined }, { preview: true });
    expect(textOf(find(edited, ".empty"))).toBe("Loading …");
    await answer();
    await element.updateComplete;
    expect(names(element)).toEqual(["Lamp"]);
  });

  it("are all there at once on a dashboard that builds itself", async () => {
    const { hass } = slow(battery("Remote"), battery("Lamp"));
    expect(hintsIn(await page(hass))).toBe("2 hints");
    expect(names(await card(hass))).toHaveLength(2);
  });
});

describe("the chips below the hints", () => {
  const lock = single("lock", "front", "hall", { state: "locked" });

  it.each([
    ["nothing that can be operated", [], ["All good"], []],
    ["a lock", [lock], ["All good"], ["0 open"]],
  ])("keep their space with %s when a hint comes", async (_, entities, before, after) => {
    const hass = home(...entities, battery("Remote", "80"));
    const header = await page(hass);
    const space = spaces(header);
    expect(chips(header)).toEqual(before);
    header.hass = withState(hass, "sensor.Remote_battery", "8");
    await header.updateComplete;
    expect(chips(header)).toEqual(after);
    expect(spaces(header)).toEqual(space);
  });

  it("keep the one for people in its place", async () => {
    const all = home(battery("Remote", "80"), person("ada", "home"));
    const hass: HomeAssistant = {
      ...all,
      themes: { darkMode: false } as HomeAssistant["themes"],
      callWS: (async () => historyWith({ "person.ada": 4 })) as HomeAssistant["callWS"],
    };
    const header = await page(hass);
    const settle = async (): Promise<void> => {
      await new Promise((resolve) => setTimeout(resolve));
      await header.updateComplete;
    };
    await settle();
    const space = spaces(header);
    // What a hint takes away comes last, so nothing stands behind it.
    expect(space).toEqual(["Ada at home", "", "All good"]);
    header.hass = withState(header.hass!, "sensor.Remote_battery", "8");
    await settle();
    expect(chips(header)).toContain("Ada at home");
    expect(chips(header)).not.toContain("All good");
    expect(spaces(header)).toEqual(space);
    const without = await page(header.hass, { hide_chips: ["people"] });
    expect(spaces(without)).toEqual(space.filter((text) => text !== "Ada at home"));
  });
});

describe("a dashboard that is edited by hand", () => {
  const server = (...types: string[]): HomeAssistant["callWS"] =>
    (async () => ({
      full_house: {},
      views: [{ cards: types.map((type) => ({ type: `custom:${type}`, topic: "household" })) }],
    })) as HomeAssistant["callWS"];
  const settled = async <T extends HeaderCard | TopicCard>(element: T): Promise<T> => {
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    return element;
  };
  const show = async <T extends HeaderCard | TopicCard>(
    tag: string,
    entities: FixtureEntity[],
    ...cards: string[]
  ): Promise<T> =>
    settled(
      await mount<T>(tag, {
        hass: { ...home(...entities), callWS: server(...cards) },
        config: { type: "", topic: "household" },
      }),
    );

  it("has the chips for problems and batteries while nothing else shows the hints", async () => {
    const chipsBeside = async (...cards: string[]): Promise<string[]> => {
      forgetDashboards();
      const header = await mount<HeaderCard>("fh-header-card", {
        hass: { ...home(battery("Remote"), smoke), callWS: server(...cards) },
        config: { type: "", hide_chips: ["hints"] },
      });
      return chips(await settled(header));
    };
    expect(await chipsBeside("fh-topic-card")).toEqual(["1 problem", "1 battery low"]);
    expect(await chipsBeside("fh-hints-card")).toEqual([]);
    expect(await chipsBeside("fh-header-card")).toEqual([]);
  });

  it("keeps the text of its tile until it shows the hints", async () => {
    const figure = async (...cards: string[]): Promise<string> => {
      forgetDashboards();
      const tile = await show<TopicCard>("fh-topic-card", plants("problem"), ...cards);
      return textOf(find(tile, ".figure"));
    };
    expect(await figure("fh-topic-card")).toBe("1 needs you");
    expect(await figure("fh-topic-card", "fh-hints-card")).toBe("2 watched");
    expect(await figure("fh-topic-card", "fh-header-card")).toBe("2 watched");
  });
});

describe("a tile beside the hints", () => {
  it("changes its text when a battery becomes low, without repeating it", async () => {
    const hass = home(...plants("ok"), battery("Remote", "80"));
    const tile = await mount<TopicCard>("fh-topic-card", {
      hass,
      config: { type: "", topic: "household", dashboard: generated() },
    });
    expect(textOf(find(tile, ".figure"))).toBe("All done");
    tile.hass = withState(hass, "sensor.Remote_battery", "8");
    await tile.updateComplete;
    expect(textOf(find(tile, ".figure"))).toBe("2 watched");
  });
});
