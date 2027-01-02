import type { Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { expect, test } from "./support/fixtures";
import { openSettingsGroup } from "./support/settings";

const LIGHT = "light.kitchen_ceiling";

/** The colour of the first light on the first lit room, as "r, g, b". */
const lightOf = (page: Page): Promise<string | undefined> =>
  page
    .locator("fh-room-card .surface.on")
    .first()
    .evaluate((tile) => /rgba\((\d+, \d+, \d+)/.exec(getComputedStyle(tile).backgroundImage)?.[1]);

/**
 * Where the profile page stores the choice; open pages follow at once. It belongs to the user, so
 * every other test would see it, too.
 */
const chooseTheme = (client: HomeAssistantClient, theme: string): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "theme", value: { theme } });

const strongest = (color: string | undefined): string => {
  const channels = (color ?? "").split(", ").map(Number);
  return ["red", "green", "blue"][channels.indexOf(Math.max(...channels))] ?? "none";
};

test.afterEach(async ({ homeAssistant }) => {
  await chooseTheme(homeAssistant, "");
});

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
  await chooseTheme(homeAssistant, "Violet");
  await page.goto(`${dashboard}/home`);
  await page.locator("fh-room-card .surface.on").first().waitFor();
  const byLamps = await lightOf(page);

  await press(page.getByRole("button", { name: "Open dashboard menu" }));
  await press(page.getByRole("menuitem", { name: "Edit dashboard" }));
  const dialog = page.locator("ha-dialog", { has: page.locator("fh-settings-editor") });
  const look = await openSettingsGroup(dialog, "style_and_background", press);
  await press(look.locator("ha-selector-boolean").first());
  await press(dialog.getByRole("button", { name: en.save, exact: true }));
  await expect(dialog).toBeHidden();

  await expect.poll(() => lightOf(page)).not.toBe(byLamps);
  await expect.poll(async () => strongest(await lightOf(page))).toBe("blue");
  await chooseTheme(homeAssistant, "Red");
  await expect.poll(async () => strongest(await lightOf(page))).toBe("red");
  const saved = await homeAssistant.call<{ strategy: object }>("lovelace/config", {
    url_path: dashboard.slice(1),
  });
  expect(saved.strategy).toEqual({ type: "custom:full-house", theme_color: true });
});
