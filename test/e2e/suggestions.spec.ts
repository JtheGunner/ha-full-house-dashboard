import type { Locator, Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { ownerOfWatch, saveDashboard } from "./support/dashboards";
import { deviceOf } from "./support/devices";
import { WITHOUT_SUPPLIER } from "./support/energy";
import { expect, test } from "./support/fixtures";
import { asGuest } from "./support/guest";
import { watchLayout } from "./support/layout";

/**
 * Seven devices of the invented home measure power, its pool fits no field, and a switch in the wall
 * gives a lamp its power, which has a test of its own. The devices are a question only without the
 * supplier of electricity, which these tests leave out.
 */
const ENERGY = `${en.field_energy} · Full House Demo`;
const POOL = "Pool";
const LAMP = t({}, "found_pair", { room: "Eingang" });
const OPEN = t({}, "count_suggestions", { count: 3 });

const lineOn = (page: Page): Locator => page.locator("fh-suggestions-card");
const cardOn = (page: Page): Locator => page.locator("fh-found-card");
const button = (page: Page, does: string, name: string): Locator =>
  cardOn(page).getByRole("button", { name: `${does}: ${name}`, exact: true });
const heading = (page: Page, name: string): Locator =>
  cardOn(page).getByRole("heading", { name, exact: true });
const leftOut = (page: Page): Locator =>
  cardOn(page).getByRole("button", { name: new RegExp(`^${en.found_left_out} ·`) });
/** The lines below a heading. */
const linesBelow = (page: Page, name: string): Locator =>
  heading(page, name).locator("xpath=following-sibling::ul[1]").locator("li.item");

const savedTopics = async (client: HomeAssistantClient, dashboard: string): Promise<unknown> => {
  const { strategy } = await client.call<{ strategy: { topics?: Record<string, unknown> } }>(
    "lovelace/config",
    { url_path: dashboard.slice(1) },
  );
  return Object.fromEntries(
    Object.entries(strategy.topics ?? {}).filter(([name]) => name !== "owners"),
  );
};

// The question whose the watch is has tests of its own, and would take the place of another one.
test.beforeEach(async ({ homeAssistant, dashboard }) => {
  const topics = await ownerOfWatch(homeAssistant, "person.ben");
  await saveDashboard(homeAssistant, dashboard.slice(1), {
    topics: { ...topics, sources: WITHOUT_SUPPLIER },
  });
});

/** The space from the last tile of the topics to the end of its column, in gaps between cards. */
const gapsBelowTopics = (page: Page): Promise<number> =>
  page.locator("hui-grid-section", { has: page.locator("fh-topic-card") }).evaluate((section) => {
    const grid = section.shadowRoot!.querySelector(".container")!;
    const tiles = [...grid.querySelectorAll("fh-topic-card, fh-field-card")];
    const last = Math.max(...tiles.map((tile) => tile.getBoundingClientRect().bottom));
    const space = grid.getBoundingClientRect().bottom - last;
    return space / parseFloat(getComputedStyle(grid).rowGap);
  });

test("a suggestion is accepted, and the line on the home view goes", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/home`);
  const line = lineOn(page).getByRole("button", { name: OPEN });
  await expect(line).toBeVisible();
  await (await watchLayout(page)).finish();
  expect(Math.round((await line.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
  // Nothing else is below it in its column, so nothing moves when it goes.
  const tiles = await page
    .locator("fh-topic-card, fh-field-card")
    .evaluateAll((all) => all.map((tile) => tile.getBoundingClientRect().bottom));
  expect((await line.boundingBox())!.y).toBeGreaterThanOrEqual(Math.max(...tiles));

  await press(line);
  await expect(page).toHaveURL(/\/topic-found$/);
  await expect(linesBelow(page, en.found_suggested)).toHaveCount(3);
  await press(button(page, en.keep_apart, LAMP));
  await press(button(page, en.show, ENERGY));
  await expect(button(page, en.show, ENERGY)).toHaveAttribute("aria-pressed", "true");
  await press(button(page, en.show, POOL));
  await press(button(page, en.field_environment, POOL));
  await expect(button(page, en.field_environment, POOL)).toHaveAttribute("aria-pressed", "true");
  // A device is named by its id, which nobody but Home Assistant knows.
  await expect
    .poll(() => savedTopics(homeAssistant, dashboard))
    .toEqual({
      fields: { energy: "show" },
      sources: {
        ...WITHOUT_SUPPLIER,
        [await deviceOf(homeAssistant, "sensor.pool_ph")]: "environment",
      },
    });

  await page.reload();
  // So many devices fill a page of their own.
  const measured = linesBelow(page, en.field_energy);
  await expect(measured).toHaveCount(1);
  await expect(measured).toContainText("Full House Demo");
  await expect(measured).toContainText(`${en.field_energy} · ${en.found_chosen}`);
  const noted = linesBelow(page, en.topic_good_to_know);
  await expect(noted).toHaveCount(1);
  await expect(noted).toContainText(POOL);
  await expect(noted).toContainText(`${en.field_environment} · ${en.found_chosen}`);
  await expect(heading(page, en.found_suggested)).toHaveCount(0);

  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-topic-card").first()).toBeVisible();
  await (await watchLayout(page)).finish();
  await expect(lineOn(page)).toBeAttached();
  await expect(lineOn(page)).toBeHidden();
  // The one gap is that of the bar, which is in the same column and takes no space itself.
  expect(await gapsBelowTopics(page)).toBeCloseTo(1, 1);
});

test("what was left out can be brought back", async ({ page, dashboard, press, homeAssistant }) => {
  const pool = await deviceOf(homeAssistant, "sensor.pool_ph");
  await page.goto(`${dashboard}/topic-found`);
  await press(cardOn(page).getByRole("button", { name: en.leave_all_out }));
  await expect
    .poll(() => savedTopics(homeAssistant, dashboard))
    .toEqual({
      fields: { energy: "leave_out" },
      sources: { ...WITHOUT_SUPPLIER, [pool]: "leave_out" },
    });

  await page.reload();
  await press(leftOut(page));
  await expect(heading(page, en.found_suggested)).toHaveCount(0);
  await press(button(page, en.show, ENERGY));
  await expect(button(page, en.leave_out, ENERGY)).toBeVisible();
  await press(button(page, en.show, POOL));
  await expect
    .poll(() => savedTopics(homeAssistant, dashboard))
    .toEqual({ fields: { energy: "show" }, sources: WITHOUT_SUPPLIER });

  await page.reload();
  // Accepted is what was chosen; the pool is a question again, because nobody said where it belongs.
  await expect(linesBelow(page, en.field_energy)).toContainText(["Full House Demo"]);
  await expect(linesBelow(page, en.found_suggested)).toHaveCount(1);
  await expect(linesBelow(page, en.found_suggested)).toContainText(POOL);
  await page.goto(`${dashboard}/home`);
  await expect(lineOn(page)).toContainText(t({}, "count_suggestions", { count: 1 }));
});

test("somebody who is no administrator sees no suggestions", async ({
  browser,
  homeAssistant,
  dashboard,
}) => {
  await asGuest(browser, homeAssistant, async (page) => {
    await page.goto(`${dashboard}/home`);
    await expect(page.locator("fh-topic-card").first()).toBeVisible();
    await (await watchLayout(page)).finish();
    await expect(lineOn(page)).toBeAttached();
    await expect(lineOn(page)).toBeHidden();
    await page.goto(`${dashboard}/topic-found`);
    await expect(cardOn(page)).toContainText(en.found_note_read);
    await expect(heading(page, en.found_shown)).toBeVisible();
    await expect(heading(page, en.found_suggested)).toHaveCount(0);
    await expect(cardOn(page).locator("li.item", { hasText: POOL })).toHaveCount(0);
    await expect(cardOn(page).locator(".choices button")).toHaveCount(0);
  });
});
