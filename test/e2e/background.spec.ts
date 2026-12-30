import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { TOP_BAR } from "./support/top-bar";

test("the background fills the page beside the sidebar and stays while the page scrolls", async ({
  page,
  dashboard,
}) => {
  await page.goto(`${dashboard}/home`);
  await page.locator("fh-room-card").first().waitFor();
  const place = (): Promise<number[]> =>
    page.locator("hui-view-background").evaluate((element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      return [left, top, right, bottom].map(Math.round);
    });
  const content = await page.locator("hui-view-container").boundingBox();
  const { width, height } = page.viewportSize()!;
  // Also behind the bar at the top, see top-bar.spec.ts.
  await expect.poll(place).toEqual([Math.round(content!.x), 0, width, height]);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect(await place()).toEqual([Math.round(content!.x), 0, width, height]);
});

test("the sun of the style sky lies behind no text and leaves with the title", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "sky" });
  for (const view of ["home", "room-wohnzimmer"]) {
    await page.goto(`${dashboard}/${view}`);
    const header = page.locator("fh-header-card").first();
    await header.locator(".chip").first().waitFor();
    // The sun is drawn by the card itself, in the middle of a square with its light around it.
    const sunOf = () =>
      header.evaluate((element) => {
        const { left, right, top } = element.getBoundingClientRect();
        const style = getComputedStyle(element, "::before");
        const [size, end, above] = [style.width, style.right, style.top].map(parseFloat);
        const [x, y] = [right - end! - size! / 2, top + above! + size! / 2];
        return { left, x, y, reach: size! / 2, radius: size! / 2 / 1.9 };
      });
    // Home Assistant moves a new view into place.
    let last = NaN;
    await expect
      .poll(async () => {
        const [before, now] = [last, (await sunOf()).y];
        last = now;
        return now - before;
      })
      .toBe(0);
    const { x, y, radius, reach } = await sunOf();
    expect(radius).toBeGreaterThan(15);
    const bar = await page
      .locator(TOP_BAR)
      .evaluate((element) => element.getBoundingClientRect().bottom);
    expect(y - reach, "the bar at the top cuts the light").toBeGreaterThanOrEqual(bar);
    const texts = page.locator(
      "fh-header-card :is(h1, .date, .chip), hui-heading-card, fh-room-card, fh-entity-card",
    );
    for (const text of await texts.all()) {
      const box = await text.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const isBlock = element.matches("h1, .date");
        return (isBlock ? range : element).getBoundingClientRect().toJSON() as DOMRect;
      });
      const isApart =
        box.right <= x - radius ||
        box.left >= x + radius ||
        box.bottom <= y - radius ||
        box.top >= y + radius;
      expect(isApart, `${await text.innerText()} lies on the sun`).toBe(true);
    }
    const isWiderThanPage = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(isWiderThanPage, "the light makes the page scroll sideways").toBe(false);
    expect(x + reach).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.evaluate(() => window.scrollTo(0, 100));
    const scrolled = await page.evaluate(() => window.scrollY);
    expect(scrolled).toBeGreaterThan(0);
    await expect.poll(async () => Math.abs((await sunOf()).y - (y - scrolled))).toBeLessThan(1);
  }
});
