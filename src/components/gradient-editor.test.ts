import { afterEach, describe, expect, it } from "vitest";
import { find, findAll, mount, textOf } from "../../test/mount";
import {
  backgroundProblem,
  type ColorsBackground,
  MAX_COLORS,
  readStops,
} from "../core/background";
import { adaptStops } from "../core/background-legible";
import { surfacesOf } from "../core/background-paint";
import type { Rgb } from "../core/color";
import { GRADIENT_TEMPLATES, type GradientEditor } from "./gradient-editor";

const BLACK_TO_WHITE = ["#000000 0", "#ffffff 100"];
const THREE = ["#ff0000 0", "#00ff00 50", "#0000ff 100"];

interface Setup {
  element: GradientEditor;
  values: ColorsBackground[];
  /** The colours of the last event. */
  colors: () => string[] | undefined;
}

type Parent = "answers" | "is silent";

/** By default inside a parent that hands every change back, as an equal but new object. */
async function editor(
  value: ColorsBackground | string[],
  { parent = "answers", direction = "ltr" }: { parent?: Parent; direction?: string } = {},
): Promise<Setup> {
  const element = await mount<GradientEditor>("fh-gradient-editor", {
    hass: { language: "en", states: {} },
    value: Array.isArray(value) ? { colors: value } : value,
  });
  element.style.direction = direction;
  element.requestUpdate();
  await element.updateComplete;
  const track = find(element, ".track");
  track.getBoundingClientRect = () => new DOMRect(100, 0, 200, 44);
  track.setPointerCapture = () => undefined;
  const values: ColorsBackground[] = [];
  element.addEventListener("gradient-changed", (event) => {
    const { value: next } = (event as CustomEvent<{ value: ColorsBackground }>).detail;
    values.push(next);
    if (parent === "answers") element.value = structuredClone(next);
  });
  return { element, values, colors: () => values.at(-1)?.colors };
}

/** Where a place is on the screen, on a bar from 100 to 300. */
const xOf = (place: number): number => 100 + place * 2;

function pointer(target: Element, type: string, place: number, extra: PointerEventInit = {}): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      clientX: xOf(place),
      pointerId: 1,
      button: 0,
      bubbles: true,
      ...extra,
    }),
  );
}

function press(target: Element, key: string, extra: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...extra });
  target.dispatchEvent(event);
  return event;
}

async function type(element: GradientEditor, field: HTMLInputElement, text: string): Promise<void> {
  field.value = text;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  await element.updateComplete;
}

const points = (element: Element): HTMLElement[] => findAll(element, ".point");
const placesOf = (element: Element): (string | null)[] =>
  points(element).map((point) => point.getAttribute("aria-valuenow"));
const hexFields = (element: Element): HTMLInputElement[] => findAll(element, "input.hex");
const placeFields = (element: Element): HTMLInputElement[] => findAll(element, "input.place");
const pickers = (element: Element): HTMLInputElement[] => findAll(element, "input[type=color]");
const removeButtons = (element: Element): HTMLElement[] => findAll(element, "button.remove");
const angleField = (element: Element): HTMLInputElement | null =>
  element.shadowRoot!.querySelector<HTMLInputElement>("input.angle");

/** What says why the text of a field does not count. */
const reasonOf = (element: Element, field: HTMLElement): string =>
  textOf(find(element, `#${field.getAttribute("aria-describedby")}`));

async function leave(element: GradientEditor, field: HTMLElement): Promise<void> {
  field.dispatchEvent(new FocusEvent("blur"));
  await element.updateComplete;
}

function button(element: Element, name: string): HTMLButtonElement {
  const found = findAll<HTMLButtonElement>(element, "button").find(
    (item) => (item.getAttribute("aria-label") ?? textOf(item)) === name,
  );
  if (!found) throw new Error(`No button ${name}`);
  return found;
}

function tapBar(element: Element, place: number): void {
  const bar = find(element, ".bar");
  pointer(bar, "pointerdown", place);
  pointer(bar, "pointerup", place);
}

afterEach(() => document.body.replaceChildren());

describe("the bar", () => {
  it("adds a point where the bar is tapped, in the colour that is there", async () => {
    const { element, colors } = await editor(BLACK_TO_WHITE);
    tapBar(element, 50);
    expect(colors()).toEqual(["#000000 0", "#808080 50", "#ffffff 100"]);
    await element.updateComplete;
    await Promise.resolve();
    expect(element.shadowRoot!.activeElement?.getAttribute("aria-valuenow")).toBe("50");
  });

  it("adds a point beyond the last one in the colour of the last one", async () => {
    const { element, colors } = await editor(["#ff0000 20", "#0000ff 60"]);
    tapBar(element, 5);
    tapBar(element, 90);
    expect(colors()).toEqual(["#ff0000 5", "#ff0000 20", "#0000ff 60", "#0000ff 90"]);
  });

  it("adds nothing when a finger only passes over the bar", async () => {
    const { element, values } = await editor(BLACK_TO_WHITE);
    const bar = find(element, ".bar");
    pointer(bar, "pointerdown", 30);
    pointer(bar, "pointermove", 60);
    pointer(bar, "pointerup", 60);
    pointer(bar, "pointerdown", 30);
    pointer(bar, "pointercancel", 30);
    pointer(bar, "pointerup", 30);
    pointer(bar, "pointerdown", 30, { button: 2 });
    pointer(bar, "pointerup", 30, { button: 2 });
    expect(values).toEqual([]);
  });

  it("moves a point with the pointer and lets it pass another", async () => {
    const { element, colors } = await editor(THREE);
    pointer(points(element)[0]!, "pointerdown", 0);
    pointer(points(element)[0]!, "pointermove", 70);
    pointer(points(element)[0]!, "pointerup", 70);
    expect(colors()).toEqual(["#00ff00 50", "#ff0000 70", "#0000ff 100"]);
  });

  it("follows the finger with one event per change", async () => {
    const { element, values } = await editor(BLACK_TO_WHITE);
    const point = points(element)[0]!;
    pointer(point, "pointerdown", 0);
    for (const place of [1, 20, 20, 40]) pointer(point, "pointermove", place);
    pointer(point, "pointerup", 40);
    expect(values.map(({ colors }) => colors[0])).toEqual(["#000000 20", "#000000 40"]);
  });

  it("does not jump when a point is taken beside its middle", async () => {
    const { element, colors } = await editor(["#000000 50", "#ffffff 100"]);
    const point = points(element)[0]!;
    pointer(point, "pointerdown", 55);
    pointer(point, "pointermove", 65);
    expect(colors()).toEqual(["#000000 60", "#ffffff 100"]);
  });

  it.each(["answers", "is silent"] as const)(
    "keeps point, selection and focus in a drag while the parent %s",
    async (parent) => {
      const { element, colors } = await editor(THREE, { parent });
      const point = points(element)[0]!;
      const track = find(element, ".track");
      point.focus();
      pointer(point, "pointerdown", 0);
      for (const place of [30, 50, 70, 120]) {
        // Captured, so the events arrive at the track.
        pointer(track, "pointermove", place);
        await element.updateComplete;
        expect(points(element)[0]).toBe(point);
        expect(point.isConnected).toBe(true);
        expect(element.shadowRoot!.activeElement).toBe(point);
        expect(point.classList.contains("selected")).toBe(true);
        expect(point.getAttribute("aria-valuenow")).toBe(String(Math.min(100, place)));
      }
      pointer(track, "pointermove", 60);
      pointer(track, "pointerup", 60);
      expect(colors()).toEqual(["#00ff00 50", "#ff0000 60", "#0000ff 100"]);
    },
  );

  it("keeps both points at the same place", async () => {
    const { element, colors } = await editor(THREE);
    const [first] = points(element);
    pointer(first!, "pointerdown", 0);
    pointer(first!, "pointermove", 50);
    pointer(first!, "pointerup", 50);
    expect(colors()).toEqual(["#ff0000 50", "#00ff00 50", "#0000ff 100"]);
  });

  it("keeps the side from which a point came to the place of another", async () => {
    const { element, colors } = await editor(["#ff0000 49", "#00ff00 50"]);
    const [first] = points(element);
    press(first!, "ArrowRight");
    expect(colors()).toEqual(["#ff0000 50", "#00ff00 50"]);
    press(first!, "ArrowRight");
    press(first!, "ArrowLeft");
    expect(colors()).toEqual(["#00ff00 50", "#ff0000 50"]);
  });

  it("goes back when the browser takes the gesture over to scroll", async () => {
    const { element, colors } = await editor(THREE);
    const track = find(element, ".track");
    pointer(points(element)[0]!, "pointerdown", 0);
    pointer(track, "pointermove", 70);
    pointer(track, "pointercancel", 70);
    pointer(track, "pointermove", 90);
    expect(colors()).toEqual(THREE);
  });

  it("adds nothing when the finger leaves the bar downwards before it is lifted", async () => {
    const { element, values } = await editor(BLACK_TO_WHITE);
    const bar = find(element, ".bar");
    pointer(bar, "pointerdown", 30, { clientY: 20 });
    pointer(bar, "pointerup", 30, { clientY: 90 });
    pointer(bar, "pointerdown", 30, { clientY: 20 });
    pointer(bar, "pointermove", 30, { clientY: 90 });
    pointer(bar, "pointerup", 30, { clientY: 20 });
    expect(values).toEqual([]);
    pointer(bar, "pointerdown", 30, { clientY: 20 });
    pointer(bar, "pointerup", 30, { clientY: 23 });
    expect(values).toHaveLength(1);
  });

  it.each<[string, (element: GradientEditor) => void]>([
    ["a point is removed", (element) => button(element, "Remove colour 2").click()],
    ["the held point is removed", (element) => press(points(element)[0]!, "Delete")],
    ["a template is chosen", (element) => button(element, "Template 1").click()],
    ["a colour is added", (element) => button(element, "Add colour").click()],
    ["the shape changes", (element) => button(element, "Radial").click()],
  ])("brings nothing back when %s in a drag that is then cancelled", async (_, act) => {
    const { element, values } = await editor(THREE);
    const track = find(element, ".track");
    pointer(points(element)[0]!, "pointerdown", 0);
    pointer(track, "pointermove", 20);
    await element.updateComplete;
    act(element);
    await element.updateComplete;
    const [count, colors] = [values.length, values.at(-1)!.colors];
    pointer(track, "pointermove", 70);
    pointer(track, "pointercancel", 70);
    await element.updateComplete;
    expect(values).toHaveLength(count);
    expect(points(element)).toHaveLength(colors.length);
  });

  it("keeps its points when the template that is shown is chosen again in a drag", async () => {
    const { element } = await editor(GRADIENT_TEMPLATES[0]!);
    pointer(points(element)[0]!, "pointerdown", 0);
    button(element, "Template 1").click();
    pointer(find(element, ".track"), "pointercancel", 0);
    await element.updateComplete;
    expect(points(element)).toHaveLength(3);
  });

  it("ends the drag when the capture of the pointer is lost", async () => {
    const { element, values } = await editor(THREE);
    const track = find(element, ".track");
    pointer(points(element)[0]!, "pointerdown", 0);
    pointer(track, "pointermove", 20);
    pointer(track, "lostpointercapture", 20);
    pointer(track, "pointermove", 90);
    expect(values).toHaveLength(1);
  });

  it("ignores a second finger and other mouse buttons", async () => {
    const { element, values, colors } = await editor(THREE);
    const [first, second] = points(element);
    pointer(first!, "pointerdown", 0, { button: 2 });
    pointer(first!, "pointermove", 20, { button: 2 });
    expect(values).toEqual([]);
    pointer(first!, "pointerdown", 0);
    pointer(second!, "pointerdown", 50, { pointerId: 2 });
    pointer(second!, "pointermove", 80, { pointerId: 2 });
    expect(values).toEqual([]);
    pointer(first!, "pointermove", 20);
    expect(colors()).toEqual(["#ff0000 20", "#00ff00 50", "#0000ff 100"]);
  });

  it("puts the point that is chosen above those beside it", async () => {
    const { element } = await editor(["#ff0000 50", "#00ff00 50"]);
    hexFields(element)[0]!.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    await element.updateComplete;
    expect(points(element).map((point) => point.classList.contains("selected"))).toEqual([
      true,
      false,
    ]);
  });

  it("shows the colours as they were chosen, along the bar for every shape", async () => {
    const { element } = await editor({ colors: BLACK_TO_WHITE, shape: "radial" });
    const style = find(element, ".bar").getAttribute("style")!;
    expect(style).toContain("linear-gradient(to right, #000000 ");
    expect(style).toContain("#ffffff ");
  });

  it("runs from right to left where the language does", async () => {
    const { element, colors } = await editor(BLACK_TO_WHITE, { direction: "rtl" });
    expect(find(element, ".bar").getAttribute("style")).toContain("linear-gradient(to left, ");
    tapBar(element, 25);
    expect(colors()![1]).toBe("#bfbfbf 75");
    press(points(element)[0]!, "ArrowLeft");
    expect(colors()![0]).toBe("#000000 1");
    pointer(points(element)[0]!, "pointerdown", 99);
    pointer(points(element)[0]!, "pointermove", 89);
    expect(colors()![0]).toBe("#000000 11");
  });
});

describe("the keyboard", () => {
  it("moves with the arrow keys by 1 %, with shift by 10 %, and stays within 0 and 100", async () => {
    const { element, values, colors } = await editor(["#000000 95", "#ffffff 100"]);
    const [point] = points(element);
    expect(press(point!, "ArrowRight").defaultPrevented).toBe(true);
    expect(colors()![0]).toBe("#000000 96");
    press(point!, "ArrowDown");
    expect(colors()![0]).toBe("#000000 95");
    press(point!, "ArrowUp", { shiftKey: true });
    expect(colors()).toEqual(["#000000 100", "#ffffff 100"]);
    const count = values.length;
    press(point!, "ArrowRight");
    expect(values).toHaveLength(count);
    press(point!, "ArrowLeft", { shiftKey: true });
    expect(colors()![0]).toBe("#000000 90");
    press(point!, "Home");
    expect(colors()![0]).toBe("#000000 0");
    press(point!, "ArrowLeft", { shiftKey: true });
    expect(colors()![0]).toBe("#000000 0");
    press(point!, "End");
    expect(colors()![0]).toBe("#000000 100");
  });

  it("keeps the focus on a point that passes another", async () => {
    const { element } = await editor(["#ff0000 45", "#00ff00 50"]);
    const [first] = points(element);
    first!.focus();
    press(first!, "ArrowRight", { shiftKey: true });
    await element.updateComplete;
    expect(element.shadowRoot!.activeElement).toBe(first);
    expect(placesOf(element)).toEqual(["55", "50"]);
  });

  it("leaves other keys and shortcuts of the browser alone", async () => {
    const { element, values } = await editor(THREE);
    const [first] = points(element);
    expect(press(first!, "Tab").defaultPrevented).toBe(false);
    expect(press(first!, "ArrowRight", { altKey: true }).defaultPrevented).toBe(false);
    expect(press(first!, "Delete", { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(values).toEqual([]);
  });

  it("removes with Delete in a text field only what is in it", async () => {
    const { element, values } = await editor(THREE);
    expect(press(hexFields(element)[0]!, "Delete").defaultPrevented).toBe(false);
    expect(values).toEqual([]);
  });
});

describe("adding and removing", () => {
  it("removes a point with its button and with Delete, but not the last one", async () => {
    const { element, values, colors } = await editor(THREE);
    button(element, "Remove colour 2").click();
    expect(colors()).toEqual(["#ff0000 0", "#0000ff 100"]);
    await element.updateComplete;
    press(points(element)[0]!, "Delete");
    expect(colors()).toEqual(["#0000ff 100"]);
    await element.updateComplete;
    expect(removeButtons(element)[0]!.getAttribute("aria-disabled")).toBe("true");
    removeButtons(element)[0]!.click();
    press(points(element)[0]!, "Delete");
    expect(values).toHaveLength(2);
  });

  it("keeps the focus beside what was removed", async () => {
    const { element } = await editor(THREE);
    points(element)[2]!.focus();
    press(points(element)[2]!, "Delete");
    await element.updateComplete;
    await Promise.resolve();
    expect(element.shadowRoot!.activeElement).toBe(points(element)[1]);
    removeButtons(element)[0]!.focus();
    removeButtons(element)[0]!.click();
    await element.updateComplete;
    await Promise.resolve();
    expect(element.shadowRoot!.activeElement).toBe(removeButtons(element)[0]);
  });

  it("adds a colour with the button, where there is most space", async () => {
    const { element, colors } = await editor(["#000000 0", "#404040 20", "#ffffff 100"]);
    button(element, "Add colour").click();
    expect(colors()).toEqual(["#000000 0", "#404040 20", "#a0a0a0 60", "#ffffff 100"]);
    await element.updateComplete;
    expect(textOf(find(element, ".announcement"))).toBe("Colour 3: #a0a0a0");
  });

  it("adds no ninth colour", async () => {
    const seven = Array.from({ length: 7 }, (_, index) => `#00000${index} ${index * 10}`);
    const { element, values, colors } = await editor(seven);
    tapBar(element, 95);
    expect(colors()).toHaveLength(8);
    await element.updateComplete;
    tapBar(element, 65);
    const add = button(element, "Add colour");
    expect(add.getAttribute("aria-disabled")).toBe("true");
    expect(reasonOf(element, add)).toBe("A gradient has at most eight colours.");
    add.click();
    expect(values).toHaveLength(1);
  });

  it("allows as many colours as the configuration", () => {
    const sky = (count: number): object => ({ sky: { colors: Array(count).fill("#fff") } });
    expect(MAX_COLORS).toBe(8);
    expect(backgroundProblem(sky(MAX_COLORS))).toBeUndefined();
    expect(backgroundProblem(sky(MAX_COLORS + 1))).toBeDefined();
  });

  it("shows one colour as a plain area, moves its point and takes a second one", async () => {
    const { element, colors } = await editor(["#2a7b9b"]);
    const area = find(element, ".bar").getAttribute("style")!;
    expect(area.match(/#[\da-f]{6}/g)).toEqual(["#2a7b9b", "#2a7b9b"]);
    press(points(element)[0]!, "ArrowRight");
    expect(colors()).toEqual(["#2a7b9b 1"]);
    await element.updateComplete;
    expect(
      find(element, ".bar")
        .getAttribute("style")!
        .match(/#[\da-f]{6}/g),
    ).toHaveLength(2);
    button(element, "Add colour").click();
    expect(colors()).toEqual(["#2a7b9b 1", "#2a7b9b 100"]);
  });
});

describe("the fields", () => {
  it("takes a typed colour only when it is one", async () => {
    const { element, values, colors } = await editor(THREE);
    const [field] = hexFields(element);
    await type(element, field!, "#2A7B");
    expect(values).toEqual([]);
    // The rest may follow, so nothing is wrong yet.
    expect(field!.getAttribute("aria-invalid")).toBe("false");
    await leave(element, field!);
    expect(field!.value).toBe("#2A7B");
    expect(field!.getAttribute("aria-invalid")).toBe("true");
    expect(reasonOf(element, field!)).toBe("Write a colour such as #2a7b9b or 42, 123, 155.");
    await type(element, field!, "#2A7B9B");
    expect(colors()).toEqual(["#2a7b9b 0", "#00ff00 50", "#0000ff 100"]);
    expect(field!.getAttribute("aria-invalid")).toBe("false");
    expect(field!.hasAttribute("aria-describedby")).toBe(false);
  });

  it.each(["300, 0, 0", "0, 0, 256", "300", "#fff 50", "#ggg", "blue", "#1234567", "1, 2, 3, 4"])(
    "refuses %s at once, as the configuration would, and keeps the text",
    async (text) => {
      const { element, values } = await editor(THREE);
      const [field] = hexFields(element);
      await type(element, field!, text);
      expect(values).toEqual([]);
      expect(field!.value).toBe(text);
      expect(field!.getAttribute("aria-invalid")).toBe("true");
      expect(reasonOf(element, field!)).toBe("Write a colour such as #2a7b9b or 42, 123, 155.");
      await leave(element, field!);
      expect(field!.value).toBe(text);
      expect(field!.getAttribute("aria-invalid")).toBe("true");
    },
  );

  it("marks nothing while a valid text is typed letter by letter", async () => {
    const { element, values } = await editor(THREE);
    for (const [field, text] of [
      [hexFields(element)[0]!, "#2a7b9b"],
      [hexFields(element)[1]!, "42, 123, 155"],
      [placeFields(element)[0]!, "62,5"],
      [placeFields(element)[1]!, "7.25"],
      [angleField(element)!, "-45,5"],
    ] as const)
      for (let length = 0; length <= text.length; length += 1) {
        await type(element, field, text.slice(0, length));
        expect(field.getAttribute("aria-invalid"), text.slice(0, length)).toBe("false");
      }
    expect(values.at(-1)).toEqual({
      colors: ["#2a7b9b 7.25", "#2a7b9b 62.5", "#0000ff 100"],
      angle: -45.5,
    });
  });

  it.each([
    ["#abc", "#aabbcc"],
    ["42, 123, 155", "#2a7b9b"],
  ])("takes %s and rewrites it only when the field is left", async (text, hex) => {
    const { element, colors } = await editor(THREE);
    const [field] = hexFields(element);
    await type(element, field!, text);
    expect(colors()![0]).toBe(`${hex} 0`);
    expect(field!.value).toBe(text);
    field!.dispatchEvent(new FocusEvent("blur"));
    await element.updateComplete;
    expect(field!.value).toBe(hex);
  });

  it("says why a text does not count only after the click with which its field was left", async () => {
    const { element } = await editor(BLACK_TO_WHITE);
    const [field] = hexFields(element);
    await type(element, field!, "#12");
    const add = button(element, "Add colour");
    const mouse = (name: string): boolean =>
      add.dispatchEvent(new MouseEvent(name, { bubbles: true, composed: true }));
    mouse("mousedown");
    await leave(element, field!);
    expect(field!.getAttribute("aria-invalid")).toBe("false");
    mouse("mouseup");
    await element.updateComplete;
    expect(field!.getAttribute("aria-invalid")).toBe("false");
    add.click();
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
    expect(points(element)).toHaveLength(3);
    expect(field!.getAttribute("aria-invalid")).toBe("true");
    expect(reasonOf(element, field!)).toContain("#2a7b9b");
  });

  it("takes a colour from the picker, also in place of an invalid text", async () => {
    const { element, colors } = await editor(THREE);
    await type(element, hexFields(element)[1]!, "green");
    await type(element, pickers(element)[1]!, "#123456");
    expect(colors()![1]).toBe("#123456 50");
    expect(hexFields(element)[1]!.value).toBe("#123456");
    expect(hexFields(element)[1]!.getAttribute("aria-invalid")).toBe("false");
  });

  it("takes a typed place within 0 and 100", async () => {
    const { element, values, colors } = await editor(THREE);
    const [field] = placeFields(element);
    for (const text of ["", "150", "-1", "x"]) {
      await type(element, field!, text);
      await leave(element, field!);
      expect(field!.value).toBe(text);
      expect(field!.getAttribute("aria-invalid")).toBe("true");
      expect(reasonOf(element, field!)).toBe("Write a number from 0 to 100.");
    }
    expect(values).toEqual([]);
    await type(element, field!, "62,5");
    expect(colors()).toEqual(["#00ff00 50", "#ff0000 62.5", "#0000ff 100"]);
    // The row stays under the finger.
    expect(placeFields(element)[0]).toBe(field);
  });

  it("has an angle for a linear gradient only", async () => {
    const { element, values } = await editor({ colors: BLACK_TO_WHITE, angle: 90 });
    expect(angleField(element)!.value).toBe("90");
    button(element, "Radial").click();
    expect(values.at(-1)).toEqual({ colors: BLACK_TO_WHITE, shape: "radial" });
    await element.updateComplete;
    expect(angleField(element)).toBeNull();
    expect(button(element, "Radial").getAttribute("aria-pressed")).toBe("true");
    button(element, "Linear").click();
    expect(values.at(-1)).toEqual({ colors: BLACK_TO_WHITE, angle: 90 });
  });

  it("leaves out what is the default", async () => {
    const { element, values } = await editor({
      colors: BLACK_TO_WHITE,
      shape: "linear",
      angle: 90,
    });
    await type(element, angleField(element)!, "180");
    expect(values.at(-1)).toEqual({ colors: BLACK_TO_WHITE });
    expect(Object.keys(values.at(-1)!)).toEqual(["colors"]);
  });

  it("takes an angle only when it is a number", async () => {
    const { element, values } = await editor(BLACK_TO_WHITE);
    const field = angleField(element)!;
    await type(element, field, "-");
    await leave(element, field);
    expect(values).toEqual([]);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(reasonOf(element, field)).toBe("Write a number such as 90.");
    await type(element, field, "-45");
    expect(values.at(-1)!.angle).toBe(-45);
  });

  it("keeps a text being typed while the parent hands the value back", async () => {
    const { element } = await editor(THREE);
    const [field] = hexFields(element);
    field!.focus();
    await type(element, field!, "1, 2, 3");
    await type(element, field!, "1, 2, 3,");
    expect(hexFields(element)[0]).toBe(field);
    expect(field!.value).toBe("1, 2, 3,");
    expect(element.shadowRoot!.activeElement).toBe(field);
  });
});

describe("the value", () => {
  it("shows another value from outside and forgets what was typed", async () => {
    const { element, colors } = await editor(THREE);
    await type(element, hexFields(element)[0]!, "#12");
    element.value = { colors: ["#123456", "#654321", "#abcdef"], shape: "radial" };
    await element.updateComplete;
    expect(hexFields(element).map(({ value }) => value)).toEqual(["#123456", "#654321", "#abcdef"]);
    expect(placesOf(element)).toEqual(["0", "50", "100"]);
    expect(angleField(element)).toBeNull();
    press(points(element)[2]!, "ArrowLeft");
    expect(colors()).toEqual(["#123456 0", "#654321 50", "#abcdef 99"]);
  });

  it("goes back when the parent refuses a change", async () => {
    const { element } = await editor(BLACK_TO_WHITE, { parent: "is silent" });
    press(points(element)[0]!, "End");
    element.value = { colors: BLACK_TO_WHITE };
    await element.updateComplete;
    expect(placesOf(element)).toEqual(["0", "100"]);
  });

  it("tells nothing by itself and changes nothing in the object it was given", async () => {
    const value = Object.freeze({ colors: Object.freeze([...THREE]) as string[] });
    const { element, values } = await editor(value);
    expect(values).toEqual([]);
    press(points(element)[0]!, "ArrowRight");
    expect(value.colors).toEqual(THREE);
  });
});

describe("the templates", () => {
  it("replaces the colours with a template", async () => {
    const { element, values } = await editor({ colors: THREE, shape: "radial" });
    const template = button(element, "Template 2");
    template.click();
    expect(values.at(-1)).toEqual({ colors: GRADIENT_TEMPLATES[1]!.colors, shape: "radial" });
    await element.updateComplete;
    expect(template.getAttribute("aria-pressed")).toBe("true");
    expect(button(element, "Template 1").getAttribute("aria-pressed")).toBe("false");
    expect(points(element)).toHaveLength(GRADIENT_TEMPLATES[1]!.colors.length);
  });

  const adapted = (colors: string[], mode: "light" | "dark"): ReturnType<typeof readStops> =>
    adaptStops(readStops(colors), surfacesOf("sky", mode, {}, false));
  const [bright, dark, both] = [0, 2, 4].map((start) =>
    GRADIENT_TEMPLATES.slice(start, start + 2).map(({ colors }) => colors),
  );

  it("are six, each written with its places", () => {
    expect(GRADIENT_TEMPLATES).toHaveLength(6);
    for (const { colors } of GRADIENT_TEMPLATES) {
      expect(backgroundProblem({ sky: { colors } })).toBeUndefined();
      for (const color of colors) expect(color).toMatch(/^#[\da-f]{6} \d+$/);
    }
  });

  it("are legible as they are, the first two in the light, the next two in the dark", () => {
    for (const colors of bright!) expect(adapted(colors, "light")).toEqual(readStops(colors));
    for (const colors of dark!) expect(adapted(colors, "dark")).toEqual(readStops(colors));
  });

  it("keep a colour in both modes, the last two", () => {
    const colorfulness = ([r, g, b]: Rgb): number => Math.max(r, g, b) - Math.min(r, g, b);
    for (const colors of both!) {
      expect(adapted(colors, "light")).toEqual(readStops(colors));
      for (const { color } of adapted(colors, "dark"))
        expect(colorfulness(color)).toBeGreaterThan(15);
    }
  });
});

describe("a screen reader", () => {
  it("names every point for a screen reader", async () => {
    const { element } = await editor(["#ff0000 0", "#00ff00 62.5"]);
    const [first, second] = points(element);
    expect(first!.getAttribute("role")).toBe("slider");
    expect(first!.getAttribute("tabindex")).toBe("0");
    expect(first!.getAttribute("aria-label")).toBe("Colour 1: #ff0000");
    expect(second!.getAttribute("aria-label")).toBe("Colour 2: #00ff00");
    expect(second!.getAttribute("aria-valuemin")).toBe("0");
    expect(second!.getAttribute("aria-valuemax")).toBe("100");
    expect(second!.getAttribute("aria-valuenow")).toBe("62.5");
    expect(second!.getAttribute("aria-valuetext")).toBe("62.5%");
  });

  it("gets a name for every field and button", async () => {
    const { element } = await editor(BLACK_TO_WHITE);
    expect(
      [pickers(element), hexFields(element), placeFields(element), removeButtons(element)].map(
        (fields) => fields[1]!.getAttribute("aria-label"),
      ),
    ).toEqual([
      "Choose colour 2",
      "Colour 2 as text",
      "Place of colour 2 in percent",
      "Remove colour 2",
    ]);
    for (const group of findAll(element, "[role=group]"))
      expect(group.getAttribute("aria-label")).not.toBe("");
    expect(textOf(angleField(element)!.closest("label")!)).toBe("Angle °");
  });
});
