import type { Page } from "@playwright/test";
import { TOP_BAR } from "./top-bar";

/** Colours may be rounded differently, at the edge of a star by two steps of 255. */
export const TOLERANCE = 2;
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

export interface BarPicture {
  /**
   * Leaves the lowest line of the bar out. The bar ends there, in the middle of a pixel of a picture
   * that is enlarged, and the browser has nothing below to mix that pixel with. At a sharp edge the
   * line then differs by up to 18 of 255. Nothing is shifted: all lines above are the same, and with
   * a picture that is not enlarged the lowest one is, too.
   */
  isPhoto?: boolean;
}

/** What is to be seen where the bar is. */
export async function pictureAtBar(page: Page, { isPhoto }: BarPicture = {}): Promise<string> {
  const { height, ...place } = (await page.locator(TOP_BAR).boundingBox())!;
  const clip = { ...place, height: height - (isPhoto ? 1 : 0) };
  return (await page.screenshot({ clip, scale: "css" })).toString("base64");
}

/** The colours of the first picture and their pixels, and how far a channel of the second is from it at most. */
export const compare = (page: Page, ...pictures: [string, string]) =>
  page.evaluate(async (both) => {
    const read = async (data: string): Promise<Uint8ClampedArray> => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height).data;
    };
    const [first, second] = [await read(both[0]), await read(both[1])];
    let difference = first.length === second.length ? 0 : 255;
    const colors: Record<string, number> = {};
    for (let index = 0; index < first.length; index += 4) {
      const color = first.slice(index, index + 3).join();
      colors[color] = (colors[color] ?? 0) + 1;
      for (let part = index; part < index + 3; part++)
        difference = Math.max(difference, Math.abs(first[part]! - second[part]!));
    }
    return { difference, colors };
  }, pictures);

/** How far the bar is from the background behind it at most, in steps of 255 of a channel. */
export async function seamAtBar(page: Page, options?: BarPicture): Promise<number> {
  const bar = page.locator(TOP_BAR);
  const shown = await pictureAtBar(page, options);
  await bar.evaluate((element) => (element.style.visibility = "hidden"));
  try {
    const behind = await pictureAtBar(page, options);
    return (await compare(page, shown, behind)).difference;
  } finally {
    await bar.evaluate((element) => (element.style.visibility = ""));
  }
}
