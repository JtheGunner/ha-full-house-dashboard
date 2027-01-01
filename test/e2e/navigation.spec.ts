import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const LOCK = "lock.front_lock";
const FINGER_PX = 44;
/** A round number of CSS pixels can come out a little smaller. */
const TOLERANCE_PX = 0.5;

const barOn = (page: Page): Locator => page.getByRole("navigation", { name: en.pages });
const entry = (page: Page, name: string): Locator =>
  barOn(page).getByRole("button", { name: new RegExp(`^${name}`) });

/** Pages of the user with these titles. */
const pagesNamed = (titles: string[]): object[] =>
  titles.map((title, index) => ({ title, path: `own-${index}`, cards: [] }));

/** How the bar and the page fit on the screen. */
const measure = (page: Page) =>
  barOn(page).evaluate((nav) => {
    const bar = nav.querySelector(".bar")!;
    const entries = [...nav.querySelectorAll("button")].map((button) => {
      const { left, right, width, height } = button.getBoundingClientRect();
      const title = button.querySelector(".title")!;
      return { left, right, width, height, isCut: title.scrollWidth > title.clientWidth };
    });
    const { left, right } = bar.getBoundingClientRect();
    return {
      entries,
      left,
      right,
      current: entries[[...nav.querySelectorAll("button")].findIndex((b) => b.ariaCurrent)]!,
      hidden: bar.scrollWidth - bar.clientWidth,
      pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

test("the bar changes pages from a room, and back takes one step at a time", async ({
  page,
  dashboard,
  press,
}) => {
  await page.goto(`${dashboard}/home`);
  await press(page.locator("fh-room-card").getByRole("button", { name: /^Küche/ }));
  await expect(page).toHaveURL(`${dashboard}/room-kuche`);
  await expect(entry(page, en.bar_home)).toHaveAttribute("aria-current", "page");

  await press(entry(page, en.topic_security));
  await expect(page).toHaveURL(`${dashboard}/topic-security`);
  await expect(page.locator("fh-security-card")).toBeVisible();
  await expect(barOn(page)).toHaveCount(1);
  await expect(barOn(page).locator("[aria-current=page]")).toHaveText(
    new RegExp(en.topic_security),
  );
  // The page that is open already.
  await press(entry(page, en.topic_security));
  await press(entry(page, en.today));
  await expect(page).toHaveURL(`${dashboard}/topic-today`);

  await page.goBack();
  await expect(page).toHaveURL(`${dashboard}/topic-security`);
  await press(page.locator("fh-security-card li button").first());
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  await page.goBack();
  await expect(popup).toBeHidden();
  await expect(page).toHaveURL(`${dashboard}/topic-security`);
  await page.goBack();
  await expect(page).toHaveURL(`${dashboard}/room-kuche`);
  await press(entry(page, en.bar_home));
  await expect(page).toHaveURL(`${dashboard}/home`);
});

test("the bar leaves the end of every page free", async ({ page, dashboard }) => {
  for (const [path, last] of [
    ["home", "fh-active-card"],
    ["room-wohnzimmer", "fh-devices-card"],
    ["topic-security", "fh-found-link-card"],
    ["topic-found", "fh-found-card"],
  ] as const) {
    await page.goto(`${dashboard}/${path}`);
    await expect(page.locator(last).last()).toBeVisible();
    await expect(barOn(page)).toHaveCount(1);
    await (await watchLayout(page)).finish();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const boxes = await page
      .locator("hui-view-container")
      .locator(
        "fh-active-card, fh-devices-card, fh-found-link-card, fh-found-card, fh-topic-card, fh-field-card, fh-suggestions-card",
      )
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().bottom));
    const bar = (await barOn(page).boundingBox())!;
    expect(Math.max(...boxes), `end of ${path}`).toBeLessThanOrEqual(bar.y);
  }
});

test("a number in the bar follows at once and changes no size", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  const act = (service: "lock" | "unlock"): Promise<unknown> =>
    homeAssistant.call("call_service", {
      domain: "lock",
      service,
      service_data: { entity_id: LOCK },
    });
  await act("lock");
  await page.goto(`${dashboard}/room-kuche`);
  const security = entry(page, en.topic_security);
  // The door to the balcony stands open.
  await expect(security).toHaveAccessibleName(`${en.topic_security} 1`);
  await page.evaluate(() => document.fonts.ready);
  const before = await security.boundingBox();
  try {
    await act("unlock");
    await expect(security).toHaveAccessibleName(`${en.topic_security} 2`);
    expect(await security.boundingBox()).toEqual(before);
  } finally {
    await act("lock");
  }
});

test.describe("on a phone", () => {
  test.beforeEach(({ hasTouch }) => test.skip(!hasTouch, "a wide screen has space for all"));

  for (const [names, titles, isCut] of [
    // The German names, which are the longest of our own.
    ["the usual names", ["Heute", "Haushalt", "Sicherheit", "Energie"], false],
    ["a very long name", ["Heute", "Haushalt", "Sicherheit", "Donaudampfschifffahrt"], true],
  ] as const)
    test(`five pages with ${names} fit without scrolling`, async ({
      page,
      dashboard,
      homeAssistant,
    }, { project }) => {
      await saveDashboard(homeAssistant, dashboardPath(project.name), {
        topics: { hide: ["today", "household", "security", "development", "technology"] },
        views: pagesNamed([...titles]),
      });
      await page.goto(`${dashboard}/home`);
      await expect(barOn(page).getByRole("button")).toHaveCount(5);
      await page.evaluate(() => document.fonts.ready);
      const { entries, hidden, pageOverflow } = await measure(page);
      expect(hidden).toBe(0);
      expect(pageOverflow).toBeLessThanOrEqual(0);
      expect(entries.some((item) => item.isCut)).toBe(isCut);
      for (const { width, height } of entries)
        expect(Math.min(width, height)).toBeGreaterThanOrEqual(FINGER_PX - TOLERANCE_PX);
    });

  test("with more pages only the bar scrolls, and the current one is in view", async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), {
      views: pagesNamed(["Energy", "Garden", "Cameras", "Network"]),
    });
    await page.goto(`${dashboard}/own-3`);
    await expect(barOn(page).getByRole("button")).toHaveCount(10);
    await page.evaluate(() => document.fonts.ready);
    const isInView = async (): Promise<boolean> => {
      const { current, left, right } = await measure(page);
      return current.left >= left - TOLERANCE_PX && current.right <= right + TOLERANCE_PX;
    };
    expect(await isInView()).toBe(true);
    const { hidden, pageOverflow, entries } = await measure(page);
    expect(hidden).toBeGreaterThan(0);
    expect(pageOverflow).toBeLessThanOrEqual(0);
    for (const { width, height } of entries)
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(FINGER_PX - TOLERANCE_PX);
    await entry(page, "Energy").tap();
    await expect(page).toHaveURL(`${dashboard}/own-0`);
    await expect(entry(page, "Energy")).toHaveAttribute("aria-current", "page");
    expect(await isInView()).toBe(true);
  });
});
