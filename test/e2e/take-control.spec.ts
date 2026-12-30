import type { Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";

const TYPE = "custom:full-house";
const LIGHT = "light.kitchen_ceiling";

interface Saved {
  strategy?: object;
  full_house?: { style?: string; popups?: object };
  views: object[];
}

type Press = (target: ReturnType<Page["locator"]>) => Promise<void>;

const saved = (client: HomeAssistantClient, dashboard: string): Promise<Saved> =>
  client.call<Saved>("lovelace/config", { url_path: dashboard.slice(1) });

/** The styles of all our cards on the page; one entry when they agree. */
const looks = (page: Page): Promise<(string | null)[]> =>
  page
    .locator("fh-header-card, fh-heading-card, fh-room-card, fh-entity-card")
    .evaluateAll((cards) => [...new Set(cards.map((card) => card.getAttribute("look")))]);

/** Through Home Assistant's own menu and dialogs. */
async function takeControl(page: Page, press: Press): Promise<void> {
  await press(page.getByRole("button", { name: "Open dashboard menu" }));
  await press(page.getByRole("menuitem", { name: "Edit dashboard" }));
  await press(
    page
      .locator("ha-dialog", { has: page.locator("fh-settings-editor") })
      .getByRole("button", { name: "Menu" }),
  );
  await press(page.getByRole("menuitem", { name: "Take control" }));
  const confirm = page
    .locator("hui-dialog-save-config")
    .getByRole("button", { name: "Take control" });
  await press(confirm);
  await expect(confirm).toBeHidden();
  // Home Assistant is in edit mode now, where the gear would have no use.
  await expect(page.locator("fh-header-card").first()).toBeVisible();
  await expect(page.getByRole("button", { name: en.dashboard_settings })).toHaveCount(0);
  await press(page.locator("hui-root").getByRole("button", { name: "Done" }));
}

async function chooseStyle(page: Page, press: Press, label: string): Promise<void> {
  await press(page.getByRole("button", { name: en.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: en.dashboard_settings });
  await expect(dialog).toBeVisible();
  await press(dialog.locator("ha-selector-select").first());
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
  await expect(page.getByRole("button", { name: en.dashboard_settings })).toHaveCount(0);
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

  // The gear keeps clear of the sun and is large enough for a finger.
  const gear = page.getByRole("button", { name: en.dashboard_settings });
  const box = (await gear.boundingBox())!;
  expect(Math.round(Math.min(box.width, box.height))).toBeGreaterThanOrEqual(44);
  const sun = await page.locator("fh-header-card").evaluate((element) => {
    const style = getComputedStyle(element, "::before");
    const [size, end] = [style.width, style.right].map(parseFloat);
    // The disc is smaller than the square with its light, see background.spec.ts.
    const middle = element.getBoundingClientRect().right - end! - size! / 2;
    return middle - size! / 2 / 1.9;
  });
  expect(box.x + box.width).toBeLessThanOrEqual(sun);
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
