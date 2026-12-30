import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { Hint } from "../core/topics/hints";
import type { HomeAssistant } from "../core/types";
import { openPopup } from "../popup/controller";
import type { HintChip } from "./hint-chip";

const hint = (name: string, extra: Partial<Hint> = {}): Hint => ({
  key: name,
  entity: `sensor.${name}`,
  name,
  text: "Battery low",
  value: "8 %",
  icon: "mdi:battery-alert-variant-outline",
  isDanger: false,
  tellers: [],
  ...extra,
});
const smoke = (name = "Detector"): Hint =>
  hint(name, { text: "Smoke", value: "Hall", isDanger: true });
const THREE = [hint("a"), hint("b"), hint("c")];

const hass = (): HomeAssistant => fixtureHass({}, []);
const chip = (hints: Hint[]): Promise<HintChip> =>
  mount<HintChip>("fh-hint-chip", { hass: hass(), hints });
const change = async (element: HintChip, hints: Hint[]): Promise<void> => {
  element.hints = hints;
  await element.updateComplete;
};
const pass = async (element: HintChip, ms: number): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
  await element.updateComplete;
};
const shown = (element: HintChip): string => textOf(find(element, ".text:not(.leaving)"));
const count = (element: HintChip): string | undefined => findAll(element, ".count").map(textOf)[0];
const button = (element: HintChip): HTMLElement => find(element, "button");
const label = (element: HintChip): string | null => button(element).getAttribute("aria-label");

/** Tests have no layout: the text gets 200 px and is as long as it is given here. */
function textIs(px: number): void {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(px);
}
function reduceMotion(): void {
  vi.spyOn(window, "matchMedia").mockImplementation(
    () => Object.assign(new EventTarget(), { matches: true }) as unknown as MediaQueryList,
  );
}
const point = (element: HintChip, type: string, pointerType: string): void =>
  void button(element).dispatchEvent(new PointerEvent(type, { pointerType }));
function hidePage(isHidden: boolean): void {
  vi.spyOn(document, "hidden", "get").mockReturnValue(isHidden);
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("fh-hint-chip", () => {
  it("shows one hint after the other, each for six seconds, and which one of how many", async () => {
    const element = await chip(THREE);
    expect([shown(element), count(element)]).toEqual(["a Battery low", "1/3"]);
    await pass(element, 5999);
    expect(shown(element)).toBe("a Battery low");
    await pass(element, 1);
    expect([shown(element), count(element)]).toEqual(["b Battery low", "2/3"]);
    await pass(element, 12_000);
    expect([shown(element), count(element)]).toEqual(["a Battery low", "1/3"]);
  });

  it("lets a long text rest, run once and rest before the next one comes", async () => {
    // Too long by 186 px and the space at both edges, together 206 px at 40 px per second.
    textIs(386);
    const animate = vi.spyOn(Element.prototype, "animate");
    const element = await chip(THREE);
    expect(animate.mock.calls[0]).toEqual([
      { transform: ["none", "translateX(-206px)"] },
      expect.objectContaining({ delay: 2000, duration: 5150 }),
    ]);
    await pass(element, 2000 + 5150 + 1999);
    expect(shown(element)).toBe("a Battery low");
    await pass(element, 1);
    expect(shown(element)).toBe("b Battery low");
  });

  it("does not change with a single hint, whose long text runs again now and then", async () => {
    const element = await chip([hint("a")]);
    expect(count(element)).toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
    textIs(386);
    const animate = vi.spyOn(Element.prototype, "animate");
    await change(element, [hint("a", { text: "Something long" })]);
    await pass(element, 2000 + 5150 + 2000);
    expect(shown(element)).toBe("a Something long");
    expect(animate.mock.calls.map(([, timing]) => (timing as { delay: number }).delay)).toEqual([
      2000, 30_000,
    ]);
  });

  it("says quietly that there is nothing, in the same place", async () => {
    const element = await chip([]);
    expect(shown(element)).toBe("No hints at the moment");
    expect(button(element).className).toBe("calm");
    expect(label(element)).toBe("No hints at the moment");
    expect(vi.getTimerCount()).toBe(0);
    await change(element, [hint("a")]);
    expect([shown(element), button(element).className]).toEqual(["a Battery low", ""]);
  });

  it("claims nothing while the settings are not known, but tells a danger", async () => {
    const element = await mount<HintChip>("fh-hint-chip", {
      hass: hass(),
      hints: [],
      isPending: true,
    });
    const look = (): unknown[] => [
      shown(element),
      label(element),
      button(element).className,
      find<HTMLElement & { icon: string }>(element, "ha-icon").icon,
    ];
    expect(look()).toEqual(["Hints", "Hints", "calm", "mdi:bell-outline"]);
    element.isPending = false;
    await element.updateComplete;
    const none = "No hints at the moment";
    expect(look()).toEqual([none, none, "calm", "mdi:check"]);
    element.isPending = true;
    await change(element, [smoke()]);
    expect(shown(element)).toBe("Detector Smoke · Hall");
    // How many there are is not known yet.
    expect(label(element)).toBe("Detector · Smoke · Hall");
  });

  it("leaves the values of parts to the list", async () => {
    const parts = hint("Printer", { text: "Cyan 3 % and 2 more", brief: "Cyan and Black due" });
    expect(shown(await chip([parts]))).toBe("Printer Cyan and Black due");
  });
});

describe("a danger in the chip", () => {
  it("appears at once, names its place and stays until it is over", async () => {
    const element = await chip(THREE);
    await pass(element, 6000);
    await change(element, [smoke(), ...THREE]);
    expect([shown(element), count(element)]).toEqual(["Detector Smoke · Hall", "+3"]);
    expect(button(element).className).toBe("danger");
    await pass(element, 60_000);
    expect(shown(element)).toBe("Detector Smoke · Hall");
    await change(element, THREE);
    expect([shown(element), count(element)]).toEqual(["a Battery low", "1/3"]);
    await pass(element, 6000);
    expect(shown(element)).toBe("b Battery low");
  });

  it("also appears under the mouse", async () => {
    const element = await chip(THREE);
    point(element, "pointerenter", "mouse");
    await change(element, [smoke(), ...THREE]);
    expect(shown(element)).toBe("Detector Smoke · Hall");
  });

  it("is not replaced by a second one that comes before it", async () => {
    const element = await chip([smoke("Second")]);
    await change(element, [smoke("First"), smoke("Second")]);
    expect([shown(element), count(element)]).toEqual(["Second Smoke · Hall", "+1"]);
  });
});

describe("a change of the hints", () => {
  it("does not disturb the one that is shown", async () => {
    const element = await chip(THREE);
    await pass(element, 7000);
    await change(element, [hint("new"), ...THREE]);
    expect([shown(element), count(element)]).toEqual(["b Battery low", "3/4"]);
    await pass(element, 5000);
    expect(shown(element)).toBe("c Battery low");
  });

  it("goes on with the next one when the one that is shown is gone", async () => {
    const element = await chip(THREE);
    await pass(element, 6000);
    await change(element, [THREE[0]!, THREE[2]!]);
    expect([shown(element), count(element)]).toEqual(["c Battery low", "2/2"]);
  });
});

describe("the chip rests", () => {
  it("under the mouse and goes on where it was", async () => {
    const element = await chip(THREE);
    await pass(element, 4000);
    point(element, "pointerenter", "mouse");
    await pass(element, 60_000);
    expect(shown(element)).toBe("a Battery low");
    point(element, "pointerleave", "mouse");
    await pass(element, 1999);
    expect(shown(element)).toBe("a Battery low");
    await pass(element, 1);
    expect(shown(element)).toBe("b Battery low");
  });

  it("under a finger and for a few seconds after it", async () => {
    const element = await chip(THREE);
    await pass(element, 5900);
    point(element, "pointerenter", "touch");
    point(element, "pointerleave", "touch");
    await pass(element, 4099);
    expect(shown(element)).toBe("a Battery low");
    await pass(element, 1);
    expect(shown(element)).toBe("b Battery low");
  });

  it("while the page is hidden, and nothing moves or waits then", async () => {
    const animate = vi.spyOn(Element.prototype, "animate");
    const element = await chip(THREE);
    const motions = animate.mock.results.map(({ value }) => value as Animation);
    expect(motions.length).toBeGreaterThan(0);
    hidePage(true);
    expect(vi.getTimerCount()).toBe(0);
    expect(motions.map(({ playState }) => playState)).not.toContain("running");
    await pass(element, 60_000);
    hidePage(false);
    await pass(element, 6000);
    expect(shown(element)).toBe("b Battery low");
  });

  it("below an open popup", async () => {
    const element = await chip(THREE);
    openPopup(hass(), { type: "" }, { hints: true });
    await pass(element, 60_000);
    expect(shown(element)).toBe("a Battery low");
    document.querySelector("fh-popup")!.remove();
    await pass(element, 6000);
    expect(shown(element)).toBe("b Battery low");
  });

  it("with keyboard focus, but not with that of a tap", async () => {
    const element = await chip(THREE);
    const isVisible = vi.spyOn(button(element), "matches").mockReturnValue(true);
    button(element).focus();
    expect(isVisible).toHaveBeenCalledWith(":focus-visible");
    await pass(element, 60_000);
    expect(shown(element)).toBe("a Battery low");
    button(element).blur();
    await pass(element, 6000);
    expect(shown(element)).toBe("b Battery low");
    isVisible.mockReturnValue(false);
    button(element).focus();
    await pass(element, 6000);
    expect(shown(element)).toBe("c Battery low");
  });

  it("out of sight", async () => {
    let see: (isIntersecting: boolean) => void = () => undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe = vi.fn();
        disconnect = vi.fn();
        constructor(tell: (entries: { isIntersecting: boolean }[]) => void) {
          see = (isIntersecting) => tell([{ isIntersecting }]);
        }
      },
    );
    const element = await chip(THREE);
    see(true);
    await pass(element, 1000);
    see(false);
    expect(vi.getTimerCount()).toBe(0);
    await pass(element, 60_000);
    expect(shown(element)).toBe("a Battery low");
    see(true);
    await pass(element, 5000);
    expect(shown(element)).toBe("b Battery low");
  });

  it("and makes up for a change that was due before the rest began", async () => {
    const element = await chip(THREE);
    // The browser was busy or asleep, so the time is over but the timer has not run.
    const now = performance.now();
    vi.spyOn(performance, "now").mockReturnValue(now + 10_000);
    point(element, "pointerenter", "mouse");
    await pass(element, 60_000);
    expect(shown(element)).toBe("a Battery low");
    point(element, "pointerleave", "mouse");
    await pass(element, 1);
    expect(shown(element)).toBe("b Battery low");
    await pass(element, 6000);
    expect(shown(element)).toBe("c Battery low");
  });

  it("when it is taken off the page, and goes on when it is back", async () => {
    const element = await chip(THREE);
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
    document.body.append(element);
    await element.updateComplete;
    await pass(element, 6000);
    expect(shown(element)).toBe("b Battery low");
  });
});

describe("with less motion", () => {
  it("still changes, but nothing slides, runs or fills", async () => {
    reduceMotion();
    textIs(386);
    const animate = vi.spyOn(Element.prototype, "animate");
    const element = await chip(THREE);
    await pass(element, 6000);
    expect(shown(element)).toBe("b Battery low");
    expect(animate).not.toHaveBeenCalled();
  });
});

describe("a screen reader", () => {
  it("hears how many hints there are, whichever is shown, and what the danger is", async () => {
    const element = await chip(THREE);
    expect(label(element)).toBe("3 hints");
    await pass(element, 6000);
    expect(label(element)).toBe("3 hints");
    expect(findAll(element, "[aria-live]")).toHaveLength(0);
    expect(
      [...button(element).children].every((part) => part.getAttribute("aria-hidden") === "true"),
    ).toBe(true);
    await change(element, [smoke(), ...THREE]);
    expect(label(element)).toBe("Danger: Detector · Smoke · Hall. 4 hints");
  });
});
