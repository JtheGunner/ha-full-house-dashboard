import type { Locator } from "@playwright/test";

/** A card in Home Assistant's card picker; before 2026.12 it was no button with a name. */
export const pickable = (picker: Locator, name: string): Locator =>
  picker.locator(".card").filter({ has: picker.page().getByText(name, { exact: true }) });
