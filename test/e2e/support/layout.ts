import type { Page } from "@playwright/test";

/** How far a card was away from where it had been, at most, in pixels. */
export interface Shift {
  card: string;
  position: number;
  height: number;
}

interface LayoutWatch {
  shifts: Shift[];
  stop: () => void;
}

declare global {
  interface Window {
    layoutWatch?: LayoutWatch;
  }
}

const STILL_MS = 500;

/**
 * Waits until fonts and cards are there and stand still, then measures every card of the page in
 * each frame, so that a jump that is over after a moment counts, too. `parts` are measured as well
 * inside of the cards.
 */
export async function watchLayout(
  page: Page,
  parts = "",
): Promise<{ finish: () => Promise<Shift[]> }> {
  await page.evaluate(
    async ([stillMs, parts]) => {
      const findCards = (root: ParentNode): HTMLElement[] =>
        [...root.querySelectorAll<HTMLElement>("*")].flatMap((element) => [
          ...(/^fh-.*-card$/.test(element.localName) || (parts && element.matches(parts))
            ? [element]
            : []),
          ...(element.shadowRoot ? findCards(element.shadowRoot) : []),
        ]);
      const nextFrame = (): Promise<unknown> => new Promise(requestAnimationFrame);
      const measure = (cards: HTMLElement[]) => cards.map((card) => card.getBoundingClientRect());
      const describe = (cards: HTMLElement[]): string =>
        JSON.stringify(measure(cards).map(({ x, y, width, height }) => [x, y, width, height]));

      await document.fonts.ready;
      let cards = findCards(document);
      let last = describe(cards);
      let since = performance.now();
      while (cards.length === 0 || performance.now() - since < stillMs) {
        await nextFrame();
        cards = findCards(document);
        const now = describe(cards);
        if (now !== last) since = performance.now();
        last = now;
      }

      const before = measure(cards);
      const shifts = cards.map((card) => {
        const text = ((card.shadowRoot ?? card).textContent ?? "").replace(/\s+/g, " ").trim();
        return { card: `${card.localName}: ${text.slice(0, 40)}`, position: 0, height: 0 };
      });
      let isWatching = true;
      const compare = (): void => {
        measure(cards).forEach(({ x, y, height }, index) => {
          const [shift, start] = [shifts[index]!, before[index]!];
          const distance = Math.max(Math.abs(x - start.x), Math.abs(y - start.y));
          shift.position = Math.max(shift.position, distance);
          shift.height = Math.max(shift.height, Math.abs(height - start.height));
        });
        if (isWatching) requestAnimationFrame(compare);
      };
      requestAnimationFrame(compare);
      window.layoutWatch = { shifts, stop: () => (isWatching = false) };
    },
    [STILL_MS, parts] as const,
  );

  return {
    /** Keeps watching until every transition is over; the longest on a card takes 0.3 seconds. */
    finish: async () => {
      await page.waitForTimeout(STILL_MS);
      return page.evaluate(() => {
        const watch = window.layoutWatch!;
        watch.stop();
        return watch.shifts;
      });
    },
  };
}
