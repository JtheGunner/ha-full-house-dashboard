import type { Locator, Page } from "@playwright/test";
import type { MomentConfig, MomentRule } from "../../src/core/config";
import { dictionaries, t } from "../../src/core/i18n";
import { en, type Locale } from "../../src/core/locales/en";
import { interceptCalendars } from "./support/calendars";
import { pickable } from "./support/card-picker";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test, type Press } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { takeControl } from "./support/take-control";
import { misfits, ownTexts } from "./support/text-fit";

/** From a jump in time to the change that is watched. */
const LEAD_MS = 3000;
const TOLERANCE_PX = 1;
/** The head of the area and a stage for two rows of tiles. */
const MEDIUM_PX = 172;
const FAMILY = "calendar.family";
const [BATH, HALL] = ["light.bath_ceiling", "light.entrance_ceiling"] as const;
/** The words that need no entity, all of them. */
const WORDS = ["events", "tasks", "weather", "lights", "openings"] as const;

const timed = (
  name: string,
  start: string,
  end: string,
  tiles: MomentRule["tiles"],
): MomentRule => ({
  name,
  when: { type: "time", start, end },
  tiles,
});
/** The invented home watches a film today from 20:30 to 22:30. */
const FILM: MomentRule = {
  name: "Film",
  when: { type: "calendar", calendar: FAMILY, search: "Filmabend", before: 30 },
  tiles: ["events", "media_player.living_tv"],
};
const DAY = timed("Day", "10:00", "19:00", ["weather", "openings"]);
const TALL: MomentRule = {
  name: "Tall",
  when: { type: "time", start: "19:00", end: "19:30" },
  cards: [{ type: "markdown", content: "Popcorn and blankets.\n\n".repeat(20) }],
};

/** This time today at home, where the events of the calendar are counted from. */
const today = (time: string): Date => {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zurich" }).format(new Date());
  const isSummer = /\+2$/.test(
    new Intl.DateTimeFormat("en", {
      timeZone: "Europe/Zurich",
      timeZoneName: "shortOffset",
    }).format(new Date()),
  );
  return new Date(`${day}T${time}:00+0${isSummer ? 2 : 1}:00`);
};

const area = (page: Page): Locator => page.locator("fh-moment-card");
const title = (page: Page): Locator => area(page).locator("h2");
const tiles = (page: Page): Locator => area(page).locator(".tile");
const rooms = (page: Page): Locator => page.locator("fh-room-card");
const topOf = async (target: Locator): Promise<number> => (await target.boundingBox())!.y;
const still = async (page: Page): Promise<void> => void (await (await watchLayout(page)).finish());

const show = (
  client: HomeAssistantClient,
  project: string,
  moment: MomentConfig,
): Promise<unknown> => saveDashboard(client, dashboardPath(project), { moment });

interface Saved {
  strategy?: { moment?: MomentConfig };
  full_house?: { moment?: MomentConfig };
}
const saved = (client: HomeAssistantClient, dashboard: string): Promise<Saved> =>
  client.call<Saved>("lovelace/config", { url_path: dashboard.slice(1) });

/**
 * Lets the time of the page jump to just before `time` and then run on. More at once would leave
 * Home Assistant no time to answer, and it would connect and draw everything again.
 */
async function goToJustBefore(page: Page, time: string): Promise<void> {
  const now = await page.evaluate(() => Date.now());
  await page.clock.fastForward(today(time).getTime() - LEAD_MS - now);
}

/** Where the first room is in every frame while the area fades from one content to the next. */
async function topsWhileFading(page: Page): Promise<number[]> {
  const [card, room] = await Promise.all([
    area(page).elementHandle(),
    rooms(page).first().elementHandle(),
  ]);
  return page.evaluate(
    ([card, room]) =>
      new Promise<number[]>((resolve) => {
        const tops: number[] = [];
        const look = (): void => {
          const isFading = card!.shadowRoot!.querySelector(".leaving, .entering") !== null;
          if (isFading) tops.push(room!.getBoundingClientRect().top);
          if (tops.length > 0 && !isFading) resolve(tops);
          else requestAnimationFrame(look);
        };
        look();
      }),
    [card, room] as const,
  );
}

async function openSettings(page: Page, press: Press, words: Locale = en): Promise<Locator> {
  await press(page.getByRole("button", { name: words.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: words.dashboard_settings });
  await press(
    dialog.locator("summary").filter({ has: page.getByText(words.moment, { exact: true }) }),
  );
  await expect(dialog.locator("fh-moment-settings")).toBeVisible();
  return dialog;
}
async function save(dialog: Locator, press: Press): Promise<void> {
  await press(dialog.getByRole("button", { name: en.save, exact: true }));
  await expect(dialog).toBeHidden();
}
const enable = (dialog: Locator): Locator =>
  dialog.locator("fh-moment-settings ha-selector-boolean ha-switch").first();
const edit = (dialog: Locator, press: Press, name: string): Promise<void> =>
  press(dialog.getByRole("button", { name: `${en.edit}: ${name}`, exact: true }));

test("the rooms stay where they are, whatever the area shows", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  await show(homeAssistant, project.name, { enabled: true, rules: [FILM, DAY, TALL] });
  const calendars = await interceptCalendars(page, { hold: true });
  // All of it within one greeting, whose length is not the same at every time of day.
  await page.clock.install({ time: today("18:40") });
  await page.goto(`${dashboard}/home`);
  await expect(rooms(page).first()).toBeVisible();
  await still(page);
  const top = await topOf(rooms(page).first());
  expect((await area(page).boundingBox())!.height).toBe(MEDIUM_PX);

  calendars.release();
  await expect(title(page)).toHaveText(["Day"]);
  await still(page);
  expect(await topOf(rooms(page).first())).toBeCloseTo(top, 0);

  const steps = [
    ["19:00", "Tall"],
    ["19:30", en.moment_otherwise],
    ["20:00", "Film"],
  ] as const;
  for (const [time, name] of steps) {
    await goToJustBefore(page, time);
    const tops = await topsWhileFading(page);
    await expect(title(page)).toHaveText([name]);
    expect(tops.length, `frames of the fade at ${time}`).toBeGreaterThan(5);
    const moved = tops.filter((now) => Math.abs(now - top) > TOLERANCE_PX);
    expect(moved, `the first room during the fade at ${time}`).toEqual([]);
    await still(page);
    expect(await topOf(rooms(page).first()), name).toBeCloseTo(top, 0);
  }
});

test("a card that is higher than the area opens in a popup", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await show(homeAssistant, project.name, { enabled: true, rules: [TALL] });
  await page.clock.install({ time: today("19:10") });
  await page.goto(`${dashboard}/home`);
  await press(area(page).getByRole("button", { name: en.moment_show_all }));
  const popup = page.getByRole("dialog", { name: "Tall" });
  await expect(popup.getByText("Popcorn and blankets.").last()).toBeAttached();
  await press(popup.getByRole("button", { name: en.close, exact: true }));
  await expect(popup).toBeHidden();
});

test("the area is set up with suggestions and switched off again", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/home`);
  await expect(rooms(page).first()).toBeVisible();
  await still(page);
  await expect(area(page)).toBeHidden();
  const top = await topOf(rooms(page).first());

  let dialog = await openSettings(page, press);
  await press(enable(dialog));
  await press(dialog.getByRole("button", { name: en.moment_suggest }));
  const names = [en.moment_morning, en.moment_day, en.moment_evening];
  await expect(dialog.locator("fh-moment-settings")).toContainText(
    t({}, "moment_suggested", { names: names.join(", ") }),
  );
  await save(dialog, press);
  await expect(tiles(page).first()).toBeVisible();
  await expect(title(page)).toHaveText(new RegExp(`^(${names.join("|")})$`));
  const { rules } = (await saved(homeAssistant, dashboard)).strategy!.moment!;
  expect(rules!.map(({ name }) => name)).toEqual(names);

  dialog = await openSettings(page, press);
  await press(enable(dialog));
  await save(dialog, press);
  await expect(area(page)).toBeHidden();
  await still(page);
  expect(await topOf(rooms(page).first())).toBeCloseTo(top, 0);
  expect((await saved(homeAssistant, dashboard)).strategy!.moment).toEqual({ rules });
});

test("Home Assistant's fields show and change when a rule applies", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  const christmas: MomentRule = {
    name: "Christmas",
    when: { type: "date", from: "12-01", to: "12-26", start: "17:00", end: "22:00" },
    tiles: ["weather"],
  };
  await show(homeAssistant, project.name, { enabled: true, rules: [DAY, christmas, FILM] });
  await page.goto(`${dashboard}/home`);
  const dialog = await openSettings(page, press);
  const settings = dialog.locator("fh-moment-settings");
  const times = settings.locator("ha-selector-time");

  await edit(dialog, press, "Day");
  await expect(times).toHaveCount(2);
  // Without seconds there are two fields for a time.
  await expect(times.first().locator("input")).toHaveCount(2);
  const hour = times.first().locator("input").first();
  await expect(hour).toHaveValue("10");
  await hour.fill("9");
  await hour.blur();

  await edit(dialog, press, "Christmas");
  await expect(settings.locator("ha-selector-date ha-date-input")).toHaveCount(2);
  await expect(times).toHaveCount(2);

  await edit(dialog, press, "Film");
  const minutes = settings.locator("ha-selector-number");
  await expect(settings.locator("ha-selector-entity").first()).toContainText("Familie");
  await expect(minutes).toHaveCount(2);
  const before = minutes.first().getByRole("spinbutton");
  await expect(before).toHaveValue("30");
  await before.fill("45");
  await before.blur();

  await save(dialog, press);
  const { moment } = (await saved(homeAssistant, dashboard)).strategy!;
  expect(moment!.rules).toEqual([
    { ...DAY, when: { ...DAY.when, start: "09:00" } },
    christmas,
    { ...FILM, when: { ...FILM.when, before: 45 } },
  ]);
});

test("after taking control changed rules reach the card", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await show(homeAssistant, project.name, {
    enabled: true,
    rules: [
      timed("Always", "00:00", "23:59", ["weather"]),
      timed("Late", "23:59", "00:00", ["weather"]),
    ],
  });
  await page.goto(`${dashboard}/home`);
  await expect(title(page)).toHaveText(/Always|Late/);
  await takeControl(page, press);

  const dialog = await openSettings(page, press);
  await expect(dialog).not.toContainText(t({}, "moment_needs_card", { card: en.card_moment_name }));
  for (const name of ["Always", "Late"])
    await press(dialog.getByRole("button", { name: `${en.remove}: ${name}`, exact: true }));
  await save(dialog, press);
  // Without loading the page again.
  await expect(title(page)).toHaveText([en.moment_otherwise]);
  expect((await saved(homeAssistant, dashboard)).full_house!.moment).toMatchObject({
    enabled: true,
  });
  await page.reload();
  await expect(title(page)).toHaveText([en.moment_otherwise]);
});

test("taken control of while the area is off, the card can be added by hand", async ({
  page,
  dashboard,
  press,
}) => {
  await page.goto(`${dashboard}/home`);
  await takeControl(page, press);
  const dialog = await openSettings(page, press);
  const note = t({}, "moment_needs_card", { card: en.card_moment_name });
  await expect(dialog).toContainText(note);
  await press(enable(dialog));
  await save(dialog, press);
  await expect(area(page)).toHaveCount(0);

  await page.goto(`${dashboard}/home?edit=1`);
  await press(page.getByRole("button", { name: "Add card" }).first());
  await press(page.getByRole("tab", { name: "By card" }));
  const picker = page.locator("hui-card-picker");
  await picker.getByRole("textbox").fill(en.card_moment_name);
  await press(pickable(picker, en.card_moment_name).locator(".overlay"));
  await press(page.locator("hui-dialog-edit-card").getByRole("button", { name: "Save" }));
  await expect(page.locator("hui-dialog-edit-card ha-dialog")).toBeHidden();

  await page.goto(`${dashboard}/home`);
  await expect(tiles(page).first()).toBeVisible();
  await expect(await openSettings(page, press)).not.toContainText(note);
});

test("fingers switch only what they can see", async ({ page, dashboard, hasTouch, homeAssistant }, {
  project,
}) => {
  test.skip(!hasTouch, "only a phone has fingers");
  await homeAssistant.call("call_service", {
    domain: "light",
    service: "turn_off",
    service_data: { entity_id: [BATH, HALL] },
  });
  const states = (): Promise<(string | undefined)[]> =>
    Promise.all([BATH, HALL].map((light) => homeAssistant.stateOf(light)));
  await show(homeAssistant, project.name, {
    enabled: true,
    rules: [timed("Bath", "08:00", "10:00", [BATH]), timed("Hall", "10:00", "12:00", [HALL])],
  });
  await page.clock.install({ time: today("09:50") });
  await page.goto(`${dashboard}/home`);
  await expect(title(page)).toHaveText(["Bath"]);
  await still(page);
  const { x, y } = (await tiles(page).first().boundingBox())!;
  const tap = (): Promise<void> => page.touchscreen.tap(x + 80, y + 30);

  // In the first half of the fade neither the old nor the new light takes a tap.
  await goToJustBefore(page, "10:00");
  await expect(area(page).locator(".layer.leaving")).toHaveCount(1);
  await tap();
  await expect(area(page).locator(".layer")).toHaveCount(1);
  await expect(title(page)).toHaveText(["Hall"]);
  expect(await states()).toEqual(["off", "off"]);
  await tap();
  await expect.poll(states).toEqual(["off", "on"]);

  const finger = await page.context().newCDPSession(page);
  const swipe = async (right: number, down: number): Promise<void> => {
    const [startX, startY, steps] = [x + 120, y + 40, 10];
    const touch = (type: "touchStart" | "touchMove", part: number): Promise<unknown> =>
      finger.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: [{ x: startX + right * part, y: startY + down * part }],
      });
    await touch("touchStart", 0);
    for (let step = 1; step <= steps; step++) await touch("touchMove", step / steps);
    await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await swipe(-100, 0);
  await expect(title(page)).toHaveText(["Bath"]);
  await expect(area(page).locator(".layer")).toHaveCount(1);
  await swipe(-5, -200);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect(title(page)).toHaveText(["Bath"]);
  expect(await states()).toEqual(["off", "on"]);
});

test.describe("on the narrowest phone", () => {
  test.use({ viewport: { width: 320, height: 700 } });
  test.skip(({ isMobile }) => !isMobile, "only a phone is this narrow");
  test.afterEach(({ homeAssistant }) => speak(homeAssistant, "en"));

  const speak = async (client: HomeAssistantClient, language: string): Promise<void> => {
    await client.call("frontend/set_user_data", { key: "language", value: { language } });
  };

  // Long words, long texts and another alphabet.
  for (const language of ["de", "hu", "pt", "ru"])
    test(`no text of the area is cut in ${language}`, async ({
      page,
      dashboard,
      press,
      homeAssistant,
    }, { project }) => {
      const words = dictionaries[language]!;
      const expectToFit = async (where: string): Promise<void> => {
        await still(page);
        const width = await page.evaluate(() => document.documentElement.scrollWidth);
        expect.soft(width, where).toBeLessThanOrEqual(320);
        const cut = await misfits(page, ownTexts(words));
        // The name of a tile may be cut, like that of any device. The bar at the bottom, whose
        // names are titles, is not made for a screen this narrow in every language.
        expect
          .soft(
            cut.filter((text) => !/\(span\.(name|title)\)$/.test(text)),
            where,
          )
          .toEqual([]);
      };
      await speak(homeAssistant, language);
      await page.addInitScript(
        (value) => localStorage.setItem("selectedLanguage", JSON.stringify(value)),
        language,
      );
      await show(homeAssistant, project.name, {
        enabled: true,
        height: "large",
        rules: [{ ...FILM, tiles: [...WORDS] }, TALL],
        otherwise: { tiles: [...WORDS] },
      });
      await page.clock.install({ time: today("19:40") });
      await page.goto(`${dashboard}/home`);
      await expect(title(page)).toHaveText([words.moment_otherwise]);
      await expect(tiles(page)).toHaveCount(WORDS.length);
      await expectToFit("without a rule");
      // The dots lead through all of the day: why it is shown is another text for each.
      for (const name of ["Tall", "Film"]) {
        await press(area(page).locator("button.dots"));
        await expect(title(page)).toHaveText([name]);
        await expectToFit(name);
      }
      const dialog = await openSettings(page, press, words);
      await press(dialog.getByRole("button", { name: words.moment_suggest }));
      await expectToFit("settings");
    });
});
