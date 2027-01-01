import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TapGuard } from "./tap-guard";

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
