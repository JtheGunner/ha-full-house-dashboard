import { expect, type Page } from "@playwright/test";
import type { HomeAssistantClient } from "./client";
import { DAY_SUMS, ENERGY_PREFS, holdAnswers } from "./history";
import { watchLayout, type Shift } from "./layout";

/** The integration of the invented home that tells of the meter, the roof and the prices. */
const SUPPLIER = "full_house_demo_energy";

/** Without it, nothing but devices measures something, and whether that is shown is a question. */
export const WITHOUT_SUPPLIER = { [SUPPLIER]: "leave_out" };

/** The settings for a page of only what devices measure, which the user has accepted. */
export const ONLY_DEVICES = { fields: { energy: "show" }, sources: WITHOUT_SUPPLIER };

/** Runs `use` while nothing is set up on the energy page of Home Assistant. */
export async function withoutEnergySources(
  client: HomeAssistantClient,
  use: () => Promise<void>,
): Promise<void> {
  const { energy_sources } = await client.call<{ energy_sources: object[] }>("energy/get_prefs");
  await client.call("energy/save_prefs", { energy_sources: [] });
  try {
    await use();
  } finally {
    await client.call("energy/save_prefs", { energy_sources });
  }
}

/** All that is drawn inside of the page and could be pushed by what arrives late. */
const PARTS = "h2, .surface, .part, .large, .bars, .bars li, .surface > li";
const TOLERANCE_PX = 1;
/** Long enough to draw the page with the first answer and still without the second. */
const BETWEEN_MS = 500;

/**
 * Opens the page of energy and holds back the preferences and then the sums of the days. Returns
 * what moved while they arrived; `first` is the value of the first day.
 */
export async function movedByAnswers(
  page: Page,
  url: string,
  first: string | RegExp,
): Promise<Shift[]> {
  const days = page.locator("fh-energy-page-card .bars li");
  const unknown = Array<RegExp>(7).fill(/^\s*–/);
  const answers = await holdAnswers(page, ENERGY_PREFS, DAY_SUMS);
  await page.goto(url);
  await expect(days).toHaveText(unknown);
  const layout = await watchLayout(page, PARTS);
  answers.release(ENERGY_PREFS);
  await page.waitForTimeout(BETWEEN_MS);
  await expect(days).toHaveText(unknown);
  answers.release(DAY_SUMS);
  await expect(days.first()).toContainText(first);
  const shifts = await layout.finish();
  // More than the cards themselves: the parts were measured.
  expect(shifts.length).toBeGreaterThan(20);
  return shifts.filter(({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX);
}
