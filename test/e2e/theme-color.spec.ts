import type { Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { expect, test } from "./support/fixtures";

const LIGHT = "light.kitchen_ceiling";

/** The colour of the first light on the first lit room, as "r, g, b". */
const lightOf = (page: Page): Promise<string | undefined> =>
  page
    .locator("fh-room-card .surface.on")
    .first()
    .evaluate((tile) => /rgba\((\d+, \d+, \d+)/.exec(getComputedStyle(tile).backgroundImage)?.[1]);

/** What the profile page does when the user picks a theme. */
const chooseTheme = (page: Page, theme: string): Promise<void> =>
  page.evaluate((theme) => {
    const event = new CustomEvent("settheme", { detail: { theme } });
    document.querySelector("home-assistant")!.dispatchEvent(event);
  }, theme);

const strongest = (color: string | undefined): string => {
  const channels = (color ?? "").split(", ").map(Number);
  return ["red", "green", "blue"][channels.indexOf(Math.max(...channels))] ?? "none";
};

test("lit rooms take the colour of the theme and follow when another one is chosen", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await homeAssistant.call("call_service", {
    domain: "light",
    service: "turn_on",
    target: { entity_id: LIGHT },
  });
  await page.goto(`${dashboard}/home`);
  await chooseTheme(page, "Violet");
  await page.locator("fh-room-card .surface.on").first().waitFor();
  const byLamps = await lightOf(page);

  await press(page.getByRole("button", { name: "Open dashboard menu" }));
  await press(page.getByRole("menuitem", { name: "Edit dashboard" }));
  const dialog = page.locator("ha-dialog", { has: page.locator("fh-settings-editor") });
  await press(dialog.locator("fh-settings-editor ha-selector-boolean").first());
  await press(dialog.getByRole("button", { name: en.save, exact: true }));
  await expect(dialog).toBeHidden();

  await expect.poll(() => lightOf(page)).not.toBe(byLamps);
  await expect.poll(async () => strongest(await lightOf(page))).toBe("blue");
  await chooseTheme(page, "Red");
  await expect.poll(async () => strongest(await lightOf(page))).toBe("red");
  const saved = await homeAssistant.call<{ strategy: object }>("lovelace/config", {
    url_path: dashboard.slice(1),
  });
  expect(saved.strategy).toEqual({ type: "custom:full-house", theme_color: true });
});
