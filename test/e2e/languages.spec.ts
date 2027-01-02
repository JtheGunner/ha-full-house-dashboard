import type { Locator, Page } from "@playwright/test";
import { dictionaries } from "../../src/core/i18n";
import type { HomeAssistantClient } from "./support/client";
import { ownerOfWatch, saveDashboard, savePlainDashboard } from "./support/dashboards";
import {
  daysBefore,
  MEASURED,
  movedByAnswers,
  ONLY_DEVICES,
  USED,
  withoutEnergySources,
} from "./support/energy";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { misfits, ownTexts } from "./support/text-fit";

/** Long words, long texts, another alphabet, and one without spaces. */
const LANGUAGES = ["de", "fr", "hu", "ru", "zh-Hans"];
const LIGHT = "light.bath_ceiling";
const MACHINE = "sensor.washer_state";
/** A device of the invented home that is suggested without a field. */
const NO_FIELD = "Pool";
const TOLERANCE_PX = 1;
/** Below its middle, where the text stands, the ring is narrower than at its widest. */
const INSIDE_OF_RING = 0.85;

interface State {
  entity_id: string;
  state: string;
  attributes: object;
}

const PAGES = [
  ["home", "fh-topic-card"],
  ["topic-today", "fh-today-page-card"],
  ["topic-household", "fh-household-card"],
  ["topic-security", "fh-security-card"],
  ["topic-energy", "fh-energy-page-card"],
  ["topic-projects", "fh-field-page-card"],
  ["topic-technology", "fh-field-page-card"],
  ["topic-activity", "fh-activity-page-card"],
  ["topic-found", "fh-found-card"],
] as const;

test.use({ viewport: { width: 360, height: 780 } });
test.skip(({ isMobile }) => !isMobile, "only a phone is this narrow");

const speak = (client: HomeAssistantClient, language: string): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "language", value: { language } });

/** The browser remembers the language, too, and shows it until the user's is known. */
async function choose(page: Page, client: HomeAssistantClient, language: string): Promise<void> {
  await speak(client, language);
  await page.addInitScript(
    (value) => localStorage.setItem("selectedLanguage", JSON.stringify(value)),
    language,
  );
}

/** Fonts and cards are there and stand still. */
const still = async (page: Page): Promise<void> => void (await watchLayout(page));

/** Nothing of ours is wider than the screen or its place, and none of our words is cut. */
async function expectToFit(page: Page, language: string, where: string): Promise<void> {
  const [content, screen] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect.soft(content, where).toBeLessThanOrEqual(screen!);
  expect.soft(await misfits(page, ownTexts(dictionaries[language]!)), where).toEqual([]);
}

/** A number that is cut looks like another one, and `misfits` knows only our words. */
const cutIn = (texts: Locator): Promise<string[]> =>
  texts.evaluateAll((all) =>
    all
      .filter(
        ({ scrollWidth, clientWidth, scrollHeight, clientHeight }) =>
          scrollWidth > clientWidth + 1 || scrollHeight > clientHeight + 1,
      )
      .map(({ textContent }) => textContent.replace(/\s+/g, " ").trim()),
  );

// The language belongs to the user, so every other test would see it, too.
test.afterEach(async ({ homeAssistant }) => {
  await speak(homeAssistant, "en");
});

for (const language of LANGUAGES)
  test(`every text fits on a narrow phone in ${language}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }) => {
    const words = dictionaries[language]!;
    await choose(page, homeAssistant, language);
    const topics = await ownerOfWatch(homeAssistant, "person.demo");
    await saveDashboard(homeAssistant, dashboard.slice(1), { topics });
    for (const [path, card] of PAGES) {
      await page.goto(`${dashboard}/${path}`);
      await expect(page.locator(card).first()).toBeVisible();
      if (path === "home") {
        const { good_morning, good_afternoon, good_evening, good_night } = words;
        const greetings = [good_morning, good_afternoon, good_evening, good_night].join("|");
        await expect(page.locator("fh-header-card h1")).toHaveText(new RegExp(`^(${greetings})`));
        await expect(page.locator("fh-suggestions-card button")).toBeVisible();
      }
      await still(page);
      await expectToFit(page, language, path);
      if (path === "home") {
        const heights = await page
          .locator("fh-room-card")
          .evaluateAll((tiles) => tiles.slice(1).map((tile) => tile.clientHeight));
        expect.soft(new Set(heights).size, `heights of the rooms: ${heights}`).toBe(1);
        const energy = page.locator("fh-field-card", { hasText: words.field_energy });
        await expect(energy.locator(".figure")).toContainText("640");
        expect.soft(await cutIn(energy.locator(".name, .figure, .label")), path).toEqual([]);
      }
      if (path === "topic-energy") {
        const energy = page.locator(card);
        // The cost comes with the last answer.
        await expect(energy.locator(".stack > dl:not(.reserved *) dd")).toHaveCount(5);
        await expect(energy.locator(".bars li").first()).toContainText(/\d/);
        await press(energy.locator("button[aria-expanded]"));
        await still(page);
        await expectToFit(page, language, "topic-energy with all devices");
        expect.soft(await cutIn(energy.locator(".large, dd, .label, .name")), path).toEqual([]);
      }
    }

    // Still on "What was found": everything that opens, the question of a suggestion and an answer.
    const found = page.locator("fh-found-card");
    const answer = (does: string): Promise<void> =>
      press(found.getByRole("button", { name: `${does}: ${NO_FIELD}`, exact: true }));
    await press(found.locator("h2 button"));
    await press(found.locator("button.rest"));
    await answer(words.show);
    await expect(found.locator(".answers")).toContainText(words.found_where);
    await still(page);
    await expectToFit(page, language, "topic-found with all open");
    await answer(words.field_environment);
    await expect(found.locator("li.item", { hasText: NO_FIELD })).toContainText(words.found_chosen);
    await still(page);
    await expectToFit(page, language, "topic-found with an answer");

    await page.goto(`${dashboard}/room-kuche`);
    await press(
      page
        .locator("fh-entity-card")
        .getByRole("button", { name: /^Deckenlicht/ })
        .first(),
    );
    const popup = page.getByRole("dialog", { name: "Deckenlicht" });
    await expect(popup.getByRole("button", { name: words.edit_popup })).toBeVisible();
    await still(page);
    await expectToFit(page, language, "popup of a light");
    await press(popup.getByRole("button", { name: words.close, exact: true }));
    await expect(popup).toBeHidden();

    await press(
      page
        .locator("fh-entity-card")
        .getByRole("button", { name: /^Heizung/ })
        .first(),
    );
    const dial = page.getByRole("dialog", { name: "Heizung" }).locator("fh-dial");
    await expect(dial).toBeVisible();
    await still(page);
    await expectToFit(page, language, "popup of a heating");
    const [note, ring] = await dial.evaluate(({ shadowRoot }) =>
      [".note", ".ring"].map(
        (part) => shadowRoot!.querySelector(part)!.getBoundingClientRect().width,
      ),
    );
    expect.soft(note, "the text in the ring").toBeLessThan(ring! * INSIDE_OF_RING);

    // Our own dialog for the settings; before taking control, the same editor is in that of Home Assistant.
    await savePlainDashboard(homeAssistant, dashboard.slice(1), [
      { type: "custom:fh-header-card", dashboard: { type: "custom:full-house" } },
    ]);
    await page.goto(`${dashboard}/plain`);
    await press(page.getByRole("button", { name: words.dashboard_settings }));
    const settings = page.getByRole("dialog", { name: words.dashboard_settings });
    await settings.locator("fh-settings-editor .layout").waitFor();
    if (await settings.locator(".nav").isVisible()) {
      const tabs = settings.locator('.nav [role="tab"]');
      const count = await tabs.count();
      for (let index = 0; index < count; index++) {
        const tab = tabs.nth(index);
        const id = (await tab.getAttribute("data-tab")) ?? String(index);
        await press(tab);
        await still(page);
        await expectToFit(page, language, `settings/${id}`);
      }
    } else {
      const closed = settings.locator("details:not([open]) > summary");
      await expect(closed.first()).toBeVisible();
      while ((await closed.count()) > 0) await press(closed.first());
      await still(page);
      await expectToFit(page, language, "settings");
    }
  });

for (const language of LANGUAGES)
  test(`nothing moves on the page of energy in ${language} while its answers arrive`, async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    // So narrow that what the preferences bring needs two lines where one was enough before.
    await page.setViewportSize({ width: 320, height: 780 });
    await choose(page, homeAssistant, language);
    const url = `${dashboard}/topic-energy`;
    expect
      .soft(await movedByAnswers(page, url, daysBefore(USED)[0]!), "a home with a meter")
      .toEqual([]);
    await saveDashboard(homeAssistant, dashboard.slice(1), { topics: ONLY_DEVICES });
    await withoutEnergySources(homeAssistant, async () =>
      expect
        .soft(await movedByAnswers(page, url, daysBefore(MEASURED)[0]!), "devices only")
        .toEqual([]),
    );
  });

test("switching a light moves no card in Russian", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const turnOff = (): Promise<unknown> =>
    homeAssistant.call("call_service", {
      domain: "light",
      service: "turn_off",
      service_data: { entity_id: LIGHT },
    });
  await choose(page, homeAssistant, "ru");
  await turnOff();
  await page.goto(`${dashboard}/home`);
  const tile = page.locator("fh-room-card", { hasText: "Badezimmer" });
  const light: Locator = tile.getByRole("button", { name: "Deckenlicht Badezimmer" });
  // Otherwise the press may scroll the page, which moves every card. In the middle, where the bar
  // at the bottom does not cover it.
  await light.evaluate((target) => target.scrollIntoView({ block: "center" }));
  for (const state of ["on", "off"]) {
    const layout = await watchLayout(page);
    await press(light);
    await expect.poll(() => homeAssistant.stateOf(LIGHT)).toBe(state);
    const shifts = await layout.finish();
    expect(shifts.length).toBeGreaterThan(0);
    const moved = shifts.filter(
      ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
    );
    expect(moved, `cards that moved while the light was turned ${state}`).toEqual([]);
    await expectToFit(page, "ru", `home with the light ${state}`);
  }
});

test("a machine that cannot be reached says so in full in German", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  const states = await homeAssistant.call<State[]>("get_states");
  const machine = states.find(({ entity_id }) => entity_id === MACHINE)!;
  const setState = async (state: string): Promise<void> => {
    const { ok } = await fetch(`${process.env.E2E_URL}/api/states/${MACHINE}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.E2E_TOKEN}` },
      body: JSON.stringify({ state, attributes: machine.attributes }),
    });
    expect(ok).toBe(true);
  };
  await choose(page, homeAssistant, "de");
  await setState("unavailable");
  try {
    await page.goto(`${dashboard}/topic-household`);
    const card = page.locator("fh-appliance-card", { hasText: "Waschmaschine" });
    await expect(card).toContainText(dictionaries.de!.device_not_reachable);
    await still(page);
    await expectToFit(page, "de", "topic-household");
  } finally {
    await setState(machine.state);
  }
});
