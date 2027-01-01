import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LongPress } from "./long-press";

const HOLD_MS = 500;
const CLICK_MS = 400;

let button: HTMLButtonElement;
let elsewhere: HTMLElement;
let longPress: LongPress;
const open = vi.fn();
const tap = vi.fn();

function send(target: EventTarget, type: string, init: PointerEventInit = {}): Event {
  const event = new PointerEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    isPrimary: true,
    pointerId: 1,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}
const press = (init?: PointerEventInit): Event => send(button, "pointerdown", init);

beforeEach(() => {
  vi.useFakeTimers();
  longPress = new LongPress({ addController: vi.fn() });
  button = document.createElement("button");
  elsewhere = document.createElement("div");
  button.addEventListener("pointerdown", (event) => longPress.start(event, open));
  button.addEventListener("contextmenu", (event) => longPress.onContextMenu(event, open));
  for (const target of [button, elsewhere]) {
    target.addEventListener("click", tap);
    document.body.append(target);
  }
});
afterEach(() => {
  longPress.hostDisconnected();
  document.body.replaceChildren();
  open.mockReset();
  tap.mockReset();
  vi.useRealTimers();
});

describe("LongPress", () => {
  it("opens while the finger is still down, without a word of the browser", () => {
    press();
    vi.advanceTimersByTime(HOLD_MS - 1);
    expect(open).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(open).toHaveBeenCalledOnce();
  });

  it("leaves a short tap alone", () => {
    press();
    vi.advanceTimersByTime(100);
    send(button, "pointerup");
    send(button, "click");
    vi.advanceTimersByTime(HOLD_MS);
    expect(tap).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
  });

  it("hears the end of a tap whose button has gone meanwhile", () => {
    press();
    button.remove();
    send(button, "pointerup");
    vi.advanceTimersByTime(HOLD_MS);
    expect(open).not.toHaveBeenCalled();
  });

  it.each<[string, () => void]>([
    ["moves away", () => void send(window, "pointermove", { clientY: 11 })],
    ["scrolls", () => void send(button, "pointercancel")],
    ["gets company", () => void send(elsewhere, "pointerdown", { pointerId: 2, isPrimary: false })],
    ["leaves with the card", () => longPress.hostDisconnected()],
  ])("opens nothing when the finger %s", (_, happens) => {
    press();
    happens();
    vi.advanceTimersByTime(HOLD_MS);
    expect(open).not.toHaveBeenCalled();
  });

  it("opens nothing once the element has moved away from under the finger", () => {
    press();
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 60, 40, 40));
    vi.advanceTimersByTime(HOLD_MS);
    expect(open).not.toHaveBeenCalled();
  });

  it("allows for a finger that trembles", () => {
    press();
    send(window, "pointermove", { clientX: 6, clientY: 6 });
    vi.advanceTimersByTime(HOLD_MS);
    expect(open).toHaveBeenCalledOnce();
  });

  it("ignores the other buttons of the mouse", () => {
    press({ button: 2 });
    vi.advanceTimersByTime(HOLD_MS);
    expect(open).not.toHaveBeenCalled();
  });

  it("opens with a right click, each time", () => {
    for (const times of [1, 2]) {
      press({ button: 2 });
      expect(send(button, "contextmenu").defaultPrevented).toBe(true);
      expect(open).toHaveBeenCalledTimes(times);
    }
  });

  it.each([
    ["before", HOLD_MS - 50],
    ["after", HOLD_MS + 50],
  ])("opens once when the browser reports the press just %s", (_, reportedAt) => {
    press();
    vi.advanceTimersByTime(reportedAt);
    expect(send(button, "contextmenu").defaultPrevented).toBe(true);
    vi.advanceTimersByTime(HOLD_MS);
    expect(open).toHaveBeenCalledOnce();
  });

  it.each(["click", "contextmenu"])("keeps back the %s of lifting the finger, anywhere", (type) => {
    const heard = vi.fn();
    elsewhere.addEventListener(type, heard);
    press();
    vi.advanceTimersByTime(3 * HOLD_MS);
    send(button, "pointerup");
    expect(send(elsewhere, type).defaultPrevented).toBe(true);
    expect(heard).not.toHaveBeenCalled();
  });

  it("lets the next tap count, also right after", () => {
    press();
    vi.advanceTimersByTime(HOLD_MS);
    send(button, "pointerup");
    send(elsewhere, "pointerdown");
    send(elsewhere, "click");
    expect(tap).toHaveBeenCalledOnce();
  });

  it("lets a click of the keyboard count soon after", () => {
    press();
    vi.advanceTimersByTime(HOLD_MS);
    send(button, "pointerup");
    vi.advanceTimersByTime(CLICK_MS);
    send(elsewhere, "click");
    expect(tap).toHaveBeenCalledOnce();
  });
});
