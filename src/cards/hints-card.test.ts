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

/** Tests have no layout, so everything on the page gets the place it would have. */
function placeCards(layout: "beside" | "below"): void {
  const isBelow = layout === "below";
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const isHints = this.localName === "fh-hints-card" && !this.hidden;
    if (isHints || this.className === "sidebar")
      return isBelow ? new DOMRect(0, 900, 375, 300) : new DOMRect(900, 0, 375, 300);
    if (this.localName === "fh-header-card") return new DOMRect(0, 0, 375, 100);
    return new DOMRect();
  });
}

/** The header, with the card where the dashboard has it. */
async function page(
  hass: HomeAssistant,
  config: object = {},
): Promise<{ header: HeaderCard; hints: HintsCard }> {
  const dashboard = generated();
  const header = await mount<HeaderCard>("fh-header-card", {
    hass,
    config: { type: "", dashboard, ...config },
  });
  const hints = document.createElement("fh-hints-card") as HintsCard;
  Object.assign(hints, { hass, config: { type: "", dashboard } });
  const sidebar = document.body.appendChild(document.createElement("div"));
  sidebar.className = "sidebar";
  sidebar.append(hints);
  await hints.updateComplete;
  await header.updateComplete;
  return { header, hints };
}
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
    // Else Home Assistant would take it off the page, where the header looks for it.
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

describe("the chip that leads to the hints", () => {
  it("replaces those for problems and batteries on a phone", async () => {
    placeCards("below");
    const { header } = await page(home(battery("Remote"), smoke));
    expect(chips(header)).toEqual(["2 hints"]);
  });

  it("is missing where the card is beside the rooms, like the two others", async () => {
    placeCards("beside");
    const { header } = await page(home(battery("Remote"), smoke));
    expect(chips(header)).toEqual([]);
  });

  it("stays without a hint, faint and as wide as before", async () => {
    placeCards("below");
    const hass = home(battery("Remote", "80"));
    const { header } = await page(hass);
    const chip = find<HTMLButtonElement>(header, "button.chip");
    const widest = (): string | undefined => find(header, ".steady").dataset.widest;
    const width = widest();
    expect([textOf(chip), chip.disabled]).toEqual(["0 hints", true]);
    header.hass = withState(hass, "sensor.Remote_battery", "8");
    await header.updateComplete;
    expect([textOf(chip), chip.disabled]).toEqual(["1 hint", false]);
    expect([width, widest()]).toEqual(["8 hints\n8 hint", "8 hints\n8 hint"]);
  });

  it("scrolls to the list and moves the focus there, without motion where that is wanted", async () => {
    placeCards("below");
    const { header, hints } = await page(home(battery("Remote")));
    const scroll = vi.spyOn(hints, "scrollIntoView").mockImplementation(() => undefined);
    find(header, "button.chip").click();
    expect(scroll).toHaveBeenLastCalledWith({ behavior: "smooth", block: "start" });
    expect(hints.shadowRoot!.activeElement).toBe(find(hints, "h2"));
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    find(header, "button.chip").click();
    expect(scroll).toHaveBeenLastCalledWith({ behavior: "auto", block: "start" });
  });

  it("can be hidden", async () => {
    placeCards("below");
    const { header } = await page(home(battery("Remote")), { hide_chips: ["hints"] });
    expect(chips(header)).toEqual([]);
  });

  it("goes with the card", async () => {
    placeCards("below");
    const { header, hints } = await page(home(battery("Remote")));
    hints.remove();
    await header.updateComplete;
    expect(chips(header)).toEqual([]);
  });

  it("leaves out what the settings leave out, but then nothing says that all is good", async () => {
    placeCards("below");
    const hints = { leave_out: ["sensor.Remote_battery"] };
    const { header } = await page(home(battery("Remote")), { dashboard: generated({ hints }) });
    expect(chips(header)).toEqual(["0 hints"]);
  });
});

describe("the chips beside the card with the hints", () => {
  const lock = single("lock", "front", "hall", { state: "locked" });

  it.each([
    ["nothing that can be operated", [], ["All good"], []],
    ["a lock", [lock], ["All good"], ["0 open"]],
  ])("keep their space with %s when a hint comes", async (_, entities, before, after) => {
    const hass = home(...entities, battery("Remote", "80"));
    const { header } = await page(hass);
    const space = spaces(header);
    expect(chips(header)).toEqual(before);
    header.hass = withState(hass, "sensor.Remote_battery", "8");
    await header.updateComplete;
    expect(chips(header)).toEqual(after);
    expect(spaces(header)).toEqual(space);
  });

  it.each([
    ["beside", []],
    ["below", ["88 hints\n88 hint"]],
  ] as const)("keep the one for people in its place, with the list %s", async (layout, first) => {
    placeCards(layout);
    const all = home(battery("Remote", "80"), person("ada", "home"));
    const hass: HomeAssistant = {
      ...all,
      themes: { darkMode: false } as HomeAssistant["themes"],
      callWS: (async () => historyWith({ "person.ada": 4 })) as HomeAssistant["callWS"],
    };
    const { header } = await page(hass);
    const settle = async (): Promise<void> => {
      await new Promise((resolve) => setTimeout(resolve));
      await header.updateComplete;
    };
    await settle();
    const space = spaces(header);
    // What a hint takes away comes last, so nothing stands behind it.
    expect(space.map((text) => text.replace(/^8+/gm, "88"))).toEqual([
      ...first,
      "Ada at home",
      "",
      "All good",
    ]);
    header.hass = withState(header.hass!, "sensor.Remote_battery", "8");
    await settle();
    expect(chips(header)).toContain("Ada at home");
    expect(chips(header)).not.toContain("All good");
    expect(spaces(header)).toEqual(space);
    const without = await page(header.hass, { hide_chips: ["people"] });
    expect(spaces(without.header)).toEqual(space.filter((text) => text !== "Ada at home"));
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

  it("keeps the chips for problems and batteries until it has the card", async () => {
    const troubled = [battery("Remote"), smoke];
    const before = await show<HeaderCard>("fh-header-card", troubled, "fh-topic-card");
    expect(chips(before)).toEqual(["1 problem", "1 battery low"]);
    forgetDashboards();
    const after = await show<HeaderCard>("fh-header-card", troubled, "fh-hints-card");
    expect(chips(after)).toEqual([]);
  });

  it("keeps the text of its tile until it has the card", async () => {
    const figure = async (...cards: string[]): Promise<string> => {
      forgetDashboards();
      const tile = await show<TopicCard>("fh-topic-card", plants("problem"), ...cards);
      return textOf(find(tile, ".figure"));
    };
    expect(await figure("fh-topic-card")).toBe("1 needs you");
    expect(await figure("fh-topic-card", "fh-hints-card")).toBe("2 watched");
  });
});

describe("a tile beside the card with the hints", () => {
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
