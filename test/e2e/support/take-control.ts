import type { Page } from "@playwright/test";
import { en } from "../../../src/core/locales/en";
import { expect, type Press } from "./fixtures";

/** Through Home Assistant's own menu and dialogs. */
export async function takeControl(page: Page, press: Press): Promise<void> {
  await press(page.getByRole("button", { name: "Open dashboard menu" }));
  await press(page.getByRole("menuitem", { name: "Edit dashboard" }));
  await press(
    page
      .locator("ha-dialog", { has: page.locator("fh-settings-editor") })
      .getByRole("button", { name: "Menu" }),
  );
  await press(page.getByRole("menuitem", { name: "Take control" }));
  const confirm = page
    .locator("hui-dialog-save-config")
    .getByRole("button", { name: "Take control" });
  await press(confirm);
  await expect(confirm).toBeHidden();
  // Home Assistant is in edit mode now, where the gear would have no use.
  await expect(page.locator("fh-header-card").first()).toBeVisible();
  await expect(page.getByRole("button", { name: en.dashboard_settings })).toHaveCount(0);
  await press(page.locator("hui-root").getByRole("button", { name: "Done", exact: true }));
}
