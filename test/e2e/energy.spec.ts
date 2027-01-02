import type { Locator, Page } from "@playwright/test";
import { relative } from "../../src/core/ago";
import type { TopicsConfig } from "../../src/core/config";
import { asTitle, t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { saveDashboard } from "./support/dashboards";
import { deviceOf } from "./support/devices";
import {
  daysBefore,
  MEASURED,
  movedByAnswers,
  ONLY_DEVICES,
  USED,
  withoutEnergySources,
  WITHOUT_SUPPLIER,
} from "./support/energy";
import { expect, test } from "./support/fixtures";
import { asGuest } from "./support/guest";
import { watchLayout } from "./support/layout";
import { entryOf } from "./support/pages-settings";
import { changeState, stateOf } from "./support/states";

const ENERGY = en.field_energy;
const TOLERANCE_PX = 1;

/** As the card names it. */
const YESTERDAY = asTitle(relative({}, 1, "day"));

const DISHWASHER = "Geschirrspüler";
const WASHER = "Steckdose Waschmaschine";
const DESK = "Arbeitsplatz";
const FREEZER = "Tiefkühler";
const FRIDGE = "Kühlschrank Leistung";
const ALL = t({}, "all_devices", { count: 7 });

const tile = (page: Page): Locator => page.locator("fh-field-card", { hasText: ENERGY });
const card = (page: Page): Locator => page.locator("fh-energy-page-card");
const bars = (page: Page): Locator => card(page).locator(".bars li");
/** The number above a caption, without those that only keep a place. */
const figure = (page: Page, label: string): Locator =>
  card(page)
    .locator(".stack > dl > div")
    .filter({ has: page.getByText(label, { exact: true }) })
    .locator("dd");
const consumers = (page: Page): Locator =>
  card(page).locator(".column", {
    has: page.getByRole("heading", { name: en.title_uses_most, exact: true }),
  });
const names = (page: Page): Locator => consumers(page).locator("li .name");
const line = (page: Page, name: string): Locator =>
  consumers(page).getByRole("button", { name: new RegExp(`^${name}`) });

/** Seven days, of which the last has a value once its first hour is over. */
async function expectWeek(page: Page, before: string[]): Promise<void> {
  await expect(bars(page)).toHaveText([...daysBefore(before), /^\s*(\d+\.?\d*|–)\s/]);
  const today = (await bars(page).last().locator("span").first().innerText()).trim();
  await expect(figure(page, en.today)).toHaveText(today === "–" ? "–" : `${today} kWh`);
  const heights = await bars(page)
    .locator(".bar")
    .evaluateAll((all) => all.slice(0, -1).map((bar) => bar.getBoundingClientRect().height));
  expect(Math.max(...heights)).toBeCloseTo(96, 0);
  expect(new Set(heights.map(Math.round)).size).toBeGreaterThan(1);
}

const expectNoSidewaysScroll = async (page: Page): Promise<void> =>
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);

/** Over the bar, so that Home Assistant keeps the page it leaves. */
async function leave(page: Page, press: (target: Locator) => Promise<void>): Promise<void> {
  await press(entryOf(page, en.bar_home));
  await expect(tile(page)).toBeVisible();
  await expect(card(page)).toHaveCount(0);
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`the tile opens the page, and both say the same in ${colorScheme}`, async ({
    page,
    dashboard,
    press,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(`${dashboard}/home`);
    await expect(tile(page).locator(".figure")).toHaveText("640 W");
    await expect(tile(page).locator(".label")).toHaveText("From the grid · Solar 1.8 kW");
    await expect(entryOf(page, ENERGY)).toHaveAccessibleName(ENERGY);

    await press(tile(page));
    await expect(page).toHaveURL(/\/topic-energy$/);
    await expect(entryOf(page, ENERGY)).toHaveAttribute("aria-current", "page");
    for (const name of [en.now, en.title_electricity, en.title_week, en.title_uses_most])
      await expect(card(page).getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(card(page).locator(".large")).toHaveText("640 W");
    await expect(card(page).getByText(en.from_grid, { exact: true })).toBeVisible();
    await expect(figure(page, en.use)).toHaveText("2.5 kW");
    await expect(figure(page, en.solar)).toHaveText("1.8 kW");
    await expect(card(page)).toContainText("0.28 CHF/kWh · Next hour 0.24 CHF/kWh");
    await expect(card(page)).toContainText(t({}, "carbon_per_kwh", { amount: "86" }));
    await expect(card(page)).toContainText(en.week_use);
    await expectWeek(page, USED);
    await expect(figure(page, en.solar_today)).toHaveText(/^(\d+\.?\d* kWh|–)$/);
    await expect(figure(page, en.cost_today)).toHaveText(/^(CHF\s\d+\.\d\d|–)$/);
    await expect(names(page)).toHaveText([DISHWASHER, WASHER, DESK, FREEZER, ALL]);
    await expect(line(page, DISHWASHER)).toContainText("1.2 kW · Küche");
    await (await watchLayout(page)).finish();
    await expectNoSidewaysScroll(page);
  });

  test(`without a meter of the home, devices say what they measure in ${colorScheme}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }) => {
    await page.emulateMedia({ colorScheme });
    await saveDashboard(homeAssistant, dashboard.slice(1), { topics: ONLY_DEVICES });
    await withoutEnergySources(homeAssistant, async () => {
      await page.goto(`${dashboard}/home`);
      await expect(tile(page).locator(".figure")).toHaveText("1.8 kW");
      await expect(tile(page).locator(".label")).toHaveText("Measured at 7 devices");
      await press(tile(page));
      await expect(page).toHaveURL(/\/topic-energy$/);
      await expect(card(page).locator(".large")).toHaveText("1.8 kW");
      await expect(card(page)).toContainText(t({}, "measured_at", { count: 7 }));
      await expect(card(page).getByRole("heading", { name: en.title_week_measured })).toBeVisible();
      await expectWeek(page, MEASURED);
      await expect(figure(page, YESTERDAY)).toHaveText(daysBefore(MEASURED).at(-1)!);
      await expect(
        card(page).getByRole("heading", { name: en.title_electricity, exact: true }),
      ).toHaveCount(0);
      await expect(figure(page, en.solar)).toHaveCount(0);
      await expect(figure(page, en.cost_today)).toHaveCount(0);
      await (await watchLayout(page)).finish();
      await expectNoSidewaysScroll(page);
    });
  });
}

test("one device that measures is not enough for a page", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  const others = ["washer_plug", "dryer_plug", "fridge", "dishwasher", "boiler", "desk"];
  const sources: Record<string, string> = { ...WITHOUT_SUPPLIER };
  for (const other of others)
    sources[await deviceOf(homeAssistant, `sensor.${other}_power`)] = "leave_out";
  await saveDashboard(homeAssistant, dashboard.slice(1), {
    topics: { fields: { energy: "show" }, sources },
  });
  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-field-card", { hasText: en.topic_good_to_know })).toContainText(
    FREEZER,
  );
  await expect(entryOf(page, en.topic_security)).toBeVisible();
  await expect(tile(page)).toHaveCount(0);
  await expect(entryOf(page, ENERGY)).toHaveCount(0);
});

test("somebody who is no administrator sees the same figures", async ({
  page,
  browser,
  dashboard,
  homeAssistant,
}) => {
  const said = async (on: Page): Promise<string[]> => {
    await on.goto(`${dashboard}/home`);
    await expect(tile(on).locator(".label")).toContainText("1.8 kW");
    const texts = await tile(on).locator(".figure, .label").allInnerTexts();
    await on.goto(`${dashboard}/topic-energy`);
    await expect(entryOf(on, ENERGY)).toHaveAttribute("aria-current", "page");
    await expect(figure(on, en.use)).toHaveText("2.5 kW");
    await expectWeek(on, USED);
    return [...texts, ...(await card(on).locator(".large, dd, li").allInnerTexts())];
  };
  const own = await said(page);
  await asGuest(browser, homeAssistant, async (guest) => expect(await said(guest)).toEqual(own));
});

for (const [home, topics, figures, week] of [
  ["a meter", {}, ["2.5 kW", "1.8 kW"], USED],
  ["devices only", ONLY_DEVICES, [], MEASURED],
  // Home Assistant knows the meter, but the user has left it out of the dashboard.
  ["a meter that is left out", ONLY_DEVICES, [], MEASURED],
] satisfies [string, TopicsConfig, string[], string[]][])
  test(`nothing moves while the answers arrive in a home with ${home}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }) => {
    await saveDashboard(homeAssistant, dashboard.slice(1), { topics });
    const check = async (): Promise<void> => {
      expect(await movedByAnswers(page, `${dashboard}/topic-energy`, daysBefore(week)[0]!)).toEqual(
        [],
      );
      for (const text of figures)
        await expect(card(page).locator("dd", { hasText: text })).toBeVisible();
      if (topics === ONLY_DEVICES) {
        await expect(figure(page, YESTERDAY)).toHaveText(daysBefore(MEASURED).at(-1)!);
        await expect(card(page).getByText(en.from_grid, { exact: true })).toHaveCount(0);
        for (const label of [en.use, en.solar, en.solar_today, en.cost_today])
          await expect(figure(page, label)).toHaveCount(0);
      }

      // What was kept for the answers is given free once everything is known from the start.
      await expect(card(page).locator(".reserved")).not.toHaveCount(0);
      await leave(page, press);
      await press(entryOf(page, ENERGY));
      await expectWeek(page, week);
      await expect(card(page).locator(".reserved")).toHaveCount(0);
    };
    if (home === "devices only") await withoutEnergySources(homeAssistant, check);
    else await check();
  });

test("the devices keep their place until the page is opened again", async ({
  page,
  dashboard,
  press,
}) => {
  const [desk, fridge] = ["sensor.desk_power", "sensor.fridge_power"];
  const before = [await stateOf(desk), await stateOf(fridge)];
  await page.goto(`${dashboard}/topic-energy`);
  const first = [DISHWASHER, WASHER, DESK, FREEZER, ALL];
  await expect(names(page)).toHaveText(first);
  try {
    await changeState(desk, "2000");
    await expect(line(page, DESK)).toContainText("2 kW");
    await expect(names(page)).toHaveText(first);
    await leave(page, press);
    // While nobody looks: the page still has the states of when it was left.
    await changeState(fridge, "3000");
    await expect(tile(page)).toBeVisible();
    await press(entryOf(page, ENERGY));
    await expect(names(page)).toHaveText([FRIDGE, DESK, DISHWASHER, WASHER, ALL]);
  } finally {
    await changeState(desk, before[0]!.state);
    await changeState(fridge, before[1]!.state);
  }
});

test("a device opens its popup, and back leads to the page", async ({ page, dashboard, press }) => {
  await page.goto(`${dashboard}/home`);
  await press(tile(page));
  await press(line(page, DISHWASHER));
  const popup = page.getByRole("dialog", { name: DISHWASHER });
  await expect(popup).toBeVisible();
  await expect(popup).toContainText("1,150 W");
  await expect(page.locator("ha-more-info-dialog")).toHaveCount(0);
  await page.goBack();
  await expect(popup).toBeHidden();
  await expect(page).toHaveURL(/\/topic-energy$/);
  await expect(names(page)).toHaveCount(5);
});

test("the last line opens all devices in place", async ({ page, dashboard, press }) => {
  await page.goto(`${dashboard}/topic-energy`);
  const opener = line(page, ALL);
  await expect(opener).toHaveAttribute("aria-expanded", "false");
  await expectWeek(page, USED);
  // In the middle, so that the press itself scrolls nothing.
  await opener.evaluate((button) => button.scrollIntoView({ block: "center" }));
  const layout = await watchLayout(page, "h2, li");
  await press(opener);
  await expect(names(page)).toHaveText([
    ...[DISHWASHER, WASHER, DESK, FREEZER, ALL],
    ...[FRIDGE, "Steckdose Wäschetrockner", "Boiler"],
  ]);
  // Only the cards below the page give way.
  const moved = (await layout.finish()).filter(
    ({ card: name, position }) =>
      position > TOLERANCE_PX && !/^fh-(found-link|navigation)-card/.test(name),
  );
  expect(moved).toEqual([]);
  await expect(page).toHaveURL(/\/topic-energy$/);
  await press(opener);
  await expect(names(page)).toHaveCount(5);
});
