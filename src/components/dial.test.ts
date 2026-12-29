import { afterEach, describe, expect, it } from "vitest";
import { find, mount, textOf } from "../../test/mount";
import type { FullHouseDial } from "./dial";

/** 260 px wide, so that the ring has its centre at 130 / 130. */
async function dial(
  props: object = {},
): Promise<{ element: FullHouseDial; ring: Element; changes: number[] }> {
  const element = await mount<FullHouseDial>("fh-dial", {
    value: 21,
    min: 10,
    max: 30,
    step: 0.5,
    label: "Target",
    format: (value: number) => `${value}°`,
    ...props,
  });
  element.getBoundingClientRect = () => new DOMRect(0, 0, 260, 226);
  const ring = find<Element>(element, ".touch");
  ring.setPointerCapture = () => undefined;
  const changes: number[] = [];
  element.addEventListener("fh-change", (event) =>
    changes.push((event as CustomEvent<{ value: number }>).detail.value),
  );
  return { element, ring, changes };
}

const at = (type: string, clientX: number, clientY: number, extra = {}): PointerEvent =>
  new PointerEvent(type, { clientX, clientY, pointerId: 1, button: 0, ...extra });
const TOP: [number, number] = [130, 34];
const RIGHT: [number, number] = [226, 130];

afterEach(() => document.body.replaceChildren());

describe("fh-dial", () => {
  it("shows the value while turning and reports it once at the end", async () => {
    const { element, ring, changes } = await dial();
    ring.dispatchEvent(at("pointerdown", ...TOP));
    await element.updateComplete;
    expect(textOf(find(element, "output"))).toBe("20°");
    ring.dispatchEvent(at("pointermove", ...RIGHT));
    await element.updateComplete;
    expect(textOf(find(element, "output"))).toBe("26.5°");
    expect(changes).toEqual([]);
    ring.dispatchEvent(at("pointerup", ...RIGHT));
    expect(changes).toEqual([26.5]);
  });

  it("never jumps across the gap from one end to the other", async () => {
    const { ring, changes } = await dial();
    ring.dispatchEvent(at("pointerdown", 200, 200));
    ring.dispatchEvent(at("pointermove", 60, 200));
    ring.dispatchEvent(at("pointerup", 60, 200));
    expect(changes).toEqual([30]);
  });

  it("does nothing and shows no value while it is disabled", async () => {
    const { element, ring, changes } = await dial({ disabled: true });
    ring.dispatchEvent(at("pointerdown", ...TOP));
    ring.dispatchEvent(at("pointerup", ...TOP));
    ring.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    expect(changes).toEqual([]);
    expect(textOf(find(element, "output"))).toBe("–");
  });

  it("changes nothing when the browser takes the gesture over", async () => {
    const { element, ring, changes } = await dial();
    ring.dispatchEvent(at("pointerdown", ...TOP));
    ring.dispatchEvent(at("pointercancel", ...TOP));
    ring.dispatchEvent(at("pointerup", ...TOP));
    await element.updateComplete;
    expect(changes).toEqual([]);
    expect(textOf(find(element, "output"))).toBe("21°");
  });

  it("ignores other fingers and other mouse buttons", async () => {
    const { ring, changes } = await dial();
    ring.dispatchEvent(at("pointerdown", ...TOP, { button: 2 }));
    ring.dispatchEvent(at("pointerup", ...TOP, { button: 2 }));
    ring.dispatchEvent(at("pointerdown", ...TOP));
    ring.dispatchEvent(at("pointerup", ...TOP, { pointerId: 2 }));
    expect(changes).toEqual([]);
  });

  it.each([
    ["ArrowUp", 21.5],
    ["ArrowLeft", 20.5],
    ["PageUp", 23],
    ["Home", 10],
    ["End", 30],
  ])("moves with %s to %d", async (key, expected) => {
    const { ring, changes } = await dial();
    ring.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true }));
    expect(changes).toEqual([expected]);
  });

  it("tells screen readers what it is", async () => {
    const { ring } = await dial();
    expect(ring.getAttribute("role")).toBe("slider");
    expect(ring.getAttribute("aria-label")).toBe("Target");
    expect(ring.getAttribute("aria-valuetext")).toBe("21°");
  });
});
