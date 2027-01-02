import type { Locator, Page } from "@playwright/test";
import { en } from "../../../src/core/locales/en";
import { expect, type Press } from "./fixtures";
import { openSettingsGroup } from "./settings";

/** Opens the settings behind the gear and in them the list of all pages. */
export async function openPages(page: Page, press: Press): Promise<Locator> {
  await press(page.getByRole("button", { name: en.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: en.dashboard_settings });
  await openSettingsGroup(dialog, "pages", press);
  await expect(dialog.locator("[data-group=pages] li").first()).toBeVisible();
  return dialog;
}

/** The rows of all pages, in the order they stand in. */
export const pageRows = (dialog: Locator): Locator => dialog.locator("[data-group=pages] li");

/** The name of each row. */
export const namesOf = (dialog: Locator): Locator =>
  dialog.locator("[data-group=pages] li .row > .grow");

/** Opens the row of a page and returns the field for its name. */
export async function nameField(dialog: Locator, press: Press, name: string): Promise<Locator> {
  await press(dialog.getByRole("button", { name: `${en.edit}: ${name}`, exact: true }));
  const field = dialog.locator("[data-group=pages] li .form").getByRole("textbox").first();
  await expect(field).toBeVisible();
  return field;
}

export async function save(dialog: Locator, press: Press): Promise<void> {
  await press(dialog.getByRole("button", { name: en.save, exact: true }));
  await expect(dialog).toBeHidden();
}

/** An entry of the bar at the bottom. */
export const entryOf = (page: Page, name: string): Locator =>
  page
    .getByRole("navigation", { name: en.pages })
    .getByRole("button", { name: new RegExp(`^${name}`) });
