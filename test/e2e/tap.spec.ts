import type { Locator, Page } from "@playwright/test";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, savePlainDashboard } from "./support/dashboards";
import { fingerOn } from "./support/finger";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { changeState, stateOf } from "./support/states";

const LEAK = "binary_sensor.bath_leak";
const PLAYER = "media_player.living_tv";
const PREVIOUS_TRACK = 16;
const VOLUME = 4 | 8;
const SOURCES = 2048;
const INK = "sensor.printer_black";
/** In the order of their tiles. */
const TILES = ["climate.bath_heating", "fan.kitchen_purifier", "fan.bedroom_fan"];

test.use({ hasTouch: true });

const turn = (client: HomeAssistantClient, way: "on" | "off", entity_id: string) =>
  client.call("call_service", {
    domain: entity_id.split(".")[0],
    service: `turn_${way}`,
    service_data: { entity_id },
  });
const isOn = async (entity: string): Promise<boolean> => (await stateOf(entity)).state !== "off";
const still = async (page: Page): Promise<void> => void (await watchLayout(page));
const dialogOn = (page: Page): Locator => page.getByRole("dialog");

/** Holds a finger on the target while the home changes, and lifts it over what lies there then. */
async function pressWhile(
  page: Page,
  target: Locator,
  change: () => Promise<unknown>,
): Promise<{ again: () => Promise<void> }> {
  await still(page);
  const finger = await fingerOn(page, target);
  const before = await finger.below();
  expect(before).not.toBe("");
  await finger.down();
  await change();
  // Else the test would prove nothing.
  await expect.poll(finger.below).not.toBe(before);
  await still(page);
  expect(await finger.below(), "another button is below the finger").not.toBe("");
  await finger.up();
  await page.waitForTimeout(500);
  return {
    again: async () => {
      await finger.down();
      await finger.up();
    },
  };
}

test.describe("what has moved below a finger takes no tap", () => {
  test.beforeEach(async ({ homeAssistant }) => {
    for (const tile of TILES) await turn(homeAssistant, "on", tile);
  });
  test.afterEach(async ({ homeAssistant }) => {
    await changeState(LEAK, "off");
    for (const tile of TILES) await turn(homeAssistant, "off", tile);
  });
  const switchOf = (page: Page, name: string): Locator =>
    page.locator("fh-active-card").getByRole("switch", { name });

  test("in the list of hints", async ({ page, dashboard, homeAssistant }, { project }) => {
    await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
      { type: "custom:fh-hints-card" },
    ]);
    await page.goto(`${dashboard}/plain`);
    const first = page.locator("fh-hints-card .line").first();
    await expect(first).toBeVisible();
    const press = await pressWhile(page, first, () => changeState(LEAK, "on"));
    await expect(dialogOn(page)).toHaveCount(0);
    await press.again();
    await expect(dialogOn(page)).toBeVisible();
  });

  test("on the page Household", async ({ page, dashboard }) => {
    const { state } = await stateOf(INK);
    await changeState(INK, "80");
    try {
      await page.goto(`${dashboard}/topic-household`);
      const lines = page.locator("fh-household-card .line");
      await expect(lines.filter({ hasText: "Drucker" })).toBeVisible();
      await pressWhile(page, lines.last(), () => changeState(INK, "3"));
      await expect(dialogOn(page)).toHaveCount(0);
    } finally {
      await changeState(INK, state);
    }
  });

  for (const [name, going] of [
    ["when the one before it goes", TILES[0]!],
    ["when its own device goes", TILES[1]!],
  ] as const)
    test(`on the tiles of Active now, ${name}`, async ({ page, dashboard, homeAssistant }, {
      project,
    }) => {
      await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
        { type: "custom:fh-active-card" },
      ]);
      await page.goto(`${dashboard}/plain`);
      const purifier = switchOf(page, "Luftreiniger Küche");
      await expect(purifier).toBeVisible();
      await expect(switchOf(page, "Ventilator Schlafzimmer")).toBeVisible();
      const press = await pressWhile(page, purifier, () => turn(homeAssistant, "off", going));
      for (const tile of TILES) expect(await isOn(tile), tile).toBe(tile !== going);
      await press.again();
      await expect.poll(() => isOn(TILES[2]!)).toBe(false);
    });

  test("in a popup, when a button goes", async ({ page, dashboard, homeAssistant, press }, {
    project,
  }) => {
    const { state, attributes } = await stateOf(PLAYER);
    const features = Number(attributes.supported_features);
    await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
      { type: "custom:fh-entity-card", entity: PLAYER },
    ]);
    try {
      await page.goto(`${dashboard}/plain`);
      await press(page.locator("fh-entity-card").getByRole("button").first());
      const previous = dialogOn(page).getByRole("button", { name: "Previous" });
      await expect(previous).toBeVisible();
      await pressWhile(page, previous, () =>
        changeState(PLAYER, state, { supported_features: features & ~PREVIOUS_TRACK }),
      );
      expect((await stateOf(PLAYER)).state).toBe(state);
    } finally {
      await changeState(PLAYER, state, { supported_features: features });
    }
  });

  test("in a popup, on a list of the browser", async ({ page, dashboard, homeAssistant, press }, {
    project,
  }) => {
    const { state, attributes } = await stateOf(PLAYER);
    const features = Number(attributes.supported_features) | SOURCES;
    await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
      { type: "custom:fh-entity-card", entity: PLAYER },
    ]);
    const choice = { source_list: ["TV", "Radio"], source: "TV" };
    try {
      await changeState(PLAYER, state, { ...choice, supported_features: features });
      await page.goto(`${dashboard}/plain`);
      await press(page.locator("fh-entity-card").getByRole("button").first());
      const list = dialogOn(page).getByRole("combobox", { name: "Source" });
      await expect(list).toBeVisible();
      const isOpen = (): Promise<boolean> => list.evaluate((select) => select.matches(":open"));
      const { again } = await pressWhile(
        page,
        dialogOn(page).getByRole("button", { name: "Mute" }),
        () =>
          changeState(PLAYER, state, {
            volume_level: null,
            supported_features: features & ~VOLUME,
          }),
      );
      expect(await isOpen()).toBe(false);
      await again();
      await expect.poll(isOpen).toBe(true);
    } finally {
      await changeState(PLAYER, state, { ...attributes, source_list: null, source: null });
    }
  });

  test("when another card pushes it away", async ({ page, dashboard, homeAssistant }, {
    project,
  }) => {
    await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
      { type: "custom:fh-hints-card" },
      { type: "custom:fh-hints-card" },
    ]);
    await page.goto(`${dashboard}/plain`);
    const second = page.locator("fh-hints-card").nth(1).locator("button").last();
    await expect(second).toBeVisible();
    await pressWhile(page, second, () => changeState(LEAK, "on"));
    await expect(dialogOn(page)).toHaveCount(0);
  });
});
