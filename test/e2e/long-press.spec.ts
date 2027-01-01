import type { Locator, Page } from "@playwright/test";
import { dashboardPath, savePlainDashboard } from "./support/dashboards";
import { fingerOn } from "./support/finger";
import { expect, test } from "./support/fixtures";
import { stateOf } from "./support/states";

const LIGHT = "light.living_ceiling";
/** Longer than a long press takes. */
const HOLD_MS = 900;

test.use({ hasTouch: true });

const dialogOn = (page: Page): Locator => page.getByRole("dialog");
const isOn = async (): Promise<boolean> => (await stateOf(LIGHT)).state === "on";

/** Open, and only once: a second time would lead back to the first. */
async function expectOnePopup(page: Page): Promise<void> {
  await expect(dialogOn(page)).toHaveCount(1);
  await expect(dialogOn(page)).toBeVisible();
  await expect(dialogOn(page).getByRole("button", { name: "Back" })).toHaveCount(0);
}

test.describe("the small button of a room tile", () => {
  let button: Locator;
  let wasOn: boolean;

  test.beforeEach(async ({ page, dashboard, homeAssistant }, { project }) => {
    await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
      ...Array.from({ length: 6 }, () => ({
        type: "custom:fh-room-card",
        room: "wohnzimmer",
        buttons: [LIGHT],
        grid_options: { columns: 12 },
      })),
    ]);
    await page.goto(`${dashboard}/plain`);
    button = page.locator("fh-room-card .device").first();
    await expect(button).toBeVisible();
    wasOn = await isOn();
  });
  test.afterEach(async ({ homeAssistant }) => {
    await homeAssistant.call("call_service", {
      domain: "light",
      service: wasOn ? "turn_on" : "turn_off",
      service_data: { entity_id: LIGHT },
    });
  });

  // The browser of the tests reports no `contextmenu` for it, and neither does Safari on a phone.
  test("opens its popup when a finger holds it", async ({ page }) => {
    const finger = await fingerOn(page, button);
    await finger.down();
    await page.waitForTimeout(HOLD_MS);
    await expectOnePopup(page);
    await finger.up();
    await page.waitForTimeout(500);
    await expectOnePopup(page);
    expect(await isOn()).toBe(wasOn);
  });

  test("opens its popup when the mouse holds it", async ({ page }) => {
    await button.hover();
    await page.mouse.down();
    await page.waitForTimeout(HOLD_MS);
    await expectOnePopup(page);
    await page.mouse.up();
    await page.waitForTimeout(500);
    await expectOnePopup(page);
    expect(await isOn()).toBe(wasOn);
  });

  test("opens its popup with a right click", async ({ page }) => {
    await button.click({ button: "right" });
    await expectOnePopup(page);
    expect(await isOn()).toBe(wasOn);
  });

  test("switches with a short tap", async ({ page }) => {
    await button.tap();
    await expect.poll(isOn).toBe(!wasOn);
    await page.waitForTimeout(HOLD_MS);
    await expect(dialogOn(page)).toHaveCount(0);
  });

  test("opens nothing when the finger scrolls", async ({ page }) => {
    const finger = await fingerOn(page, button);
    const top = async (): Promise<number> => (await button.boundingBox())!.y;
    const before = await top();
    await finger.down();
    await finger.moveUp(60);
    await page.waitForTimeout(HOLD_MS);
    await finger.up();
    expect(await top(), "the page has scrolled").toBeLessThan(before);
    await expect(dialogOn(page)).toHaveCount(0);
    expect(await isOn()).toBe(wasOn);
  });
});
