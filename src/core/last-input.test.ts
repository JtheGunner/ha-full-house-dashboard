// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lastInputAt, watchInput } from "./last-input";

const EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove", "scroll"];

const stops: (() => void)[] = [];
const watch = (listener: () => void): (() => void) => {
  const stop = watchInput(listener);
  stops.push(stop);
  return stop;
};

/** An element as deep in a shadow root as the cards of Home Assistant are. */
function insideShadowRoot(): HTMLElement {
  const host = document.body.appendChild(document.createElement("div"));
  return host.attachShadow({ mode: "open" }).appendChild(document.createElement("div"));
}

/** As the browser sends it: a scroll does not bubble, the others do and leave shadow roots. */
const input = (type: string, target: EventTarget = document.body): void => {
  const isScroll = type === "scroll";
  target.dispatchEvent(new Event(type, { bubbles: !isScroll, composed: !isScroll }));
};

beforeEach(() => {
  vi.useFakeTimers({ now: 5_000 });
});

afterEach(() => {
  stops.splice(0).forEach((stop) => stop());
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("lastInputAt", () => {
  it("is -Infinity before the first input", async () => {
    vi.resetModules();
    const fresh = await import("./last-input");
    expect(fresh.lastInputAt()).toBe(-Infinity);
  });

  it("notes the time before the listeners hear of the input", () => {
    const seen: number[] = [];
    watch(() => seen.push(lastInputAt()));
    input("keydown");
    vi.setSystemTime(7_000);
    input("keydown");
    expect(seen).toEqual([5_000, 7_000]);
  });

  it("keeps its value while nobody listens", () => {
    const stop = watch(() => {});
    input("pointerdown");
    stop();
    vi.setSystemTime(9_000);
    input("pointerdown");
    expect(lastInputAt()).toBe(5_000);
  });
});

describe("watchInput", () => {
  it.each(EVENTS)("hears %s", (type) => {
    const listener = vi.fn();
    watch(listener);
    input(type);
    expect(listener).toHaveBeenCalledOnce();
  });

  it.each(EVENTS.filter((type) => type !== "scroll"))("hears %s in a shadow root", (type) => {
    const listener = vi.fn();
    watch(listener);
    input(type, insideShadowRoot());
    expect(listener).toHaveBeenCalledOnce();
  });

  it("hears the scrolling of an element, which does not bubble", () => {
    const listener = vi.fn();
    watch(listener);
    input("scroll", document.body.appendChild(document.createElement("div")));
    expect(listener).toHaveBeenCalledOnce();
  });

  it("hears an input that somebody stops on its way up", () => {
    const listener = vi.fn();
    watch(listener);
    const button = document.body.appendChild(document.createElement("button"));
    button.addEventListener("pointerdown", (event) => event.stopPropagation());
    input("pointerdown", button);
    expect(listener).toHaveBeenCalledOnce();
  });

  it("adds one set of passive capture listeners and removes it with the last listener", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const first = watch(() => {});
    const second = watch(() => {});
    expect(add.mock.calls.map(([type]) => type)).toEqual(EVENTS);
    for (const [, , options] of add.mock.calls)
      expect(options).toEqual({ capture: true, passive: true });
    first();
    expect(remove).not.toHaveBeenCalled();
    second();
    expect(remove.mock.calls).toEqual(add.mock.calls);
  });

  it("tells a listener that is added by another one only of the next input", () => {
    const late = vi.fn();
    let isAdded = false;
    watch(() => {
      if (!isAdded) watch(late);
      isAdded = true;
    });
    input("keydown");
    expect(late).not.toHaveBeenCalled();
    input("keydown");
    expect(late).toHaveBeenCalledOnce();
  });

  it("does no harm when stopped twice", () => {
    const listener = vi.fn();
    const stopFirst = watch(listener);
    watch(listener);
    stopFirst();
    stopFirst();
    input("wheel");
    expect(listener).toHaveBeenCalledOnce();
  });

  it("listens again after all have stopped", () => {
    watch(() => {})();
    const listener = vi.fn();
    watch(listener);
    input("touchmove");
    expect(listener).toHaveBeenCalledOnce();
  });
});
