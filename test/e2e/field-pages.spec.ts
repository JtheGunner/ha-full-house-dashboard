import type { Locator, Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { asGuest } from "./support/guest";
import { watchLayout } from "./support/layout";

const PROJECTS = en.field_development;
const TECHNOLOGY = en.field_technology;
const FAILED = "Wetterstation";
const SERVER = "Heimserver";
const CODE = "Demo Code Host";
const TRACKER = "Demo Issue Tracker";
const FULL = "Archiv";

const pageCard = (page: Page): Locator => page.locator("fh-field-page-card");
const tile = (page: Page, name: string): Locator =>
  page.locator("fh-field-card", { hasText: name });
const entry = (page: Page, name: string): Locator =>
  page
    .getByRole("navigation", { name: en.pages })
    .getByRole("button", { name: new RegExp(`^${name}`) });
const line = (page: Page, name: string): Locator =>
  pageCard(page).getByRole("button", { name: new RegExp(`^${name}`) });

for (const colorScheme of ["light", "dark"] as const)
  test(`projects and technology have a tile and a page each in ${colorScheme}`, async ({
    page,
    dashboard,
    press,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(`${dashboard}/home`);
    await expect(tile(page, PROJECTS)).toContainText(
      t({}, "need_of", { need: en.build_failed, name: FAILED }),
    );
    await expect(entry(page, PROJECTS)).toHaveAccessibleName(`${PROJECTS} 2`);
    await expect(entry(page, TECHNOLOGY)).toHaveAccessibleName(`${TECHNOLOGY} 1`);

    await press(tile(page, PROJECTS));
    await expect(page).toHaveURL(/\/topic-projects$/);
    for (const name of [en.title_needs_you, CODE, TRACKER])
      await expect(pageCard(page).getByRole("heading", { name, exact: true })).toBeVisible();
    await (await watchLayout(page)).finish();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);

    await press(entry(page, TECHNOLOGY));
    await expect(page).toHaveURL(/\/topic-technology$/);
    await expect(pageCard(page).locator(".warning")).toHaveCount(1);
    await expect(pageCard(page).locator(".warning")).toContainText(FULL);
    // Home Assistant says which machine runs on which.
    await expect(pageCard(page)).toContainText(t({}, "services_running", { count: 3 }));
    await expect(pageCard(page).locator("li", { hasText: "Musikserver" })).toHaveCount(0);
  });

test("a server and a project open our popup, which leads to no dialog of Home Assistant", async ({
  page,
  dashboard,
  press,
}) => {
  const details = page.locator("ha-more-info-dialog");
  const values = page.locator("fh-popup fh-reading-list");
  await page.goto(`${dashboard}/topic-technology`);
  await press(line(page, SERVER).first());
  await expect(page.getByRole("dialog", { name: SERVER })).toBeVisible();
  await expect(values).toContainText("CPU");
  await press(values.getByRole("button", { name: /CPU/ }).first());
  await expect(page.locator("fh-popup hui-history-graph-card")).toBeVisible();

  // A row in a card of Home Assistant asks for its dialog.
  const row = page.locator("fh-popup hui-entities-card hui-generic-entity-row .info").first();
  const title = page.locator("fh-popup h2");
  const before = await title.textContent();
  await press(row);
  await expect(title).not.toHaveText(before!);
  await expect(details).toHaveCount(0);

  await page.goto(`${dashboard}/topic-projects`);
  await press(pageCard(page).locator("li button", { hasText: FAILED }).last());
  await expect(page.getByRole("dialog", { name: new RegExp(FAILED) })).toBeVisible();
  await expect(details).toHaveCount(0);
});

test("the values of a project have the icons of its integration", async ({
  page,
  dashboard,
  press,
}) => {
  await page.goto(`${dashboard}/topic-projects`);
  const section = pageCard(page).locator(".column", {
    has: page.getByRole("heading", { name: TRACKER, exact: true }),
  });
  await press(section.locator("li button").first());
  const icon = page
    .locator("fh-popup fh-reading-list")
    .getByRole("button", { name: /^Offen/ })
    .locator("ha-icon");
  await expect
    .poll(() => icon.evaluate((element: HTMLElement & { icon?: string }) => element.icon))
    .toBe("mdi:folder-open");
});

test("only administrators see them, until the user shows them to everybody", async ({
  browser,
  dashboard,
  homeAssistant,
}, { project }) => {
  await asGuest(browser, homeAssistant, async (page) => {
    await page.goto(`${dashboard}/home`);
    await expect(page.locator("fh-topic-card").first()).toBeVisible();
    await expect(tile(page, PROJECTS)).toBeHidden();
    await expect(entry(page, en.topic_security)).toBeVisible();
    await expect(entry(page, PROJECTS)).toHaveCount(0);
    await page.goto(`${dashboard}/topic-projects`);
    await expect(pageCard(page)).toContainText(en.admins_only);

    await saveDashboard(homeAssistant, dashboardPath(project.name), {
      topics: { show_to_everyone: true, names: { development: "Work" } },
    });
    await page.goto(`${dashboard}/home`);
    await expect(tile(page, "Work")).toBeVisible();
    await expect(entry(page, "Work")).toBeVisible();
  });
});
