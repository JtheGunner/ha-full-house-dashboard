import { expect, test } from "./support/fixtures";

test("the background fills the page beside the sidebar and stays while the page scrolls", async ({
  page,
  dashboard,
}) => {
  await page.goto(`${dashboard}/home`);
  await page.locator("fh-room-card").first().waitFor();
  const place = (): Promise<number[]> =>
    page.locator("hui-view-background").evaluate((element) => {
      const { left, right, bottom } = element.getBoundingClientRect();
      return [left, right, bottom].map(Math.round);
    });
  const content = await page.locator("hui-view-container").boundingBox();
  const { width, height } = page.viewportSize()!;
  await expect.poll(place).toEqual([Math.round(content!.x), width, height]);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect(await place()).toEqual([Math.round(content!.x), width, height]);
});
