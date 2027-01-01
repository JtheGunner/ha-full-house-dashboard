import type { Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const BATTERY = "sensor.a_plant_battery";
const LOW = "4";
const FULL = "80";
const TOLERANCE_PX = 1;
const CHIP_HEIGHT_PX = 44;
const CHIP_WIDTH_PX = 340;
/** On both sides together. */
const HEADER_PADDING_PX = 8;
/** Longer than the turn of any hint in the invented home. */
const NEXT_TURN = { timeout: 20_000 };

const hintsSaid = (count: number): string => t({}, "count_hints", { count });
const chipOn = (page: Page) => page.locator("fh-hint-chip");
const shownIn = (page: Page) => chipOn(page).locator(".text:not(.leaving)");

/** Sets a state as an integration would, or removes the entity that was made up. */
async function report(entityId: string, state?: string, attributes?: object): Promise<void> {
  const { E2E_URL: url, E2E_TOKEN: token } = process.env;
  const response = await fetch(`${url}/api/states/${entityId}`, {
    method: state === undefined ? "DELETE" : "POST",
    headers: { Authorization: `Bearer ${token}` },
    ...(state !== undefined && { body: JSON.stringify({ state, attributes }) }),
  });
  expect(response.ok).toBe(true);
}
const charge = (level: string): Promise<void> =>
  report(BATTERY, level, { device_class: "battery", unit_of_measurement: "%" });

const placesOfChips = (page: Page): Promise<number[]> =>
  page.locator("fh-header-card :is(.chip, fh-hint-chip)").evaluateAll((all) =>
    all.flatMap((one) => {
      const { x, y, width, height } = one.getBoundingClientRect();
      return [x, y, width, height];
    }),
  );

async function expectNothingMoves(page: Page, change: () => Promise<void>): Promise<void> {
  const layout = await watchLayout(page);
  const places = await placesOfChips(page);
  await change();
  const shifts = await layout.finish();
  expect(shifts.length).toBeGreaterThan(5);
  const moved = shifts.filter(
    ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
  );
  expect(moved).toEqual([]);
  const after = await placesOfChips(page);
  expect(after).toHaveLength(places.length);
  const distances = after.map((at, index) => Math.abs(at - places[index]!));
  expect(Math.max(...distances), "pixels that a chip moved").toBeLessThanOrEqual(TOLERANCE_PX);
}

test.afterEach(() => charge(LOW));

test("a hint that comes and goes moves nothing", async ({ page, dashboard, homeAssistant }, {
  project,
}) => {
  // Only the battery is left, so that there can be no hint at all.
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { hide: ["household"] },
  });
  await charge(FULL);
  await page.goto(`${dashboard}/home`);
  const button = chipOn(page).getByRole("button");
  await expect(button).toHaveAccessibleName(en.no_hints);
  await expect(page.locator("fh-hints-card")).toHaveCount(0);
  // The chip for people comes last.
  await expect(
    page.locator("fh-header-card .chip").filter({ hasText: `1 ${en.at_home}` }),
  ).toBeVisible();
  for (const [level, name] of [
    [LOW, hintsSaid(1)],
    [FULL, en.no_hints],
  ] as const)
    await expectNothingMoves(page, async () => {
      await charge(level);
      await expect(button).toHaveAccessibleName(name);
    });
});

test("the chip shows one hint after the other in its place and rests under the mouse", async ({
  page,
  dashboard,
}, { project }) => {
  await page.goto(`${dashboard}/home`);
  const chip = chipOn(page);
  await expect(chip.locator(".count")).toHaveText("1/3");
  const { width, height } = (await chip.boundingBox())!;
  expect(Math.abs(height - CHIP_HEIGHT_PX)).toBeLessThanOrEqual(TOLERANCE_PX);
  if (project.name === "desktop")
    expect(Math.abs(width - CHIP_WIDTH_PX)).toBeLessThanOrEqual(TOLERANCE_PX);
  else {
    const header = (await page.locator("fh-header-card").boundingBox())!;
    expect(header.width - width).toBeLessThanOrEqual(HEADER_PADDING_PX + TOLERANCE_PX);
  }
  await expectNothingMoves(page, () => expect(chip.locator(".count")).toHaveText("2/3", NEXT_TURN));
  await expect(chip.getByRole("button")).toHaveAccessibleName(hintsSaid(3));
  if (project.name === "phone") return;
  await chip.hover();
  const shown = await shownIn(page).textContent();
  await page.waitForTimeout(NEXT_TURN.timeout / 2);
  await expect(shownIn(page)).toHaveText(shown!);
  const running = await chip.evaluate(
    (element) =>
      element.shadowRoot!.getAnimations().filter(({ playState }) => playState === "running").length,
  );
  expect(running).toBe(0);
});

test("a hint that is too long runs until its end can be read", async ({ page, dashboard }) => {
  const plant = "plant.made_up";
  const problem = "moisture low, conductivity low, temperature high";
  try {
    await report(plant, "problem", { problem, friendly_name: "Fern in the winter garden" });
    await page.goto(`${dashboard}/home`);
    await expect(chipOn(page).locator(".texts.long")).toBeVisible({ timeout: 30_000 });
    /** How far the text reaches beyond its place, held at its start or its end. */
    const beyond = (isAtEnd: boolean): Promise<number> =>
      shownIn(page)
        .locator(".run")
        .evaluate((run, toEnd) => {
          for (const motion of run.getAnimations()) {
            motion.pause();
            motion.currentTime = toEnd ? Number(motion.effect!.getComputedTiming().endTime) : 0;
          }
          const place = run.closest(".texts")!.getBoundingClientRect();
          return run.getBoundingClientRect().right - place.right;
        }, isAtEnd);
    expect(await beyond(false)).toBeGreaterThan(0);
    expect(await beyond(true)).toBeLessThan(0);
  } finally {
    await report(plant);
  }
});

test("a tap lists all hints, a line opens its device, and back leads to the list", async ({
  page,
  dashboard,
  press,
}) => {
  await page.goto(`${dashboard}/home`);
  await press(chipOn(page).getByRole("button"));
  const popup = page.locator("fh-popup");
  const title = popup.locator("h2");
  await expect(title).toHaveText(hintsSaid(3));
  const lines = popup.locator("fh-hint-list .line");
  await expect(lines).toHaveCount(3);
  const { length: lineCount } = await lines.all();
  await charge("unavailable");
  await expect(title).toHaveText(hintsSaid(2));
  await expect(lines.filter({ hasText: en.device_not_reachable })).toHaveCount(1);
  await expect(lines.filter({ hasText: en.done })).toHaveCount(0);
  await charge(FULL);
  await expect(title).toHaveText(hintsSaid(2));
  await expect(lines).toHaveCount(lineCount);
  await expect(lines.filter({ hasText: en.done })).toHaveCount(1);
  await press(lines.first());
  await expect(popup.locator("fh-hint-list")).toHaveCount(0);
  await page.goBack();
  await expect(title).toHaveText(hintsSaid(2));
  await expect(lines.filter({ hasText: en.done })).toHaveCount(1);
});

test("with less motion the hints change without an animation", async ({ page, dashboard }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${dashboard}/home`);
  const chip = chipOn(page);
  await expect(chip.locator(".count")).toHaveText("2/3", NEXT_TURN);
  const animations = await chip.evaluate((element) => element.shadowRoot!.getAnimations().length);
  expect(animations).toBe(0);
});

test("a danger stays while its detector is silent, also on a page that is opened later", async ({
  page,
  dashboard,
}) => {
  const leak = "binary_sensor.bath_leak";
  const attributes = { device_class: "moisture", friendly_name: "Wassermelder Badezimmer" };
  const danger = `${en.danger_moisture} · ${en.detector_silent}`;
  const chip = chipOn(page).getByRole("button");
  const figure = page.locator("fh-topic-card .figure.warning, fh-topic-card .warning .figure");
  try {
    await report(leak, "on", attributes);
    await report(leak, "unavailable", attributes);
    await page.goto(`${dashboard}/home`);
    await expect(chip).toHaveAccessibleName(new RegExp(danger));
    await expect(figure).toHaveText(en.danger_moisture);
    await page.goto(`${dashboard}/topic-security`);
    await expect(page.locator("fh-security-card .danger")).toContainText(en.danger_moisture);
    await page.reload();
    await expect(page.locator("fh-security-card .danger.warning")).toBeVisible();

    await report(leak, "off", attributes);
    await expect(page.locator("fh-security-card .danger")).toHaveText(en.no_danger);
    await report(leak, "unavailable", attributes);
    await page.goto(`${dashboard}/home`);
    await expect(chip).toHaveAccessibleName(hintsSaid(3));
    // Longer than it takes to ask again for a past that did not know of the silence yet.
    await page.waitForTimeout(12_000);
    await expect(chip).toHaveAccessibleName(hintsSaid(3));
  } finally {
    await report(leak, "off", attributes);
  }
});

test("the card on a dashboard made by hand stays short until the rest is opened", async ({
  page,
  dashboard,
  homeAssistant,
  press,
}, { project }) => {
  await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
    { type: "custom:fh-header-card" },
    { type: "custom:fh-hints-card" },
  ]);
  const plants = Array.from({ length: 4 }, (_, index) => `plant.made_up_${index}`);
  try {
    for (const plant of plants) await report(plant, "problem", { problem: "moisture low" });
    await page.goto(`${dashboard}/plain`);
    const card = page.locator("fh-hints-card");
    await expect(card.getByRole("heading")).toHaveText(hintsSaid(7));
    await expect(chipOn(page).getByRole("button")).toHaveAccessibleName(hintsSaid(7));
    const lines = card.locator(".line");
    const limit = project.name === "phone" ? 3 : 5;
    await expect(lines).toHaveCount(limit);
    const more = t({}, "more_hints", { count: 7 - limit });
    await press(card.getByRole("button", { name: more }));
    await expect(lines).toHaveCount(7);
    await press(card.getByRole("button", { name: en.show_less }));
    await expect(lines).toHaveCount(limit);
  } finally {
    for (const plant of plants) await report(plant);
  }
});
