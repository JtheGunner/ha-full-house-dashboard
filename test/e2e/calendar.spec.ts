import type { Locator, Page } from "@playwright/test";
import { dictionaries, t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { interceptCalendars } from "./support/calendars";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test, type Press } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { misfits, ownTexts } from "./support/text-fit";

const TOLERANCE_PX = 1;
const FINGER_PX = 44;
const LONG_WORD = "Donaudampfschifffahrt".repeat(6);

const cardOf = (page: Page): Locator => page.locator("fh-today-page-card");
const buttonOf = (page: Page, name: string): Locator =>
  cardOf(page).getByRole("button", { name, exact: true });
const eventOf = (page: Page, title: string): Locator =>
  cardOf(page).locator("button.event", { hasText: title });
const still = async (page: Page): Promise<void> => void (await watchLayout(page));
const topOf = async (target: Locator): Promise<number> => (await target.boundingBox())!.y;

/** Presses an event once every calendar has answered, because a press is lost when it moves. */
async function pressEvent(page: Page, press: Press, title: string): Promise<void> {
  await expect(eventOf(page, "Teamsitzung")).toHaveCount(1);
  await press(eventOf(page, title));
}

/** The number of the day that is so many days away, at home. */
const dayAfter = (days: number): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich" }).format(
    Date.now() + days * 24 * 60 * 60_000,
  );

test("the agenda goes further than seven days, and back to today", async ({
  page,
  dashboard,
  press,
}) => {
  await page.goto(`${dashboard}/topic-today`);
  await expect(eventOf(page, "Zahnarzt")).toHaveCount(1);
  // Two that overlap, by their begin.
  const tomorrow = cardOf(page).locator("ul", { hasText: "Zahnarzt" }).locator(".name");
  await expect(tomorrow).toHaveText(["Teamsitzung", "Zahnarzt"]);
  // One over several days is there on each of them.
  await expect(eventOf(page, "Messe")).toHaveCount(3);
  await expect(eventOf(page, "Ferien am See")).toHaveCount(2);
  await expect(cardOf(page)).not.toContainText("KW ");
  const task = cardOf(page).getByRole("checkbox", { name: "Pflanzen umtopfen" });
  await expect(task).toBeVisible();

  const later = buttonOf(page, en.later);
  await still(page);
  const before = await topOf(later);
  await press(later);
  await expect(eventOf(page, "Quartalsgespräch")).toHaveCount(1);
  await expect(eventOf(page, "Ferien am See")).toHaveCount(3);
  await expect(eventOf(page, "Zahnarzt")).toHaveCount(0);
  await expect(cardOf(page)).not.toContainText("KW ");
  await expect(task).toBeVisible();
  expect(await topOf(later)).toBe(before);

  await press(buttonOf(page, en.earlier));
  await press(buttonOf(page, en.earlier));
  await expect(eventOf(page, "Flohmarkt")).toHaveCount(1);
  await press(buttonOf(page, en.today));
  await expect(eventOf(page, "Zahnarzt")).toHaveCount(1);

  // Nothing of it is kept.
  await press(later);
  await press(buttonOf(page, "Arbeit"));
  await page.goto(`${dashboard}/home`);
  await page.goto(`${dashboard}/topic-today`);
  await expect(eventOf(page, "Teamsitzung")).toHaveCount(1);
});

test("the month shows the events of the day that is pressed, and moves nothing", async ({
  page,
  dashboard,
  press,
}) => {
  const calendars = await interceptCalendars(page, { hold: true });
  await page.goto(`${dashboard}/topic-today`);
  await press(buttonOf(page, en.view_month));
  const grid = cardOf(page).locator("fh-month-grid");
  await expect(cardOf(page)).toContainText(en.loading);
  await expect(grid.locator("td")).toHaveCount(42);
  await still(page);
  const before = await grid.boundingBox();
  calendars.release();
  // The six weeks around a month always have the days next to today.
  const tomorrow = dayAfter(1);
  const isShown = (await grid.locator(`[data-day="${tomorrow}"]`).count()) > 0;
  if (!isShown) await press(buttonOf(page, en.later));
  const cell = grid.locator(`[data-day="${tomorrow}"]`);
  await expect(cell.locator(".count")).toHaveText("2");
  expect(await grid.boundingBox()).toEqual(before);
  const { width, height } = (await cell.boundingBox())!;
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(FINGER_PX - TOLERANCE_PX);

  await press(cell);
  await expect(cell).toHaveAttribute("aria-pressed", "true");
  await expect(cardOf(page).locator("button.event .name")).toHaveText(["Teamsitzung", "Zahnarzt"]);
  await press(buttonOf(page, en.later));
  await still(page);
  expect(await grid.boundingBox()).toEqual(before);
});

test("the details are plain text, and back closes them", async ({ page, dashboard, press }) => {
  await page.goto(`${dashboard}/topic-today`);
  await pressEvent(page, press, "Zahnarzt");
  const details = page.getByRole("dialog", { name: "Zahnarzt" });
  for (const text of [
    /9:15.* – 10:15/,
    "Familie",
    "Praxis am Markt",
    "https://example.com/anfahrt",
  ])
    await expect(details).toContainText(text);
  await expect(details.locator("a")).toHaveCount(0);
  await page.goBack();
  await expect(details).toHaveCount(0);
  await expect(page).toHaveURL(/\/topic-today$/);
  await expect(eventOf(page, "Zahnarzt")).toBeVisible();
});

test("a press opens no other event that arrives in its place meanwhile", async ({
  page,
  dashboard,
  hasTouch,
}) => {
  const calendars = await interceptCalendars(page, { hold: "Teamsitzung" });
  await page.goto(`${dashboard}/topic-today`);
  await expect(eventOf(page, "Zahnarzt")).toBeVisible();
  await still(page);
  const { x, y, width, height } = (await eventOf(page, "Zahnarzt").boundingBox())!;
  const point = { x: x + width / 2, y: y + height / 2 };
  // A finger is not the same as the mouse: its click goes to what lies there when it is lifted.
  const client = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchEnd"): Promise<unknown> =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [point],
    });
  const down = (): Promise<unknown> => (hasTouch ? touch("touchStart") : page.mouse.down());
  const up = (): Promise<unknown> => (hasTouch ? touch("touchEnd") : page.mouse.up());

  if (!hasTouch) await page.mouse.move(point.x, point.y);
  await down();
  calendars.release();
  await expect(eventOf(page, "Teamsitzung")).toBeVisible();
  await still(page);
  expect(await topOf(eventOf(page, "Teamsitzung"))).toBeCloseTo(y, 0);
  await up();
  await still(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // The next press counts.
  await down();
  await up();
  await expect(page.getByRole("dialog", { name: "Teamsitzung" })).toBeVisible();
});

test("a calendar can be switched off, and one that cannot be read is named", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { leave_out: ["calendar.week_numbers"] },
  });
  await interceptCalendars(page, {
    // As if one of them had answered with something that is no list of events.
    change: (message) => message.replace(/"events":\s*(?=\[[^\]]*Teamsitzung)/g, '"nothing":'),
  });
  await page.goto(`${dashboard}/topic-today`);
  await expect(eventOf(page, "Zahnarzt")).toBeVisible();
  await expect(cardOf(page).locator(".note")).toHaveText("Cannot be read: Arbeit");
  await expect(cardOf(page).locator(".filter button")).toHaveText([/Familie/, /Arbeit/]);
  await press(buttonOf(page, "Arbeit"));
  await expect(cardOf(page).locator(".note")).toHaveCount(0);
  await press(buttonOf(page, "Familie"));
  await expect(cardOf(page)).toContainText(en.no_calendar_selected);
  await expect(cardOf(page).getByRole("checkbox").first()).toBeVisible();
});

test("long words of an event stay on the screen", async ({ page, dashboard, press }) => {
  await interceptCalendars(page, {
    change: (message) =>
      message.replaceAll("Zahnarzt", LONG_WORD).replaceAll("Praxis am Markt", LONG_WORD),
  });
  await page.goto(`${dashboard}/topic-today`);
  await pressEvent(page, press, LONG_WORD);
  const details = page.getByRole("dialog", { name: LONG_WORD });
  await expect(details).toBeVisible();
  const widths = await details.locator(".body").evaluate((body) => ({
    content: body.scrollWidth,
    space: body.clientWidth,
    page: document.documentElement.scrollWidth,
    screen: window.innerWidth,
  }));
  expect(widths.content).toBeLessThanOrEqual(widths.space);
  expect(widths.page).toBeLessThanOrEqual(widths.screen);
});

test.describe("on a narrow phone", () => {
  test.use({ viewport: { width: 360, height: 780 } });
  test.skip(({ isMobile }) => !isMobile, "only a phone is this narrow");
  test.afterEach(({ homeAssistant }) =>
    homeAssistant.call("frontend/set_user_data", { key: "language", value: { language: "en" } }),
  );

  for (const language of Object.keys(dictionaries))
    test(`month, filter and details fit in ${language}`, async ({
      page,
      dashboard,
      press,
      homeAssistant,
    }) => {
      const words = dictionaries[language]!;
      await homeAssistant.call("frontend/set_user_data", { key: "language", value: { language } });
      await page.addInitScript(
        (value) => localStorage.setItem("selectedLanguage", JSON.stringify(value)),
        language,
      );
      const expectToFit = async (where: string): Promise<void> => {
        await still(page);
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        expect.soft(width, where).toBeLessThanOrEqual(360);
        expect.soft(await misfits(page, ownTexts(words)), where).toEqual([]);
      };
      await page.goto(`${dashboard}/topic-today`);
      await expect(buttonOf(page, words.view_month)).toBeVisible();
      await expect(eventOf(page, "Messe")).toHaveCount(3);
      // The arrows stay where they are, whatever stands beside them.
      const { height } = (await cardOf(page).locator(".period").boundingBox())!;
      await expectToFit("agenda");
      expect.soft(height, "one row for the period").toBeLessThan(FINGER_PX * 1.5);
      await pressEvent(page, press, "Zahnarzt");
      const details = page.getByRole("dialog", { name: "Zahnarzt" });
      await expect(details).toContainText(words.event_description);
      await expectToFit("details");
      await page.goBack();
      await expect(details).toHaveCount(0);
      await press(buttonOf(page, words.view_month));
      const today = cardOf(page).locator('[aria-current="date"]');
      const spoken = t({ language }, "day_events", { day: ".+", count: 2 });
      await expect(today).toHaveAttribute("aria-label", new RegExp(`^${spoken}$`));
      await expectToFit("month");
      const cut = await cardOf(page)
        .locator("fh-month-grid th")
        .evaluateAll((names) =>
          names.filter((name) => name.scrollWidth > name.clientWidth).map((n) => n.textContent),
        );
      expect.soft(cut, "weekdays that are too long").toEqual([]);
    });
});
