import type { Locator, Page } from "@playwright/test";

interface Finger {
  down: () => Promise<void>;
  up: () => Promise<void>;
  /** Moves it up by so many pixels, as for a scroll. */
  moveUp: (pixels: number) => Promise<void>;
  /** What is below it: the button or list, or what it says. */
  below: () => Promise<string>;
}

/** A real finger on the middle of an element. Unlike `tap`, it stays there until it is lifted. */
export async function fingerOn(page: Page, target: Locator): Promise<Finger> {
  await target.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await target.boundingBox())!;
  const point = { x: x + width / 2, y: y + height / 2 };
  const client = await page.context().newCDPSession(page);
  const send = async (type: "touchStart" | "touchMove" | "touchEnd", at = point): Promise<void> => {
    const touchPoints = type === "touchEnd" ? [] : [at];
    await client.send("Input.dispatchTouchEvent", { type, touchPoints });
  };
  return {
    down: () => send("touchStart"),
    up: () => send("touchEnd"),
    moveUp: async (pixels) => {
      for (let moved = 10; moved <= pixels; moved += 10)
        await send("touchMove", { x: point.x, y: point.y - moved });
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
