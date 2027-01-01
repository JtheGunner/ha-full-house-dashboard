import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { guardButtons, TapGuard } from "./tap-guard";

let openSince: number;
let host: HTMLElement;
let content: HTMLElement;
const onTap = vi.fn();

/** An event of a device that is slow to hand it on, or one that a script made without a time. */
function send(type: string, timeStamp?: number): void {
  const event = new PointerEvent(type, { bubbles: true, composed: true, cancelable: true });
  if (timeStamp !== undefined) Object.defineProperty(event, "timeStamp", { value: timeStamp });
  content.dispatchEvent(event);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.advanceTimersByTime(10_000);
  openSince = -Infinity;
  host = document.createElement("div");
  content = document.createElement("button");
  host.append(content);
  document.body.append(host);
  const { onClick } = new TapGuard(host, () => openSince);
  host.addEventListener("click", onClick, onClick);
  content.addEventListener("click", onTap);
});
afterEach(() => {
  document.body.replaceChildren();
  onTap.mockReset();
  vi.useRealTimers();
});

describe("TapGuard", () => {
  it("is tested with one clock for events and the page", () => {
    expect(new Event("click").timeStamp).toBe(performance.now());
    vi.advanceTimersByTime(500);
    expect(new Event("click").timeStamp).toBe(performance.now());
  });

  it("goes by when the finger came down, not by when the page heard of it", () => {
    const pressedAt = performance.now();
    vi.advanceTimersByTime(80);
    openSince = performance.now();
    vi.advanceTimersByTime(20);
    send("pointerdown", pressedAt);
    send("pointerup");
    send("click");
    expect(onTap).not.toHaveBeenCalled();
    send("pointerdown");
    send("pointerup");
    send("click");
    expect(onTap).toHaveBeenCalledOnce();
  });

  it("keeps back a click from before the content was there that arrives late", () => {
    const clickedAt = performance.now();
    vi.advanceTimersByTime(80);
    openSince = performance.now();
    vi.advanceTimersByTime(20);
    send("click", clickedAt);
    expect(onTap).not.toHaveBeenCalled();
  });

  it("takes events without a time as happening now", () => {
    openSince = performance.now();
    vi.advanceTimersByTime(20);
    send("pointerdown", 0);
    send("pointerup", 0);
    send("click", 0);
    expect(onTap).toHaveBeenCalledOnce();

    send("pointerdown", 0);
    vi.advanceTimersByTime(20);
    openSince = performance.now();
    vi.advanceTimersByTime(20);
    send("pointerup", 0);
    send("click", 0);
    expect(onTap).toHaveBeenCalledOnce();
  });
});

describe("guardButtons", () => {
  let list: HTMLElement;
  let first: HTMLElement;
  let second: HTMLElement;
  const pressed = vi.fn();
  const on = (target: HTMLElement, ...types: string[]): void => {
    for (const type of types)
      target.dispatchEvent(
        new PointerEvent(type, { bubbles: true, composed: true, cancelable: true }),
      );
  };

  beforeEach(() => {
    list = document.createElement("div");
    // As in a card, whose buttons the outside sees as the card itself.
    const root = list.attachShadow({ mode: "open" });
    const addButton = (name: string): HTMLElement => {
      const button = document.createElement("button");
      button.append(document.createElement("span"), document.createElement("b"));
      button.addEventListener("click", () => pressed(name));
      root.append(button);
      return button;
    };
    [first, second] = [addButton("first"), addButton("second")];
    guardButtons(list);
    document.body.append(list);
  });
  afterEach(() => pressed.mockReset());

  it("lets a tap through that ends on its button, also on another part of it", () => {
    on(first.querySelector("span")!, "pointerdown");
    on(first.querySelector("b")!, "pointerup", "click");
    expect(pressed.mock.calls).toEqual([["first"]]);
  });

  it("keeps back a tap on a button that has moved below the finger, and only that one", () => {
    on(first, "pointerdown", "pointerup");
    on(second, "click");
    on(list, "pointerdown", "pointerup");
    on(second, "click");
    expect(pressed).not.toHaveBeenCalled();
    on(second, "pointerdown", "pointerup", "click");
    expect(pressed.mock.calls).toEqual([["second"]]);
  });

  it("lets the keyboard through, also after a tap or a swipe", () => {
    on(second, "click");
    on(first, "pointerdown", "pointercancel");
    on(second, "click");
    on(first, "pointerdown", "pointerup");
    vi.advanceTimersByTime(500);
    on(second, "click");
    expect(pressed).toHaveBeenCalledTimes(3);
  });
});
