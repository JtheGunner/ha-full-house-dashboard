import { afterEach, describe, expect, it, vi } from "vitest";
import { find, mount } from "../../test/mount";
import type { FullHouseSlider } from "./slider";

async function slider(props: object = {}): Promise<{
  element: FullHouseSlider;
  track: HTMLElement;
  changes: number[];
}> {
  const element = await mount<FullHouseSlider>("fh-slider", {
    value: 50,
    label: "Light",
    ...props,
  });
  element.getBoundingClientRect = () => new DOMRect(100, 0, 200, 42);
  const track = find(element, ".track");
  track.setPointerCapture = () => undefined;
  const changes: number[] = [];
  element.addEventListener("fh-change", (event) =>
    changes.push((event as CustomEvent<{ value: number }>).detail.value),
  );
  return { element, track, changes };
}

const pointer = (type: string, clientX: number, extra: PointerEventInit = {}): PointerEvent =>
  new PointerEvent(type, { clientX, pointerId: 1, button: 0, ...extra });

const press = (track: HTMLElement, key: string): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", { key, cancelable: true });
  track.dispatchEvent(event);
  return event;
};

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("fh-slider", () => {
  it("shows the value while dragging and reports it once at the end", async () => {
    const { element, track, changes } = await slider();
    track.dispatchEvent(pointer("pointerdown", 200));
    track.dispatchEvent(pointer("pointermove", 250));
    await element.updateComplete;
    expect(track.getAttribute("aria-valuenow")).toBe("75");
    expect(changes).toEqual([]);
    track.dispatchEvent(pointer("pointerup", 260));
    expect(changes).toEqual([80]);
  });

  it("takes a tap as a value", async () => {
    const { track, changes } = await slider();
    track.dispatchEvent(pointer("pointerdown", 150));
    track.dispatchEvent(pointer("pointerup", 150));
    expect(changes).toEqual([25]);
  });

  it("stays within its range", async () => {
    const { track, changes } = await slider({ min: 1 });
    track.dispatchEvent(pointer("pointerdown", 150));
    track.dispatchEvent(pointer("pointerup", 20));
    track.dispatchEvent(pointer("pointerdown", 150));
    track.dispatchEvent(pointer("pointerup", 900));
    expect(changes).toEqual([1, 100]);
  });

  it("changes nothing when the browser takes the gesture over to scroll", async () => {
    const { element, track, changes } = await slider();
    track.dispatchEvent(pointer("pointerdown", 200));
    track.dispatchEvent(pointer("pointermove", 280));
    track.dispatchEvent(pointer("pointercancel", 280));
    track.dispatchEvent(pointer("pointerup", 280));
    await element.updateComplete;
    expect(changes).toEqual([]);
    expect(track.getAttribute("aria-valuenow")).toBe("50");
  });

  it("ignores other fingers and other mouse buttons", async () => {
    const { track, changes } = await slider();
    track.dispatchEvent(pointer("pointerdown", 200, { button: 2 }));
    track.dispatchEvent(pointer("pointerup", 200, { button: 2 }));
    track.dispatchEvent(pointer("pointerdown", 200));
    track.dispatchEvent(pointer("pointerup", 250, { pointerId: 2 }));
    expect(changes).toEqual([]);
  });

  it.each([
    ["ArrowRight", 51],
    ["ArrowDown", 49],
    ["PageUp", 60],
    ["PageDown", 40],
    ["Home", 0],
    ["End", 100],
  ])("moves with %s to %i", async (key, expected) => {
    const { track, changes } = await slider();
    expect(press(track, key).defaultPrevented).toBe(true);
    expect(changes).toEqual([expected]);
  });

  it("leaves other keys to the page", async () => {
    const { track, changes } = await slider();
    expect(press(track, "Tab").defaultPrevented).toBe(false);
    expect(changes).toEqual([]);
  });

  it("keeps the chosen value until the device reports one", async () => {
    const { element, track, changes } = await slider();
    press(track, "ArrowRight");
    press(track, "ArrowRight");
    await element.updateComplete;
    expect(changes).toEqual([51, 52]);
    expect(track.getAttribute("aria-valuenow")).toBe("52");
    element.value = 48;
    await element.updateComplete;
    expect(track.getAttribute("aria-valuenow")).toBe("48");
  });

  it("returns to the device's value when it refuses the new one", async () => {
    vi.useFakeTimers();
    const { element, track } = await slider();
    press(track, "End");
    await element.updateComplete;
    expect(track.getAttribute("aria-valuenow")).toBe("100");
    vi.advanceTimersByTime(10_000);
    await element.updateComplete;
    expect(track.getAttribute("aria-valuenow")).toBe("50");
  });

  it("does nothing once it is disabled, even with the focus or a finger on it", async () => {
    const { element, track, changes } = await slider();
    track.dispatchEvent(pointer("pointerdown", 200));
    track.dispatchEvent(pointer("pointermove", 250));
    element.disabled = true;
    await element.updateComplete;
    track.dispatchEvent(pointer("pointerup", 250));
    expect(press(track, "ArrowRight").defaultPrevented).toBe(false);
    expect(changes).toEqual([]);
  });

  it("tells screen readers what it is", async () => {
    const { element, track } = await slider({ unit: " %" });
    expect(track.getAttribute("role")).toBe("slider");
    expect(track.getAttribute("aria-label")).toBe("Light");
    expect(track.getAttribute("aria-valuetext")).toBe("50 %");
    press(track, "End");
    await element.updateComplete;
    expect(track.getAttribute("aria-valuetext")).toBe("100 %");
  });
});
