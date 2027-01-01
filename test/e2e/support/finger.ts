import type { Locator, Page } from "@playwright/test";

interface Finger {
  down: () => Promise<void>;
  up: () => Promise<void>;
  /** What is below it: the button or list, or what it says. */
  below: () => Promise<string>;
}

/** A real finger on the middle of an element. Unlike `tap`, it stays there until it is lifted. */
export async function fingerOn(page: Page, target: Locator): Promise<Finger> {
  await target.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await target.boundingBox())!;
  const point = { x: x + width / 2, y: y + height / 2 };
  const client = await page.context().newCDPSession(page);
  const send = async (type: "touchStart" | "touchEnd"): Promise<void> => {
    const touchPoints = type === "touchEnd" ? [] : [point];
    await client.send("Input.dispatchTouchEvent", { type, touchPoints });
  };
  return {
    down: () => send("touchStart"),
    up: () => send("touchEnd"),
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

/** Moves a finger from the middle of an element by `x` and `y`, in small steps, as a hand does. */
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
  await touch("touchEnd", []);
}
