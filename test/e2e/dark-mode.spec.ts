import type { Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const TOLERANCE_PX = 1;

const modeOf = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.documentElement.dataset.fhMode);
/** The colour Home Assistant itself gives the page; only the chosen theme has these. */
const themeBackground = (page: Page): Promise<string> =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--primary-background-color"),
  );
const chooseTheme = (client: HomeAssistantClient, value: object): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "theme", value });

// The choice belongs to the user, so every other test would see it, too.
test.afterEach(async ({ homeAssistant }) => {
  await chooseTheme(homeAssistant, { theme: "" });
});

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  test(`the chip switches between light and dark for good in the style ${style}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
    await chooseTheme(homeAssistant, { theme: "Forest", dark: false });
    await page.goto(`${dashboard}/home`);
    const toDark = page.getByRole("button", { name: en.switch_to_dark });
    const toLight = page.getByRole("button", { name: en.switch_to_light });
    await expect(toDark).toBeVisible();
    await expect.poll(() => themeBackground(page)).toBe("#eef5e9");
    await page.evaluate(() => Object.assign(window, { isSamePage: true }));

    const layout = await watchLayout(page);
    await press(toDark);
    await expect(toLight).toBeVisible();
    const shifts = await layout.finish();
    expect(shifts.length).toBeGreaterThan(0);
    const moved = shifts.filter(
      ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
    );
    expect(moved, "cards that moved while the mode changed").toEqual([]);
    await expect.poll(() => modeOf(page)).toBe("dark");
    await expect.poll(() => themeBackground(page)).toBe("#10210f");
    expect(await page.evaluate(() => "isSamePage" in window)).toBe(true);

    await page.reload();
    await expect(toLight).toBeVisible();
    await expect.poll(() => modeOf(page)).toBe("dark");
    await expect.poll(() => themeBackground(page)).toBe("#10210f");

    await press(toLight);
    await expect(toDark).toBeVisible();
    await expect.poll(() => modeOf(page)).toBe("light");
    await expect.poll(() => themeBackground(page)).toBe("#eef5e9");
  });
