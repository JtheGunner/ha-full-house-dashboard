import type { Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import {
  dashboardPath,
  ownerOfWatch,
  saveDashboard,
  savePlainDashboard,
} from "./support/dashboards";
import { deviceOf } from "./support/devices";
import { WITHOUT_SUPPLIER } from "./support/energy";
import { expect, test, type Press } from "./support/fixtures";
import { asGuest } from "./support/guest";
import { watchLayout } from "./support/layout";
import { entryOf, nameField, namesOf, openPages, save } from "./support/pages-settings";
import { openSettingsGroup } from "./support/settings";
import { takeControl } from "./support/take-control";

const TYPE = "custom:full-house";
const LIGHT = "light.kitchen_ceiling";
const WASHER = "Waschmaschine";

interface Saved {
  strategy?: object;
  full_house?: { style?: string; popups?: object; topics?: object; light_pairs?: object };
  views: object[];
}

const saved = (client: HomeAssistantClient, dashboard: string): Promise<Saved> =>
  client.call<Saved>("lovelace/config", { url_path: dashboard.slice(1) });

/** The styles of all our cards on the page; one entry when they agree. */
const looks = (page: Page): Promise<(string | null)[]> =>
  page
    .locator("fh-header-card, fh-heading-card, fh-room-card, fh-entity-card")
    .evaluateAll((cards) => [...new Set(cards.map((card) => card.getAttribute("look")))]);

async function chooseStyle(page: Page, press: Press, label: string): Promise<void> {
  await press(page.getByRole("button", { name: en.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: en.dashboard_settings });
  await expect(dialog).toBeVisible();
  const look = await openSettingsGroup(dialog, "style_and_background", press);
  await press(look.locator("ha-selector-select").first());
  await press(page.getByText(label, { exact: true }).last());
  await press(dialog.getByRole("button", { name: en.save, exact: true }));
  await expect(dialog).toBeHidden();
}

test("after taking control the style is changed in one place and stays", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/home`);
  await expect.poll(() => looks(page)).toEqual(["lamplight"]);
  await takeControl(page, press);
  const before = await saved(homeAssistant, dashboard);
  expect(before.strategy).toBeUndefined();
  expect(before.full_house).toEqual({ type: TYPE });

  // Without loading the page again: the cards are still those of the strategy.
  await chooseStyle(page, press, en.style_sky);
  await expect.poll(() => looks(page)).toEqual(["sky"]);
  const after = await saved(homeAssistant, dashboard);
  expect(after.full_house).toEqual({ type: TYPE, style: "sky" });
  expect(after.views).toEqual(before.views);

  await page.reload();
  await expect.poll(() => looks(page)).toEqual(["sky"]);
  expect(await page.evaluate(() => document.documentElement.dataset.fhStyle)).toBe("sky");
  await page.goto(`${dashboard}/room-kuche`);
  await expect.poll(() => looks(page)).toEqual(["sky"]);
});

test("a dashboard taken over before there was a block is changed in one place, too", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const copy = (style: string): object => ({ dashboard: { type: TYPE, style } });
  await savePlainDashboard(homeAssistant, dashboard.slice(1), [
    { type: "custom:fh-header-card", ...copy("rooms") },
    { type: "markdown", content: "Mine" },
    { type: "custom:fh-room-card", room: "wohnzimmer", ...copy("focus") },
  ]);
  const { views } = await saved(homeAssistant, dashboard);
  await page.goto(`${dashboard}/plain`);
  await expect.poll(() => looks(page)).toEqual(["rooms", "focus"]);
  await chooseStyle(page, press, en.style_sky);
  await expect.poll(() => looks(page)).toEqual(["sky"]);
  const after = await saved(homeAssistant, dashboard);
  expect(after).toEqual({ views, full_house: { type: TYPE, style: "sky" } });

  // The gear is large enough for a finger.
  const box = (await page.getByRole("button", { name: en.dashboard_settings }).boundingBox())!;
  expect(Math.round(Math.min(box.width, box.height))).toBeGreaterThanOrEqual(44);
});

test("a popup is customised after taking control", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await savePlainDashboard(homeAssistant, dashboard.slice(1), [
    { type: "custom:fh-entity-card", entity: LIGHT, dashboard: { type: TYPE } },
  ]);
  const open = async () => {
    await press(
      page
        .locator("fh-entity-card")
        .getByRole("button", { name: /^Deckenlicht/ })
        .first(),
    );
    return page.getByRole("dialog", { name: /Deckenlicht/ });
  };
  await page.goto(`${dashboard}/plain`);
  const popup = await open();
  await press(popup.getByRole("button", { name: en.edit_popup }));
  await press(popup.getByRole("button", { name: `${en.hide}: ${en.history}` }));
  await press(popup.getByRole("button", { name: en.save, exact: true }));
  await expect(popup.locator("fh-popup-editor")).toBeHidden();
  await page.reload();
  const reopened = await open();
  await expect(reopened.locator("fh-light-controls")).toBeVisible();
  await expect(reopened.getByRole("heading", { name: en.history })).toHaveCount(0);
  expect((await saved(homeAssistant, dashboard)).full_house).toMatchObject({
    popups: { entities: { [LIGHT]: {} } },
  });
});

test("a choice on what was found counts for all cards after taking control", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/home`);
  const machine = page.locator("fh-active-card fh-appliance-card", { hasText: WASHER });
  await expect(machine).toBeVisible();
  await takeControl(page, press);
  const before = await saved(homeAssistant, dashboard);

  // Without loading the page again: the gear leads to the page.
  await press(page.getByRole("button", { name: en.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: en.dashboard_settings });
  await openSettingsGroup(dialog, "found", press);
  await press(dialog.getByRole("link", { name: en.found }));
  await expect(page).toHaveURL(/\/topic-found$/);
  const card = page.locator("fh-found-card");
  await expect(card).toContainText(en.found_note_by_hand);
  await press(card.getByRole("button", { name: `${en.leave_out}: ${WASHER}` }));
  await expect(card.getByRole("button", { name: `${en.show}: ${WASHER}` })).toBeVisible();
  await expect
    .poll(async () => (await saved(homeAssistant, dashboard)).full_house)
    .toMatchObject({ type: TYPE, topics: { leave_out: [expect.stringContaining("washer")] } });
  expect((await saved(homeAssistant, dashboard)).views).toEqual(before.views);

  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-room-card").first()).toBeVisible();
  await expect(machine).toHaveCount(0);
  await page.goto(`${dashboard}/topic-found`);
  await press(card.getByRole("button", { name: new RegExp(`^${en.found_left_out}`) }));
  await press(card.getByRole("button", { name: `${en.show}: ${WASHER}` }));
  // Loading another page would break off what is being saved.
  await expect
    .poll(async () => (await saved(homeAssistant, dashboard)).full_house?.topics ?? {})
    .not.toHaveProperty("leave_out");
  await page.goto(`${dashboard}/home`);
  await expect(machine).toBeVisible();
});

test("a suggestion can be decided after taking control", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  // Else the question whose the watch is would be among the first three.
  const owner = await ownerOfWatch(homeAssistant, "person.ben");
  // With the supplier of electricity, it would be clear that energy is shown.
  const owned = { ...owner, sources: WITHOUT_SUPPLIER };
  await saveDashboard(homeAssistant, dashboard.slice(1), { topics: owned });
  await page.goto(`${dashboard}/home`);
  await takeControl(page, press);
  const before = await saved(homeAssistant, dashboard);
  const line = page.locator("fh-suggestions-card");
  await press(line.getByRole("button"));
  await expect(page).toHaveURL(/\/topic-found$/);
  const card = page.locator("fh-found-card");
  await press(card.getByRole("button", { name: new RegExp(`^${en.show}: ${en.field_energy} · `) }));
  await expect
    .poll(async () => (await saved(homeAssistant, dashboard)).full_house?.topics)
    .toEqual({ ...owned, fields: { energy: "show" } });
  await press(card.getByRole("button", { name: new RegExp(`^${en.keep_apart}: `) }));
  await expect
    .poll(async () => (await saved(homeAssistant, dashboard)).full_house?.light_pairs)
    .toEqual({ "light.entrance_ceiling": false });
  await page.goto(`${dashboard}/home`);
  await page.reload();
  await expect(line).toHaveText(t({}, "count_suggestions", { count: 1 }));

  await press(line.getByRole("button"));
  await press(card.getByRole("button", { name: `${en.leave_out}: Pool`, exact: true }));
  await expect
    .poll(async () => (await saved(homeAssistant, dashboard)).full_house?.topics)
    .toEqual({
      ...owned,
      fields: { energy: "show" },
      sources: {
        ...WITHOUT_SUPPLIER,
        [await deviceOf(homeAssistant, "sensor.pool_ph")]: "leave_out",
      },
    });
  expect((await saved(homeAssistant, dashboard)).views).toEqual(before.views);

  await page.goto(`${dashboard}/home`);
  await page.reload();
  await expect(page.locator("fh-topic-card").first()).toBeVisible();
  await (await watchLayout(page)).finish();
  await expect(line).toBeAttached();
  await expect(line).toBeHidden();
});

test("the tiles of Projects and Technology stay for administrators after taking control", async ({
  page,
  browser,
  dashboard,
  press,
  homeAssistant,
}) => {
  const names = [en.field_development, en.field_technology];
  const tile = (on: Page, name: string) => on.locator("fh-field-card", { hasText: name });
  await page.goto(`${dashboard}/home`);
  await takeControl(page, press);
  await page.reload();
  for (const name of names) {
    await expect(tile(page, name)).toBeVisible();
    await expect(entryOf(page, name)).toBeVisible();
  }

  await asGuest(browser, homeAssistant, async (guest) => {
    await guest.goto(`${dashboard}/home`);
    await expect(guest.locator("fh-topic-card").first()).toBeVisible();
    await expect(entryOf(guest, en.topic_security)).toBeVisible();
    for (const name of names) {
      await expect(tile(guest, name)).toBeHidden();
      await expect(entryOf(guest, name)).toHaveCount(0);
    }
  });
});

test("a page is renamed after taking control, on its tile and in the bar", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  const NAME = "Chores";
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    views: [{ title: "Garden", path: "garden", cards: [] }],
  });
  await page.goto(`${dashboard}/home`);
  await takeControl(page, press);
  const before = await saved(homeAssistant, dashboard);

  // Without loading the page again: the cards are still those of the strategy.
  const dialog = await openPages(page, press);
  await expect(namesOf(dialog)).toHaveText([
    en.bar_home,
    en.today,
    en.topic_household,
    en.topic_security,
    en.field_energy,
    en.field_development,
    en.field_technology,
    "Garden",
    // Not in the bar: nobody has said yet whose the watch is.
    en.field_activity,
  ]);
  // Home Assistant edits the pages of the user now.
  await expect(dialog.getByRole("button", { name: `${en.move}: Garden` })).toBeVisible();
  await expect(dialog.getByRole("button", { name: `${en.edit}: Garden` })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: `${en.remove}: Garden` })).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: en.add_page })).toHaveCount(0);
  await (await nameField(dialog, press, en.topic_household)).fill(NAME);
  await save(dialog, press);

  const tile = page.locator("fh-topic-card", { hasText: NAME });
  for (const isReloaded of [false, true]) {
    if (isReloaded) await page.reload();
    await expect(tile).toBeVisible();
    await expect(entryOf(page, NAME)).toBeVisible();
    await expect(entryOf(page, en.topic_household)).toHaveCount(0);
  }
  const after = await saved(homeAssistant, dashboard);
  expect(after.full_house).toMatchObject({ topics: { names: { household: NAME } } });
  expect(after.views).toEqual(before.views);
  // The title of the page is a card that the user changes there.
  await press(tile);
  await expect(page.locator("fh-header-card h1")).toHaveText(en.topic_household);
});

test("a name given before taking control gives way to the usual one", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { names: { household: "Chores" } },
    bar: { home: "Base" },
  });
  await page.goto(`${dashboard}/home`);
  await takeControl(page, press);
  await page.reload();
  const tile = (name: string) => page.locator("fh-topic-card", { hasText: name });
  await expect(tile("Chores")).toBeVisible();
  for (const name of ["Base", "Chores"]) await expect(entryOf(page, name)).toBeVisible();

  const dialog = await openPages(page, press);
  for (const [name, usual] of [
    ["Base", en.bar_home],
    ["Chores", en.topic_household],
  ] as const) {
    await (await nameField(dialog, press, name)).fill("");
    await expect(namesOf(dialog).filter({ hasText: usual })).toHaveCount(1);
  }
  await save(dialog, press);
  for (const isReloaded of [false, true]) {
    if (isReloaded) await page.reload();
    await expect(tile(en.topic_household)).toBeVisible();
    for (const name of [en.bar_home, en.topic_household])
      await expect(entryOf(page, name)).toBeVisible();
    for (const name of ["Base", "Chores"]) await expect(entryOf(page, name)).toHaveCount(0);
  }
});
