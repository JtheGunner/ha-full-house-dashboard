import type { Locator, Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { openSettingsGroup } from "./support/settings";

/** A switch in the wall of the invented home, and the lamp that gets its power from it. */
const SWITCH = "light.entrance_ceiling";
const LAMP = "light.entrance_lamp";
const PAIRED = { light_pairs: { [SWITCH]: LAMP } };
const NAME = "Bogenlampe";
/** The switch, as it is called without its lamp. */
const SWITCH_NAME = "Licht";

const turn = (
  client: HomeAssistantClient,
  service: "turn_on" | "turn_off",
  entity_id = SWITCH,
): Promise<unknown> =>
  client.call("call_service", { domain: "light", service, target: { entity_id } });
const savedPairs = async (client: HomeAssistantClient, dashboard: string): Promise<unknown> => {
  const { strategy } = await client.call<{ strategy: { light_pairs?: object } }>(
    "lovelace/config",
    { url_path: dashboard.slice(1) },
  );
  return strategy.light_pairs;
};
const brightnessOf = async (client: HomeAssistantClient): Promise<unknown> => {
  const states =
    await client.call<{ entity_id: string; attributes: { brightness?: number } }[]>("get_states");
  return states.find(({ entity_id }) => entity_id === LAMP)?.attributes.brightness;
};
const cardOf = (page: Page, name: string): Locator =>
  page.locator("fh-entity-card", {
    has: page.getByRole("button", { name: new RegExp(`^${name}`) }),
  });

test.beforeEach(({ homeAssistant }) => turn(homeAssistant, "turn_off"));
test.afterEach(({ homeAssistant }) => turn(homeAssistant, "turn_off"));

test("a suggestion makes a lamp and its switch one light", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/topic-found`);
  const name = `${en.connect}: ${t({}, "found_pair", { room: "Eingang" })}`;
  const connect = page.locator("fh-found-card").getByRole("button", { name, exact: true });
  await press(connect);
  await expect(connect).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => savedPairs(homeAssistant, dashboard)).toEqual(PAIRED.light_pairs);

  await page.goto(`${dashboard}/room-eingang`);
  await expect(cardOf(page, NAME)).toBeVisible();
  await expect(cardOf(page, NAME)).toContainText("Off");
  await expect(cardOf(page, SWITCH_NAME)).toHaveCount(0);
});

test("the light is switched at the switch, and a brightness waits for the lamp", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await saveDashboard(homeAssistant, dashboard.slice(1), PAIRED);
  await page.goto(`${dashboard}/room-eingang`);
  const card = cardOf(page, NAME);
  await expect(card).toContainText("Off");
  const layout = await watchLayout(page);
  await press(card.getByRole("switch"));
  await expect.poll(() => homeAssistant.stateOf(SWITCH)).toBe("on");
  // The lamp needs a moment, in which the light is simply on.
  await expect(card).toContainText("On");
  await expect(card).not.toContainText(en.lamp_not_reachable);
  await expect(card).toContainText(/\d+ %/, { timeout: 10_000 });
  for (const { card: moved, position, height } of await layout.finish())
    expect.soft(Math.max(position, height), moved).toBeLessThanOrEqual(1);
  await press(card.getByRole("switch"));
  await expect.poll(() => homeAssistant.stateOf(LAMP)).toBe("unavailable");
  await expect(card).toContainText("Off");

  await press(card.getByRole("button", { name: new RegExp(`^${NAME}`) }));
  const popup = page.getByRole("dialog", { name: NAME });
  const slider = popup.getByRole("slider", { name: en.brightness, exact: true });
  const box = (await slider.boundingBox())!;
  const position = { x: box.width * 0.8, y: box.height / 2 };
  await slider.click({ position });
  const chosen = Number(await slider.getAttribute("aria-valuenow"));
  expect(chosen).toBeGreaterThan(70);
  await expect.poll(() => homeAssistant.stateOf(SWITCH)).toBe("on");
  await expect.poll(() => brightnessOf(homeAssistant), { timeout: 10_000 }).toBeGreaterThan(178);
  await expect(slider).toHaveAttribute("aria-valuenow", String(chosen));
});

test("a tap that asks first turns on a lamp that was turned off on its own", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const tap_action = { action: "toggle", confirmation: { text: "Switch the lamp?" } };
  await savePlainDashboard(homeAssistant, dashboard.slice(1), [
    { type: "custom:fh-entity-card", entity: LAMP, tap_action, dashboard: PAIRED },
  ]);
  await turn(homeAssistant, "turn_on");
  await expect.poll(() => homeAssistant.stateOf(LAMP), { timeout: 10_000 }).toBe("on");
  await turn(homeAssistant, "turn_off", LAMP);
  await page.goto(`${dashboard}/plain`);
  const card = cardOf(page, NAME);
  await expect(card).toContainText("Off");
  const tap = async (): Promise<void> => {
    await press(card.getByRole("button", { name: new RegExp(`^${NAME}`) }));
    await expect(page.getByText("Switch the lamp?")).toBeVisible();
    await press(page.getByRole("button", { name: "OK", exact: true }));
    await expect(page.getByText("Switch the lamp?")).toBeHidden();
  };
  await tap();
  await expect.poll(() => homeAssistant.stateOf(LAMP)).toBe("on");
  expect(await homeAssistant.stateOf(SWITCH)).toBe("on");
  await expect(card).toContainText(/\d+ %/);
  await tap();
  await expect.poll(() => homeAssistant.stateOf(SWITCH)).toBe("off");
});

test("a pair is released in the settings, and stays two lights", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await saveDashboard(homeAssistant, dashboard.slice(1), PAIRED);
  await page.goto(`${dashboard}/home`);
  await press(page.getByRole("button", { name: en.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: en.dashboard_settings });
  const editor = page.locator("fh-settings-editor");
  await openSettingsGroup(dialog, "light_pairs", press);
  const row = editor.locator("ul[data-list=light_pairs] > li");
  await expect(row).toContainText(NAME);
  await expect(row).toContainText(SWITCH_NAME);
  await press(row.getByRole("button", { name: new RegExp(`^${en.release}`) }));
  await expect(row).toHaveCount(0);
  await press(dialog.getByRole("button", { name: en.save }));
  // Closing goes back in the history, which would stop the next page from loading.
  await expect(dialog).toBeHidden();
  await expect.poll(() => page.evaluate(() => history.state?.fhPopup)).toBeUndefined();
  await expect.poll(() => savedPairs(homeAssistant, dashboard)).toEqual({ [SWITCH]: false });

  await page.goto(`${dashboard}/room-eingang`);
  await expect(cardOf(page, NAME)).toBeVisible();
  await expect(cardOf(page, SWITCH_NAME)).toBeVisible();
  await page.goto(`${dashboard}/topic-found`);
  await expect(page.locator("fh-found-card")).toContainText("Pool");
  await expect(page.locator("fh-found-card")).not.toContainText(
    t({}, "found_pair", { room: "Eingang" }),
  );
});
