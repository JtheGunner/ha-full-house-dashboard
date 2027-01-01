import type { Locator, Page } from "@playwright/test";
import { dictionaries, languageOf, t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { interceptCalendars } from "./support/calendars";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

/** One of them is the next event, whatever the time is. */
const TITLES = /Filmabend|Geburtstag Mia/;
const LONG_TITLE = "Donaudampfschifffahrt ".repeat(6).trim();
const TOLERANCE_PX = 1;
const FINGER_PX = 44;
/** What the sun of `sky` needs beside the title. */
const SUN_PX = 64;

const lineOf = (page: Page): Locator => page.locator("fh-header-card .date");
const buttonOf = (page: Page): Locator => page.locator("fh-header-card button.date");
const heightOf = async (target: Locator): Promise<number> => (await target.boundingBox())!.height;

test("nothing moves when the next event arrives", async ({ page, dashboard }) => {
  const calendars = await interceptCalendars(page, { hold: true });
  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-room-card").first()).toBeVisible();
  const layout = await watchLayout(page);
  // While the calendars are silent there is only the date, and nothing to press.
  await expect(lineOf(page)).not.toContainText("·");
  await expect(buttonOf(page)).toHaveCount(0);
  const before = await lineOf(page).boundingBox();

  calendars.release();
  await expect(buttonOf(page)).toContainText(TITLES);
  const shifts = await layout.finish();
  expect(shifts.length).toBeGreaterThan(0);
  expect(
    shifts.filter(({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX),
  ).toEqual([]);
  const after = await lineOf(page).boundingBox();
  expect([after!.x, after!.y]).toEqual([before!.x, before!.y]);
  expect(Math.abs(after!.height - before!.height)).toBeLessThan(TOLERANCE_PX);
});

test("a finger may miss the line by a little", async ({ page, dashboard, hasTouch }) => {
  await page.goto(`${dashboard}/home`);
  await expect(buttonOf(page)).toContainText(TITLES);
  await (await watchLayout(page)).finish();
  const { x, y, width, height } = (await buttonOf(page).boundingBox())!;
  expect(width).toBeGreaterThan(FINGER_PX);
  const middle = y + height / 2;
  for (const reach of [-1, 1]) {
    const [left, top] = [x + 20, middle + (reach * (FINGER_PX - 1)) / 2];
    await (hasTouch ? page.touchscreen.tap(left, top) : page.mouse.click(left, top));
    await expect(page).toHaveURL(/\/topic-today$/);
    await page.goBack();
    await expect(buttonOf(page)).toBeVisible();
  }
});

for (const style of ["lamplight", "sky"])
  test(`only the title of a long event is cut in the style ${style}`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
    await interceptCalendars(page, {
      change: (message) => message.replace(new RegExp(TITLES, "g"), LONG_TITLE),
    });
    await page.goto(`${dashboard}/home`);
    await expect(buttonOf(page)).toContainText(LONG_TITLE);
    await (await watchLayout(page)).finish();
    expect(await heightOf(buttonOf(page))).toBeLessThan(FINGER_PX / 2);
    const { screen, content, end, header, icon, titleStart, cut } = await buttonOf(page).evaluate(
      (button, title) => {
        const line = button.querySelector(".line")!;
        const texts = [...line.querySelector("strong")!.childNodes];
        const text = texts.find(({ nodeType }) => nodeType === Node.TEXT_NODE)!;
        const range = document.createRange();
        range.setStart(text, text.textContent!.indexOf(title));
        range.setEnd(text, text.textContent!.length);
        const host = (button.getRootNode() as ShadowRoot).host;
        return {
          screen: window.innerWidth,
          content: document.documentElement.scrollWidth,
          end: button.getBoundingClientRect().right,
          header: host.getBoundingClientRect().right,
          icon: button.querySelector("ha-icon")!.getBoundingClientRect().width,
          titleStart: range.getBoundingClientRect().left,
          cut: line.getBoundingClientRect().right,
        };
      },
      LONG_TITLE,
    );
    expect(content).toBeLessThanOrEqual(screen);
    expect(icon).toBeGreaterThan(0);
    expect(cut - titleStart, "space for the beginning of the title").toBeGreaterThan(FINGER_PX);
    expect(end).toBeLessThanOrEqual(header - (style === "sky" ? SUN_PX : 0));
  });

test("without an event the open tasks are there", async ({ page, dashboard, homeAssistant }, {
  project,
}) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { leave_out: ["calendar.family", "calendar.work", "calendar.week_numbers"] },
  });
  await page.goto(`${dashboard}/home`);
  await expect(buttonOf(page)).toContainText(/· \d+ tasks? open/);
});

test.describe("on a narrow phone", () => {
  test.use({ viewport: { width: 360, height: 780 } });
  test.skip(({ isMobile }) => !isMobile, "only a phone is this narrow");

  test("our own words beside the date are never cut in any language", async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    // The style with the least space, because of its sun.
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "sky" });
    await interceptCalendars(page, {
      // As if the calendars had answered with something that is no list of events.
      change: (message) => message.replaceAll('"events":', '"nothing":'),
    });
    await page.goto(`${dashboard}/home`);
    await expect(lineOf(page)).toContainText(en.calendar_unreadable_short);
    // All of them at once, with a wide date.
    const texts = Object.keys(dictionaries).flatMap((language) => {
      const date = new Intl.DateTimeFormat(languageOf({ language }), {
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(new Date(2026, 8, 30, 12));
      const tasks = [5, 22, 88].map((count) => t({ language }, "open_tasks", { count }));
      return [t({ language }, "calendar_unreadable_short"), ...tasks].map(
        (text) => `${date} · ${text}`,
      );
    });
    const cut = await buttonOf(page).evaluate((button, all) => {
      const line = button.querySelector<HTMLElement>(".line")!;
      return all.filter((text) => {
        line.textContent = text;
        line.style.fontWeight = /\d+[^·]*$/.test(text.split("·")[1]!) ? "600" : "";
        return line.scrollWidth > line.clientWidth;
      });
    }, texts);
    expect(cut).toEqual([]);
  });
});
