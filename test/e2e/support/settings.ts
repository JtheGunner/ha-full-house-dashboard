import type { Locator } from "@playwright/test";
import type { Press } from "./fixtures";

/**
 * Opens a settings category in either layout: clicks its sidebar tab when the wide two-column
 * navigation is visible, or expands its `<details>` group in the narrow accordion layout.
 */
export async function openSettingsGroup(
  dialog: Locator,
  group: string,
  press: Press,
): Promise<Locator> {
  await dialog.locator("fh-settings-editor .layout").waitFor();
  const tab = dialog.locator(`[data-tab="${group}"]`);
  const section = dialog.locator(`[data-group="${group}"]`);
  if (await tab.isVisible()) {
    await press(tab);
    return section;
  }
  if (
    group !== "found" &&
    !(await section.evaluate((element) => element instanceof HTMLDetailsElement && element.open))
  )
    await press(section.locator("> summary"));
  return section;
}
