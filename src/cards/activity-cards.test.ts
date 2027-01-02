import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ADA,
  answersOf,
  BEN,
  homeWith,
  NOW,
  phone,
  scale,
  seenBy,
  watch,
  weekOfSteps,
  wornWeek,
  type Values,
} from "../../test/activity";
import type { FixtureEntity } from "../../test/fixture";
import { find, findAll, mount, tapWhile, textOf, withState } from "../../test/mount";
import { guardTaps } from "../components/tap-guard";
import type { FullHouseConfig, TopicsConfig } from "../core/config";
import { markGenerated } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import { forgetActivityPasts } from "../core/topics/activity-store";
import type { HomeAssistant } from "../core/types";
import type { ActivityCard } from "./activity-card";
import type { ActivityPageCard } from "./activity-page-card";

const OF_ADA: TopicsConfig = { owners: { watch: "person.ada", scale: "person.ada" } };
const PAGE = "fh-activity-page-card";
const TILE = "fh-activity-card";

const callWS = vi.fn();
const answer = (values: Values): void => void callWS.mockImplementation(answersOf(values));
const home = (
  entities: FixtureEntity[],
  options: Parameters<typeof homeWith>[1] = {},
): HomeAssistant => ({ ...homeWith([...entities, ADA, BEN], options), callWS });

const settled = async (element: { updateComplete: Promise<unknown> }): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0);
  await element.updateComplete;
};
async function card<T extends ActivityCard | ActivityPageCard>(
  tag: string,
  hass: HomeAssistant,
  topics: TopicsConfig = OF_ADA,
): Promise<T> {
  const dashboard: FullHouseConfig = { type: "custom:full-house", topics };
  markGenerated(dashboard);
  const element = await mount<T>(tag, { hass, config: { type: "", dashboard } });
  await settled(element);
  return element;
}
const headings = (element: Element): string[] => findAll(element, "h2, h3").map(textOf);
const allText = (element: Element): string =>
  textOf(element.shadowRoot!.querySelector(".page") ?? element.shadowRoot!.lastElementChild!);

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  window.history.replaceState(null, "", "/full-house/home");
  forgetActivityPasts();
  callWS.mockReset();
  answer(wornWeek());
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the tile of Activity", () => {
  it.each([
    ["en", "Activity 6,240 Steps today"],
    ["de", "Aktivität 6.240 Schritte heute"],
  ])("shows the steps of today in %s and opens the page", async (language, text) => {
    const element = await card<ActivityCard>(TILE, home(watch(), { language }));
    expect(element.hidden).toBe(false);
    const button = find(element, "button");
    expect(textOf(button).replace(/\s+/g, " ")).toBe(text);
    button.click();
    expect(window.location.pathname).toBe("/full-house/topic-activity");
  });

  it("is missing for everybody else, and nobody asks for the past", async () => {
    for (const isAdmin of [false, true]) {
      const element = await card<ActivityCard>(TILE, home(watch(), { user: "ben", isAdmin }));
      expect(element.hidden).toBe(true);
      expect(element.connectedWhileHidden).toBe(true);
      expect(findAll(element, "button")).toHaveLength(0);
    }
    expect(callWS).not.toHaveBeenCalled();
  });

  it("is missing while nobody knows whose the watch is", async () => {
    const element = await card<ActivityCard>(TILE, home(watch(), { isAdmin: true }), {});
    expect(element.hidden).toBe(true);
  });

  it("comes and goes with the user", async () => {
    const hass = home(watch());
    const element = await card<ActivityCard>(TILE, hass);
    element.hass = seenBy(hass, "ben");
    await settled(element);
    expect(element.hidden).toBe(true);
    element.hass = hass;
    await settled(element);
    expect(element.hidden).toBe(false);
  });

  it.each(["unavailable", "unknown"])(
    "shows the last number with its time while the steps are %s, and none without one",
    async (state) => {
      const hass = withState(home(watch()), "sensor.watch_steps", state);
      const element = await card<ActivityCard>(TILE, hass);
      expect(textOf(find(element, ".figure"))).toBe("6,240");
      expect(textOf(find(element, ".label"))).toBe("Steps today, as of 11:00");
      forgetActivityPasts();
      callWS.mockRejectedValue(new Error("no recorder"));
      const alone = withState(home([watch()[0]!]), "sensor.watch_steps", state);
      const without = await card<ActivityCard>(TILE, alone);
      expect(findAll(without, ".figure")).toHaveLength(0);
      expect(textOf(find(without, ".label"))).toBe("No values at the moment");
      const page = await card<ActivityPageCard>(PAGE, alone);
      expect(page.shadowRoot!.textContent).toContain("No values at the moment");
    },
  );

  it("shows no steps of yesterday after midnight, without a new state", async () => {
    const element = await card<ActivityCard>(TILE, home(watch()));
    expect(textOf(find(element, ".figure"))).toBe("6,240");
    await vi.advanceTimersByTimeAsync(11 * 3_600_000 + 60_000);
    await settled(element);
    expect(findAll(element, ".figure")).toHaveLength(0);
  });

  it("never shows a weight", async () => {
    const element = await card<ActivityCard>(TILE, home(scale()));
    expect(textOf(find(element, "button"))).toMatch(/^Activity\s*Weight$/);
  });
});

describe("the page Activity", () => {
  it("has today, the week, the night, and pulse and weight at the end", async () => {
    answer({ ...wornWeek(), "sensor.scale_weight": [["2026-12-28T06:00:00Z", 74.23]] });
    const element = await card<ActivityPageCard>(PAGE, home([...watch(), ...scale()]));
    expect(headings(element)).toEqual([
      "Today",
      "The last seven days",
      "Sleep",
      "Pulse and weight",
    ]);
    const text = allText(element);
    expect(text).toContain("6,240");
    expect(text).toContain("4.4 km");
    expect(text).toContain("312 kcal");
    expect(text).toMatch(/Last night · 23:05 (to|–) 06:40/);
    expect(text).toContain("74.2 kg");
    expect(text).toContain("58");
    // Nothing that nobody decided to show.
    expect(text).not.toMatch(/1,580|body|21 %/i);
    expect(findAll(element, ".bars")).toHaveLength(2);
    expect(findAll(element, ".bars li.now")).toHaveLength(2);
  });

  it.each([
    ["en", "<0.1"],
    ["de", "<0,1"],
  ])("does not say that a day with a few steps had none, in %s", async (language, few) => {
    answer({
      "sensor.watch_steps": [
        ["2026-12-27T23:10:00Z", 0],
        ["2026-12-28T20:00:00Z", 49],
        ["2026-12-28T23:10:00Z", 0],
        ["2026-12-29T20:00:00Z", 50],
        ["2026-12-29T23:10:00Z", 0],
      ],
    });
    const hass = withState(home(watch(), { language }), "sensor.watch_steps", "0");
    const element = await card<ActivityPageCard>(PAGE, hass);
    const [steps] = findAll(element, ".bars");
    const values = [...steps!.querySelectorAll("li > span:first-child")].map(textOf);
    expect(values.slice(-3, -1)).toEqual([few, few.slice(1)]);
  });

  it("writes numbers and days for German", async () => {
    const element = await card<ActivityPageCard>(PAGE, home(watch(), { language: "de" }));
    const text = allText(element);
    expect(text).toContain("6.240");
    expect(text).toContain("4,4 km");
    expect(text).toMatch(/7 Std\.? 10 Min/);
  });

  it.each([
    ["en", "Thu", "Thursday"],
    ["pt", "Q", "quinta-feira"],
    ["pl", "C", "czwartek"],
  ])("names the days below the bars so that they fit, in %s", async (language, short, long) => {
    const element = await card<ActivityPageCard>(PAGE, home(watch(), { language }));
    const days = findAll(element, ".bars abbr");
    expect(days).toHaveLength(14);
    const thursday = days.find((day) => day.getAttribute("title") === long);
    expect(thursday && textOf(thursday)).toBe(short);
  });

  it("says that there is nothing of today, when it was synchronised, and the day before", async () => {
    answer({ "sensor.watch_steps": weekOfSteps() });
    const hass = withState(home(watch("2026-12-29T21:15:00+00:00")), "sensor.watch_steps", "8800");
    const element = await card<ActivityPageCard>(PAGE, hass);
    expect(headings(element).slice(0, 3)).toEqual(["Today", "Yesterday", "The last seven days"]);
    const [today, yesterday] = findAll(element, ".part").map(textOf);
    expect(today).toContain("No values from today yet");
    expect(today).toContain("yesterday");
    expect(today).toContain("22:15");
    expect(today).not.toContain("8,800");
    expect(yesterday).toContain("8,800");
    expect(yesterday).toContain("December 29");
    expect(textOf(find(element, ".bars .now"))).toMatch(/^–/);
  });

  it("puts what is silent for longer at the end, with its date", async () => {
    answer({});
    const old = watch("2026-09-21T10:00:00+00:00").map((entity) => ({
      ...entity,
      changed: "2026-09-21T10:00:00Z",
      ...(entity.id.endsWith("end_time") && { state: "2026-09-21T05:40:00+00:00" }),
    }));
    const element = await card<ActivityPageCard>(PAGE, home(old));
    expect(headings(element)).toEqual(["Without values for a while"]);
    expect(allText(element)).toContain("September 21");
    expect(allText(element)).not.toMatch(/6,240|7 hr/);
  });

  it("leaves no gap for what a home does not have", async () => {
    answer({ "sensor.scale_weight": [["2026-12-28T06:00:00Z", 74.23]] });
    const element = await card<ActivityPageCard>(PAGE, home(scale()));
    expect(headings(element)).toEqual(["Weight"]);
    expect(findAll(element, ".column")).toHaveLength(1);
  });

  it("has no weight where the user does not want one", async () => {
    const element = await card<ActivityPageCard>(PAGE, home([...watch(), ...scale()]), {
      ...OF_ADA,
      hide_weight: true,
    });
    expect(allText(element)).not.toMatch(/74|weight/i);
  });

  it("is about one person: everybody else reads only that, and the past is not read", async () => {
    for (const [user, isAdmin] of [
      ["ben", false],
      ["ben", true],
    ] as const) {
      const element = await card<ActivityPageCard>(PAGE, home(watch(), { user, isAdmin }));
      const text = textOf(find(element, ".note"));
      expect(text).toBe("Only the person whom the values of this page are about can see them.");
      expect(element.shadowRoot!.textContent).not.toMatch(/\d/);
    }
    expect(callWS).not.toHaveBeenCalled();
  });

  it("shows each person their own values", async () => {
    answer({ "sensor.phone_steps": weekOfSteps(), "sensor.bens_phone_steps": weekOfSteps() });
    const two = [...phone("phone", "1111"), ...phone("bens_phone", "2222")];
    const ada = await card<ActivityPageCard>(PAGE, home(two), {});
    const ben = await card<ActivityPageCard>(PAGE, home(two, { user: "ben" }), {});
    expect(allText(ada)).toContain("1,111");
    expect(allText(ada)).not.toContain("2,222");
    expect(allText(ben)).toContain("2,222");
  });

  it("is there without the week when the past cannot be read", async () => {
    callWS.mockRejectedValue(new Error("broken"));
    const element = await card<ActivityPageCard>(PAGE, home(watch()));
    expect(headings(element)).toEqual(["Today", "Sleep", "Pulse"]);
    expect(allText(element)).toContain("6,240");
  });

  it("does not wait for the past, and claims nothing before it is there", async () => {
    callWS.mockReturnValue(new Promise(() => undefined));
    const synced = await card<ActivityPageCard>(PAGE, home(watch()));
    expect(allText(synced)).toContain("6,240");
    forgetActivityPasts();
    const unsure = await card<ActivityPageCard>(
      PAGE,
      home(watch().filter(({ id }) => !id.includes("last_sync"))),
    );
    expect(unsure.shadowRoot!.textContent).not.toMatch(/6,240|No values/);
  });

  it("never opens the pulse that came above the weight while the finger was down", async () => {
    guardTaps();
    const pulse = "sensor.watch_resting_heart_rate";
    answer({});
    const hass = home([...watch(), ...scale()]);
    const element = await card<ActivityPageCard>(PAGE, withState(hass, pulse, "unavailable"));
    const lines = (): HTMLElement[] => findAll(element, "button.line");
    expect(lines().map(textOf)).toEqual([expect.stringMatching(/^Weight/)]);
    const change = async (): Promise<void> => {
      element.hass = hass;
      await settled(element);
    };
    await tapWhile(lines()[0]!, change, () => lines()[0]!);
    expect(lines().map(textOf)[0]).toMatch(/^Resting pulse/);
    expect(document.querySelector("fh-popup")).toBeNull();
    lines()[0]!.click();
    expect(document.querySelector("fh-popup")).not.toBeNull();
    document.querySelector("fh-popup")!.remove();
  });

  it("reads the past once, however often a value changes", async () => {
    const hass = home(watch());
    const element = await card<ActivityPageCard>(PAGE, hass);
    const count = callWS.mock.calls.length;
    for (const steps of ["6300", "6400", "6500"]) {
      element.hass = withState(hass, "sensor.watch_steps", steps);
      await settled(element);
    }
    expect(callWS).toHaveBeenCalledTimes(count);
  });
});
