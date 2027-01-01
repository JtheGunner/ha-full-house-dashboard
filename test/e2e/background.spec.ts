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

test("the header of the style sky has the arrangement of the others", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  const widths: number[] = [];
  for (const style of ["lamplight", "sky"]) {
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
    await page.goto(`${dashboard}/home`);
    const header = page.locator("fh-header-card").first();
    await expect(header).toHaveAttribute("look", style);
    expect(await header.evaluate((card) => getComputedStyle(card, "::before").content)).toBe(
      "none",
    );
    widths.push(
      await header
        .locator(".top")
        .evaluate((top) => top.clientWidth - parseFloat(getComputedStyle(top).paddingRight)),
    );
  }
  expect(widths[1]).toBe(widths[0]);
});
