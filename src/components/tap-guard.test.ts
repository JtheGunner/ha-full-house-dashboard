import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { guardTaps, TapGuard } from "./tap-guard";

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

describe("guardTaps", () => {
  // Once for the page, as in the dashboard.
  beforeAll(() => guardTaps());

  const pressed = vi.fn();
  const on = (target: HTMLElement, types: string[], init: PointerEventInit = {}): void => {
    for (const type of types)
      target.dispatchEvent(
        new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, ...init }),
      );
  };
  const TAP = ["pointerdown", "pointerup", "click"];

  /** A card with one button, which has two parts. */
  function addCard(tag: string): HTMLElement {
    const card = document.createElement(tag);
    const button = document.createElement("button");
    button.append(document.createElement("span"), document.createElement("b"));
    button.addEventListener("click", () => pressed(tag));
    card.attachShadow({ mode: "open" }).append(button);
    document.body.append(card);
    return button;
  }
  let first: HTMLElement;
  let second: HTMLElement;
  beforeEach(() => {
    first = addCard("fh-first");
    second = addCard("fh-second");
  });
  afterEach(() => pressed.mockReset());

  it("lets a tap through that ends on its button, also on another part of it", () => {
    on(first.querySelector("span")!, ["pointerdown"]);
    on(first.querySelector("b")!, ["pointerup", "click"]);
    expect(pressed.mock.calls).toEqual([["fh-first"]]);
  });

  it("keeps back a tap on a button that has moved below the finger, and only that one", () => {
    for (const began of [first, document.body]) {
      on(began, ["pointerdown", "pointerup"]);
      on(second, ["click"]);
    }
    expect(pressed).not.toHaveBeenCalled();
    on(second, TAP);
    expect(pressed.mock.calls).toEqual([["fh-second"]]);
  });

  it("keeps back what opens a list of the browser, which does not wait for the click", () => {
    const select = document.createElement("select");
    second.after(select);
    const opened = vi.fn((event: Event) => event.defaultPrevented);
    select.addEventListener("mousedown", opened);
    on(first, ["pointerdown", "pointerup"]);
    on(select, ["mousedown", "click"]);
    expect(opened).not.toHaveBeenCalled();
    on(select, ["pointerdown", "pointerup", "mousedown", "click"]);
    // A mouse is still down then.
    on(select, ["pointerdown", "mousedown", "pointerup", "click"]);
    expect(opened.mock.results.map(({ value }) => value as boolean)).toEqual([false, false]);
  });

  it("lets a long press count only on what it began on", () => {
    const opened = vi.fn();
    for (const button of [first, second]) button.addEventListener("contextmenu", opened);
    const menuOn = (button: HTMLElement): boolean => {
      const event = new MouseEvent("contextmenu", {
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      button.dispatchEvent(event);
      return event.defaultPrevented;
    };
    on(first, ["pointerdown"]);
    expect(menuOn(second), "the menu of the browser stays away, too").toBe(true);
    expect(opened).not.toHaveBeenCalled();
    menuOn(first);
    on(first, ["pointerup"]);
    expect(menuOn(second), "some systems send it only when the finger is lifted").toBe(true);
    // The key for the menu has nothing to do with a finger.
    vi.advanceTimersByTime(1000);
    menuOn(second);
    expect(opened).toHaveBeenCalledTimes(2);
  });

  it("leaves Home Assistant and the cards of others alone", () => {
    const other = addCard("ha-other");
    on(first, ["pointerdown", "pointerup"]);
    on(other, ["click"]);
    expect(pressed.mock.calls).toEqual([["ha-other"]]);
  });

  it("lets the keyboard through, also after a tap or a swipe", () => {
    on(second, ["click"]);
    on(first, ["pointerdown", "pointercancel"]);
    on(second, ["click"]);
    on(first, ["pointerdown", "pointerup"]);
    vi.advanceTimersByTime(500);
    on(second, ["click"]);
    expect(pressed).toHaveBeenCalledTimes(3);
  });

  it("counts a press for one click only, not for one that a script makes after it", () => {
    on(first, TAP);
    on(second, ["click"]);
    expect(pressed.mock.calls).toEqual([["fh-first"], ["fh-second"]]);
  });

  it("follows the first of two fingers, which makes the click", () => {
    const one = { pointerId: 1, isPrimary: true };
    const other = { pointerId: 2, isPrimary: false };
    on(first, ["pointerdown"], one);
    on(second, ["pointerdown", "pointerup"], other);
    on(first, ["pointerup", "click"], one);
    expect(pressed.mock.calls).toEqual([["fh-first"]]);
  });
});
