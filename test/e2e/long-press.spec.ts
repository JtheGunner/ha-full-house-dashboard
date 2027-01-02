import type { Locator, Page } from "@playwright/test";
import { dashboardPath, savePlainDashboard } from "./support/dashboards";
import { fingerOn } from "./support/finger";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { stateOf } from "./support/states";

/** Two tiles of the same size, one above the other, each with one device. */
const DEVICES = ["media_player.living_tv", "media_player.living_speaker"];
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

test.describe("a long press that the browser reports as well", () => {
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
});

declare global {
  interface Window {
    longPresses?: Event[];
  }
}
