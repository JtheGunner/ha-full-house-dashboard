import { expect, type Page } from "@playwright/test";
import type { HomeAssistantClient } from "./client";
import { DAY_SUMS, ENERGY_PREFS, holdAnswers } from "./history";
import { watchLayout, type Shift } from "./layout";

/** The integration of the invented home that tells of the meter, the roof and the prices. */
const SUPPLIER = "full_house_demo_energy";

/** Without it, nothing but devices measures something, and whether that is shown is a question. */
export const WITHOUT_SUPPLIER = { [SUPPLIER]: "leave_out" } as const;

/** The settings for a page of only what devices measure, which the user has accepted. */
export const ONLY_DEVICES = { fields: { energy: "show" }, sources: WITHOUT_SUPPLIER } as const;

/**
 * As `ENERGY_SOURCES` in `const.py` of the invented home. Never what was there before a test: one that
 * was broken off can have left nothing, and that would be put back for all that follow.
 */
const SOURCES = [
  {
    type: "grid",
    stat_energy_from: "sensor.grid_import",
    stat_energy_to: "sensor.grid_export",
    stat_cost: `${SUPPLIER}:cost`,
    stat_rate: "sensor.grid_power",
    // Home Assistant asks for it before 2026.12, and drops it since.
    cost_adjustment_day: 0,
  },
  { type: "solar", stat_energy_from: "sensor.roof_energy", stat_rate: "sensor.roof_power" },
];

/** Runs `use` while nothing is set up on the energy page of Home Assistant. */
export async function withoutEnergySources(
  client: HomeAssistantClient,
  use: () => Promise<void>,
): Promise<void> {
  await client.call("energy/save_prefs", { energy_sources: [] });
  try {
    await use();
  } finally {
    await client.call("energy/save_prefs", { energy_sources: SOURCES });
  }
}

/** What the home used, and what devices measured, before the day on which Home Assistant started. */
export const USED = ["13.5", "13.1", "13.4", "16.4", "14.3", "13.5"];
export const MEASURED = ["5.7", "4.5", "5.6", "5.9", "5.1", "5.5"];

/** As in `configuration.yaml`. */
const TIME_ZONE = "Europe/Zurich";
const DAY_MS = 24 * 60 * 60_000;
const dayAtHome = (date: Date): number =>
  Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date)) / DAY_MS;

/**
 * The six days before today as they have to be written, in any language. Once it is past midnight,
 * the first is gone, and of the day on which Home Assistant started nothing but a number is known.
 */
export function daysBefore(values: string[]): RegExp[] {
  const passed = dayAtHome(new Date()) - dayAtHome(new Date(process.env.E2E_STARTED!));
  return [
    ...values.slice(passed).map((value) => new RegExp(`^\\s*${value.replace(".", "[.,]")}(?!\\d)`)),
    ...Array<RegExp>(passed).fill(/^\s*\d/),
  ];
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
export async function movedByAnswers(page: Page, url: string, first: RegExp): Promise<Shift[]> {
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
