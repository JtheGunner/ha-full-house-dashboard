import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, ownerOfWatch, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { asGuest } from "./support/guest";
import { watchLayout } from "./support/layout";
import { nameField, openPages, save } from "./support/pages-settings";

/** Of the invented watch, which belongs to nobody in Home Assistant until somebody says so. */
const STEPS = "6,240";
const WATCH = "Gesundheitskonto";
const ACTIVITY = en.field_activity;

const tile = (page: Page): Locator => page.locator("fh-activity-card");
const pageCard = (page: Page): Locator => page.locator("fh-activity-page-card");
const entry = (page: Page): Locator =>
  page
    .getByRole("navigation", { name: en.pages })
    .getByRole("button", { name: ACTIVITY, exact: true });
const isOf = async (
  client: HomeAssistantClient,
  project: string,
  person: string,
): Promise<unknown> =>
  saveDashboard(client, dashboardPath(project), {
    topics: await ownerOfWatch(client, person),
  });

test("an administrator says whose the watch is, and then only that person sees it", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/topic-found`);
  const line = page.locator("fh-found-card li.item", { hasText: WATCH });
  await expect(line).toContainText(en.kind_steps);
  await expect(line).not.toContainText(STEPS);
  await press(line.getByRole("button", { name: `Ben: ${WATCH}`, exact: true }));
  await expect(line).toContainText("Ben");
  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-topic-card").first()).toBeVisible();
  await expect(tile(page)).toBeHidden();
  await expect(entry(page)).toHaveCount(0);
  await page.goto(`${dashboard}/topic-activity`);
  await expect(pageCard(page)).toContainText(en.only_for_person);

  await page.goto(`${dashboard}/topic-found`);
  await press(line.getByRole("button", { name: `Demo: ${WATCH}`, exact: true }));
  await expect
    .poll(async () =>
      JSON.stringify(await homeAssistant.call("lovelace/config", { url_path: dashboard.slice(1) })),
    )
    .toContain("person.demo");
  await page.goto(`${dashboard}/home`);
  await expect(tile(page)).toContainText(STEPS);
});

for (const colorScheme of ["light", "dark"] as const)
  test(`the page has the day, the week, the night and the pulse in ${colorScheme}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }, { project }) => {
    await isOf(homeAssistant, project.name, "person.demo");
    await page.emulateMedia({ colorScheme });
    await page.goto(`${dashboard}/home`);
    await expect(tile(page)).toContainText(STEPS);
    await expect(entry(page)).toBeVisible();
    await press(tile(page));
    await expect(page).toHaveURL(/\/topic-activity$/);
    const card = pageCard(page);
    for (const name of [en.today, en.title_week, en.title_sleep, en.title_pulse_weight])
      await expect(card.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(card).toContainText("4.4 km");
    await expect(card.locator(".bars").first().locator("li")).toHaveText([
      /^\s*5\.2/,
      /^\s*8\.1/,
      /^\s*7\.4/,
      /^\s*3\.9/,
      /^\s*9\.6/,
      /^\s*8\.8/,
      /^\s*6\.2/,
    ]);
    await expect(card.locator(".bars")).toHaveCount(2);
    await expect(card.locator(".warning")).toHaveCount(0);
    await (await watchLayout(page)).finish();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });

test("an administrator renames the page in the list of all pages", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await isOf(homeAssistant, project.name, "person.demo");
  await page.goto(`${dashboard}/home`);
  await expect(entry(page)).toBeVisible();
  const dialog = await openPages(page, press);
  await (await nameField(dialog, press, ACTIVITY)).fill("Fitness");
  await save(dialog, press);
  await expect(tile(page)).toContainText("Fitness");
  await expect(entry(page)).toHaveCount(0);
  await press(tile(page));
  await expect(page.locator("fh-header-card h1")).toHaveText("Fitness");
});

test("somebody else reads nothing of it, neither as a guest", async ({
  browser,
  dashboard,
  homeAssistant,
}, { project }) => {
  await isOf(homeAssistant, project.name, "person.demo");
  await asGuest(browser, homeAssistant, async (page) => {
    await page.goto(`${dashboard}/home`);
    await expect(page.locator("fh-topic-card").first()).toBeVisible();
    await expect(tile(page)).toBeHidden();
    await expect(entry(page)).toHaveCount(0);
    await page.goto(`${dashboard}/topic-activity`);
    await expect(pageCard(page)).toContainText(en.only_for_person);
    await expect(pageCard(page)).not.toContainText(STEPS);
    await page.goto(`${dashboard}/topic-found`);
    await expect(page.locator("fh-found-card")).toContainText(en.found_note_read);
    await expect(page.locator("fh-found-card")).not.toContainText(WATCH);
  });
});
