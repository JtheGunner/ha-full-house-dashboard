import type { Page } from "@playwright/test";
import { TOP_BAR } from "./top-bar";

/** Colours may be rounded differently, at the edge of a star by two steps of 255. */
export const TOLERANCE = 2;
/**
 * For the lowest line of the bar in front of a picture. The bar ends there, in the middle of a pixel
 * of a picture that is enlarged, and the browser has nothing below to mix that pixel with; at a sharp
 * edge the line then differs by up to 27. Nothing is shifted while the bar is a whole number of
 * pixels high, as it is in these tests: all lines above are the same.
 */
export const LOWEST_LINE_TOLERANCE = 30;
const CLOCK_PX = 36;

/** Leaves room for the clock, as the app of a phone does, and hides what the bar holds. */
export async function prepareBar(page: Page): Promise<void> {
  await page.evaluate((height) => {
    document.documentElement.style.setProperty("--app-safe-area-inset-top", `${height}px`);
  }, CLOCK_PX);
  await page
    .locator(`${TOP_BAR} .toolbar`)
    .evaluate((toolbar) => (toolbar.style.visibility = "hidden"));
}

/** What is to be seen where the bar is. */
export async function pictureAtBar(page: Page): Promise<string> {
  const clip = (await page.locator(TOP_BAR).boundingBox())!;
  return (await page.screenshot({ clip, scale: "css" })).toString("base64");
}

/**
 * The colours of the first picture and their pixels, and how far a channel of the second is from it
 * at most: in all, and in each line.
 */
export const compare = (page: Page, ...pictures: [string, string]) =>
  page.evaluate(async (both) => {
    const read = async (data: string): Promise<ImageData> => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height);
    };
    const [{ data: first, width, height }, { data: second }] = [
      await read(both[0]),
      await read(both[1]),
    ];
    const lines = Array<number>(height).fill(first.length === second.length ? 0 : 255);
    const colors: Record<string, number> = {};
    for (let index = 0; index < first.length; index += 4) {
      const color = first.slice(index, index + 3).join();
      colors[color] = (colors[color] ?? 0) + 1;
      const line = Math.floor(index / 4 / width);
      for (let part = index; part < index + 3; part++)
        lines[line] = Math.max(lines[line]!, Math.abs(first[part]! - second[part]!));
    }
    return { difference: Math.max(...lines), lines, colors };
  }, pictures);

interface Seam {
  above: number;
  lowest: number;
}

/**
 * How far the bar is from the background behind it at most, in steps of 255 of a channel: in its
 * lowest line, and in all lines above.
 */
export async function seamAtBar(page: Page): Promise<Seam> {
  const bar = page.locator(TOP_BAR);
  const shown = await pictureAtBar(page);
  await bar.evaluate((element) => (element.style.visibility = "hidden"));
  try {
    const { lines } = await compare(page, shown, await pictureAtBar(page));
    return { above: Math.max(...lines.slice(0, -1)), lowest: lines.at(-1)! };
  } finally {
    await bar.evaluate((element) => (element.style.visibility = ""));
  }
}
