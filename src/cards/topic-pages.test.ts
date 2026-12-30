import type { LitElement } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FixtureEntity } from "../../test/fixture";
import { detector, level, single, unregistered, vacuum } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { hoursAgo, NOW, washer } from "../../test/washer";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";
import type { TopicCard } from "./topic-card";
import { SteadyLines } from "./line-list";

const AREAS = { bath: "Bathroom", hall: "Hall", kitchen: "Kitchen" };
const DASHBOARD = { type: "x" };
type Page = LitElement & { hass: HomeAssistant | undefined };

const plant = (name: string, state: string): FixtureEntity => ({
  ...unregistered(`plant.${name.toLowerCase()}`, state),
  attributes: { friendly_name: name },
});
const opening = (name: string, state: string, area?: string): FixtureEntity => ({
  ...detector("window", name.toLowerCase().replaceAll(" ", "_"), area),
  state,
  attributes: { device_class: "window", friendly_name: name },
});
const smoke = (state: string, name = "smoke"): FixtureEntity => ({
  ...detector("smoke", name, "hall"),
  state,
});
const page = (tag: string, hass: HomeAssistant): Promise<Page> =>
  mount<Page>(tag, { hass, config: { type: "", dashboard: DASHBOARD } });
const household = (hass: HomeAssistant): Promise<Page> => page("fh-household-card", hass);
const security = (hass: HomeAssistant): Promise<Page> => page("fh-security-card", hass);
const update = async (element: Page, hass: HomeAssistant): Promise<void> => {
  element.hass = hass;
  await element.updateComplete;
};
/** Headings and lines in their order. */
const lines = (element: Element): string[] =>
  findAll(element, "h2, h3, .line, .empty").map((item) =>
    item.localName.startsWith("h")
      ? `# ${textOf(item)}`
      : [...item.querySelectorAll(".name, .label")].map(textOf).join(": ") || textOf(item),
  );
const without = (hass: HomeAssistant, id: string): HomeAssistant => ({
  ...hass,
  states: Object.fromEntries(Object.entries(hass.states).filter(([key]) => key !== id)),
});
const stackOf = (): unknown => document.querySelector<FullHousePopup>("fh-popup")!.stack;

beforeEach(() => void vi.useFakeTimers({ now: NOW }));
afterEach(() => {
  vi.useRealTimers();
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
});

describe("SteadyLines", () => {
  const line = (entity: string, text = "x") => ({ entity, name: entity, text, icon: "" });

  it("keeps entries and their order, takes new texts, and puts new entries last", () => {
    const steady = new SteadyLines();
    const done = vi.fn((item: ReturnType<typeof line>) => ({ ...item, text: "done" }));
    const update = (...list: ReturnType<typeof line>[]): string[] =>
      steady.update(list, done as never).map(({ entity, text }) => `${entity} ${text}`);
    expect(update(line("a"), line("b"))).toEqual(["a x", "b x"]);
    expect(update(line("c"), line("b", "y"))).toEqual(["a done", "b y", "c x"]);
    expect(update(line("a", "z"))).toEqual(["a z", "b done", "c done"]);
  });
});

describe("a line with levels", () => {
  const part = (key: string, name: string, state: string): FixtureEntity =>
    level(key, "robot", "hall", { name, deviceName: "Robot", state });
  /** What can be cut is in brackets. */
  const piecesOf = async (...parts: FixtureEntity[]): Promise<string[]> => {
    const element = await household(topicHass(parts, AREAS));
    return [...find(element, ".pieces").children].map((child) =>
      child.classList.contains("what") ? `[${textOf(child)}]` : textOf(child),
    );
  };

  it("can cut the name of a part, never its figure or how many more are due", async () => {
    const filter = part("filter_left", "Remaining filter life", "3");
    expect(await piecesOf(filter)).toEqual(["[Remaining filter life]", "3 %"]);
    expect(await piecesOf(filter, part("brush_left", "Brush", "5"))).toEqual([
      "[Remaining filter life]",
      "3 % and 1 more",
    ]);
    const done = washer({ state: "finished", time: "0", changed: hoursAgo(1) }, "robot");
    expect(await piecesOf(...done, filter)).toEqual([
      "[Finished]",
      "·",
      "[Remaining filter life]",
      "3 %",
    ]);
  });
});

describe("the headings of the lists", () => {
  it("are one level below the heading of a section, and look the same", async () => {
    const hass = topicHass([plant("Fern", "problem"), plant("Ivy", "ok"), opening("Hatch", "on")]);
    for (const tag of ["fh-household-card", "fh-security-card"]) {
      const levelsOf = async (config: object): Promise<string[]> => {
        const element = await mount<Page>(tag, {
          hass,
          config: { type: "", dashboard: DASHBOARD, ...config },
        });
        const headings = findAll(element, "h2, h3");
        expect(headings.length).toBeGreaterThan(0);
        expect(new Set(headings.map((item) => getComputedStyle(item).fontSize)).size).toBe(1);
        const size = getComputedStyle(headings[0]!).fontSize;
        return [...new Set(headings.map(({ localName }) => localName)), size];
      };
      const [alone, size] = await levelsOf({});
      expect(alone, tag).toBe("h2");
      expect(await levelsOf({ below_heading: true }), tag).toEqual(["h3", size]);
    }
    const done = await mount<Page>("fh-household-card", {
      hass: topicHass([plant("Fern", "ok"), plant("Ivy", "ok")]),
      config: { type: "", dashboard: DASHBOARD, below_heading: true },
    });
    expect(findAll(done, "h2")).toHaveLength(0);
  });
});

describe("fh-household-card", () => {
  const garden = (...states: string[]): HomeAssistant =>
    topicHass(["Fern", "Ivy", "Moss"].map((name, index) => plant(name, states[index]!)));

  it("lists what needs the user and what is good, and opens the device", async () => {
    const element = await household(garden("ok", "problem", "ok"));
    expect(lines(element)).toEqual([
      "# Needs you",
      "Ivy: Needs care",
      "# All good",
      "Fern: Ok",
      "Moss: Ok",
    ]);
    findAll(element, ".line")[0]!.click();
    expect(stackOf()).toEqual([{ entityId: "plant.ivy" }]);
  });

  it("speaks German", async () => {
    const hass = { ...garden("problem", "ok", "ok"), locale: { language: "de" } };
    expect(lines(await household(hass)).filter((text) => text.startsWith("#"))).toEqual([
      "# Braucht dich",
      "# Alles in Ordnung",
    ]);
  });

  it("says so when nothing needs the user", async () => {
    const element = await household(garden("ok", "ok", "ok"));
    expect(lines(element).slice(0, 3)).toEqual(["# Needs you", "All done", "# All good"]);
  });

  it("lists what cannot be reached apart, and never calls that done", async () => {
    expect(lines(await household(garden("unavailable", "unavailable", "unavailable")))).toEqual([
      "# Not reachable",
      "Fern: Not reachable",
      "Ivy: Not reachable",
      "Moss: Not reachable",
    ]);
  });

  it("keeps a line that was dealt with until the page is opened again", async () => {
    const hass = garden("problem", "problem", "ok");
    const element = await household(hass);
    await update(element, withState(hass, "plant.fern", "ok"));
    const kept = ["# Needs you", "Fern: Done", "Ivy: Needs care", "# All good", "Moss: Ok"];
    expect(lines(element)).toEqual(kept);
    await update(element, withState(element.hass!, "plant.moss", "ok", { moisture: 5 }));
    expect(lines(element)).toEqual(kept);

    const opened = ["# Needs you", "Ivy: Needs care", "# All good", "Fern: Ok", "Moss: Ok"];
    expect(lines(await household(element.hass!))).toEqual(opened);
    // Home Assistant keeps the pages it has shown and only puts them back.
    element.remove();
    document.body.append(element);
    await element.updateComplete;
    expect(lines(element)).toEqual(opened);
  });

  it("puts a new line last, and takes it from the good ones", async () => {
    const hass = garden("ok", "problem", "ok");
    const element = await household(hass);
    await update(element, withState(hass, "plant.fern", "problem"));
    expect(lines(element)).toEqual([
      "# Needs you",
      "Ivy: Needs care",
      "Fern: Needs care",
      "# All good",
      "Moss: Ok",
    ]);
  });

  it("does not say done when a device drops out", async () => {
    const hass = garden("problem", "ok", "ok");
    const element = await household(hass);
    const dropped = withState(hass, "plant.fern", "unavailable");
    await update(element, withState(dropped, "plant.ivy", "unavailable"));
    expect(lines(element)).toEqual([
      "# Needs you",
      "Fern: Not reachable",
      "# Not reachable",
      "Ivy: Not reachable",
      "# All good",
      "Moss: Ok",
    ]);
    await update(element, withState(element.hass!, "plant.ivy", "ok"));
    expect(lines(element)).toContain("Ivy: Reachable again");
  });

  it("drops the line of a device that is gone, without an error", async () => {
    const hass = garden("problem", "problem", "ok");
    const element = await household(hass);
    await update(element, without(hass, "plant.fern"));
    expect(lines(element)).toEqual(["# Needs you", "Ivy: Needs care", "# All good", "Moss: Ok"]);
  });

  it("marks what is due as a warning, and shows a level without moving the text", async () => {
    const [robot, ...parts] = vacuum("robot", "hall");
    const [filter, brush] = parts;
    const ink = { ...level("black_ink_left", "printer", "hall"), state: "60" };
    const hass = topicHass(
      [robot!, { ...filter!, state: "5" }, { ...brush!, state: "50" }, ink],
      AREAS,
    );
    const element = await household(hass);
    const [due, good] = findAll(element, ".line");
    expect(due!.classList.contains("warning")).toBe(true);
    expect(good!.classList.contains("warning")).toBe(false);
    const bars = findAll(element, ".level span").map((bar) => bar.style.width);
    expect(bars).toEqual(["5%", "60%"]);
  });

  it("ends the reminder of a machine without a new state, and its timer", async () => {
    const machine = washer({ state: "finished", time: "0", changed: hoursAgo(11.99) });
    const element = await household(topicHass(machine, AREAS));
    expect(lines(element)).toEqual(["# Needs you", "Washing machine: Finished"]);
    vi.advanceTimersByTime(60_000);
    await element.updateComplete;
    expect(lines(element)).toEqual(["# Needs you", "Washing machine: Done"]);
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is empty when nothing of the household is there", async () => {
    const element = await household(topicHass([smoke("off")], AREAS));
    expect(lines(element)).toEqual([]);
  });
});

describe("fh-security-card", () => {
  const house = (danger = "off"): HomeAssistant =>
    topicHass(
      [
        smoke(danger),
        smoke("off", "attic"),
        opening("Kitchen window", "on", "kitchen"),
        opening("Hatch", "off"),
        single("lock", "front", "hall", { state: "unlocked" }),
        { ...unregistered("person.alex", "home"), attributes: { friendly_name: "Alex" } },
      ],
      AREAS,
    );
  const danger = (element: Element) => find(element, ".danger");

  it("lists openings by room with the open ones marked in their place, then people", async () => {
    const element = await security(house());
    expect(lines(element)).toEqual([
      "# Hall",
      "Lock.front: Unlocked",
      "# Kitchen",
      "Window: Open",
      "# Other",
      "Hatch: Closed",
      "# People",
      "Alex: Not sure",
    ]);
    const marks = findAll(element, ".line").map((line) =>
      ["open", "warning"].filter((name) => line.classList.contains(name)).join(" "),
    );
    expect(marks).toEqual(["open warning", "open", "", ""]);
    findAll(element, ".line")[1]!.click();
    expect(stackOf()).toEqual([{ entityId: "binary_sensor.kitchen_window" }]);
  });

  it("keeps its first line for danger before, during and after an alarm", async () => {
    const element = await security(house());
    const line = danger(element);
    expect([textOf(line), line.classList.contains("warning")]).toEqual(["No danger", false]);
    expect(find(element, ".page").firstElementChild).toBe(line);
    await update(element, house("on"));
    expect(danger(element)).toBe(line);
    expect([textOf(line), line.classList.contains("warning")]).toEqual(["Smoke: Hall", true]);
    await update(element, house());
    expect(danger(element)).toBe(line);
    expect(textOf(line)).toBe("No danger");
  });

  it("opens the detector that is meant, or all of them", async () => {
    danger(await security(house("on"))).click();
    expect(stackOf()).toEqual([{ entityId: "binary_sensor.smoke" }]);
    document.querySelector("fh-popup")!.remove();
    danger(await security(house())).click();
    expect(stackOf()).toMatchObject([
      { title: "Detectors", entities: ["binary_sensor.smoke", "binary_sensor.attic"] },
    ]);
  });

  it("has no line for danger without anything that could tell, and one for an alarm", async () => {
    const hatches = [opening("Hatch", "off"), opening("Door", "off")];
    expect(findAll(await security(topicHass(hatches)), ".danger")).toHaveLength(0);
    const alarm = single("alarm_control_panel", "alarm", undefined, { state: "armed_away" });
    const element = await security(topicHass([alarm, smoke("off")], AREAS));
    expect(lines(element)).toEqual(["alarm_control_panel.alarm: Armed away"]);
  });

  it("drops the line of a contact that is gone, without an error", async () => {
    const hass = house();
    const element = await security(hass);
    await update(element, without(hass, "binary_sensor.hatch"));
    expect(lines(element)).not.toContain("# Other");
    expect(lines(element)).toContain("Window: Open");
  });

  it("says the same as its tile", async () => {
    const hass = house();
    const tile = await mount<TopicCard>("fh-topic-card", {
      hass,
      config: { type: "", topic: "security", dashboard: DASHBOARD },
    });
    const open = findAll(await security(hass), ".line.open").length;
    expect(textOf(find(tile, ".figure"))).toBe(`${open} open`);
  });
});
