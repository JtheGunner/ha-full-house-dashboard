import type { Locator, Page } from "@playwright/test";

interface Finger {
  down: () => Promise<void>;
  up: () => Promise<void>;
  /** Moves it up by so many pixels, as for a scroll. */
  moveUp: (pixels: number) => Promise<void>;
  /**
   * Comes down and stays until it is a long press, which ends without a click. What the browser
   * sends then is sent from here: Chromium does it for a finger of a test on a Mac, but not on Linux.
   */
  longPress: () => Promise<void>;
  /** What is below it: the button or list, or what it says. */
  below: () => Promise<string>;
}

/** A real finger on the middle of an element. Unlike `tap`, it stays there until it is lifted. */
export async function fingerOn(page: Page, target: Locator): Promise<Finger> {
  await target.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await target.boundingBox())!;
  const point = { x: x + width / 2, y: y + height / 2 };
  const client = await page.context().newCDPSession(page);
  const send = async (
    type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel",
    at = point,
  ): Promise<void> => {
    const isDown = type === "touchStart" || type === "touchMove";
    const touchPoints = isDown ? [at] : [];
    await client.send("Input.dispatchTouchEvent", { type, touchPoints });
  };
  return {
    down: () => send("touchStart"),
    up: () => send("touchEnd"),
    moveUp: async (pixels) => {
      for (let moved = 10; moved <= pixels; moved += 10)
        await send("touchMove", { x: point.x, y: point.y - moved });
    },
    longPress: async () => {
      await send("touchStart");
      await page.waitForTimeout(600);
      await page.evaluate(({ x: clientX, y: clientY }) => {
        let target = document.elementFromPoint(clientX, clientY);
        for (let inner = target; inner;) {
          target = inner;
          const next: Element | null = inner.shadowRoot?.elementFromPoint(clientX, clientY) ?? null;
          inner = next === inner ? null : next;
        }
        const init = { bubbles: true, composed: true, cancelable: true, clientX, clientY };
        target?.dispatchEvent(new PointerEvent("contextmenu", init));
      }, point);
      await send("touchCancel");
    },
    below: () =>
      page.evaluate((at) => {
        const deepest = (root: Document | ShadowRoot): Element | null => {
          const found = root.elementFromPoint(at.x, at.y);
          const isInside = found?.shadowRoot && found.shadowRoot !== root;
          return (isInside && deepest(found.shadowRoot!)) || found;
        };
        // The icon of a button has a shadow root of its own.
        const buttonOf = (element: Element | null): Element | null => {
          if (!element) return null;
          const { host } = element.getRootNode() as ShadowRoot;
          return element.closest("button, select") ?? buttonOf(host ?? null);
        };
        const button = buttonOf(deepest(document));
        return button?.getAttribute("aria-label") ?? button?.textContent?.trim() ?? "";
      }, point),
  };
}

/**
 * How long a finger rests before it is lifted. Lifted while it moves, it gives a swing, and Chromium on
 * Linux takes the next tap only as the end of that swing: it makes no click of it.
 */
const REST_MS = 100;

/**
 * Moves a finger from the middle of an element by `x` and `y`, in small steps, and lets it rest there
 * before it is lifted, as a hand does that puts something down.
 */
export async function dragFinger(page: Page, from: Locator, x: number, y: number): Promise<void> {
  const box = (await from.boundingBox())!;
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const client = await page.context().newCDPSession(page);
  const touch = (
    type: "touchStart" | "touchMove" | "touchEnd",
    touchPoints: { x: number; y: number }[],
  ): Promise<unknown> => client.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [start]);
  for (let step = 1; step <= 10; step++) {
    await touch("touchMove", [{ x: start.x + (x * step) / 10, y: start.y + (y * step) / 10 }]);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(REST_MS);
  await touch("touchEnd", []);
  await client.detach();
}
