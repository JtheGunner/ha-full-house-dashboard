import { dashboardPath, saveDashboard } from "./support/dashboards";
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

test("the sun of the style sky lies behind no text", async ({ page, dashboard, homeAssistant }, {
  project,
}) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "sky" });
  for (const view of ["home", "room-wohnzimmer"]) {
    await page.goto(`${dashboard}/${view}`);
    await page.locator("fh-header-card .chip").first().waitFor();
    const sun = await page.locator("hui-view-background").evaluate((element) => {
      const style = getComputedStyle(document.documentElement);
      const [x, y] = style.getPropertyValue("--fh-place-sun").split(/ (?=\d+px$)/);
      const probe = document.createElement("div");
      const size = style.getPropertyValue("--fh-size-sun");
      probe.style.cssText = `position: absolute; left: ${x}; top: ${y}; width: ${size}; height: 0`;
      (element.shadowRoot ?? element).append(probe);
      const { left, top, width } = probe.getBoundingClientRect();
      probe.remove();
      return { left: left - width, right: left + width, top: top - width, bottom: top + width };
    });
    expect(sun.right - sun.left).toBeGreaterThan(20);
    const texts = page.locator("fh-header-card :is(h1, p, .chip), fh-room-card, fh-entity-card");
    for (const text of await texts.all()) {
      const box = await text.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const isBlock = element.matches("h1, p");
        return (isBlock ? range : element).getBoundingClientRect().toJSON() as DOMRect;
      });
      const isApart =
        box.right <= sun.left ||
        box.left >= sun.right ||
        box.bottom <= sun.top ||
        box.top >= sun.bottom;
      expect(isApart, `${await text.innerText()} lies on the sun`).toBe(true);
    }
  }
});
