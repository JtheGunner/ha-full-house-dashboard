import type { Locator, Page } from "@playwright/test";
import { dashboardPath, savePlainDashboard } from "./support/dashboards";
import { fingerOn } from "./support/finger";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

/** Two tiles of the same size, one above the other, each with one device. */
const DEVICES = ["media_player.living_tv", "media_player.living_speaker"];

test.use({ hasTouch: true });

const iconsOn = (page: Page): Locator => page.locator("fh-room-card .icons button");

test.beforeEach(async ({ page, dashboard, homeAssistant }, { project }) => {
  const cards = DEVICES.map((entity) => ({
    type: "custom:fh-room-card",
    room: "wohnzimmer",
    buttons: [entity],
  }));
  await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
    { type: "vertical-stack", cards },
  ]);
  await page.goto(`${dashboard}/plain`);
  await expect(iconsOn(page)).toHaveCount(2);
  await watchLayout(page);
  await page.evaluate(() => {
    const asked = (event: Event): void => void (window.longPresses ??= []).push(event);
    window.addEventListener("contextmenu", asked, { capture: true });
  });
});

/** Returns for each long press the page saw whether its own menu is kept away. */
async function hold(page: Page, target: Locator): Promise<boolean[]> {
  await (await fingerOn(page, target)).longPress();
  await page.waitForTimeout(500);
  return page.evaluate(() => (window.longPresses ?? []).map((event) => event.defaultPrevented));
}

test("a long press on a small icon opens what it began on", async ({ page }) => {
  expect(await hold(page, iconsOn(page).first())).toEqual([true]);
  await expect(page.getByRole("dialog", { name: /^Fernseher/ })).toBeVisible();
});

test("a long press opens nothing that has moved below the finger", async ({ page }) => {
  const first = iconsOn(page).first();
  const finger = await fingerOn(page, first);
  expect(await finger.below()).toMatch(/^Fernseher/);
  await page
    .locator("fh-room-card")
    .first()
    .evaluate((card) => {
      const goes = (): void => void (card.style.display = "none");
      window.addEventListener("pointerdown", goes, { once: true });
    });
  expect(await hold(page, first)).toEqual([true]);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // Else the test would prove nothing.
  expect(await finger.below()).toMatch(/^Lautsprecher/);
});

test("the right button of the mouse opens it as well", async ({ page }) => {
  await iconsOn(page).last().click({ button: "right" });
  await expect(page.getByRole("dialog", { name: /^Lautsprecher/ })).toBeVisible();
});

declare global {
  interface Window {
    longPresses?: Event[];
  }
}
