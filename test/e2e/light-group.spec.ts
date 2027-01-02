import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

/** The floor lamps of the invented home, and the group that has both. */
const GROUP = "light.living_group";
const FIRST = "light.living_bulb_1";
const SECOND = "light.living_bulb_2";
const CEILING = "light.living_ceiling";

const cardOf = (page: Page, name: string): Locator =>
  page.locator("fh-entity-card", {
    has: page.getByRole("button", { name: new RegExp(`^${name}`) }),
  });

test.afterEach(({ homeAssistant }) =>
  homeAssistant.call("call_service", {
    domain: "light",
    service: "turn_on",
    target: { entity_id: [GROUP, CEILING] },
  }),
);

test("each light of a group has a card behind it, and is switched alone", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/room-wohnzimmer`);
  const names = page.locator("fh-devices-card").first().locator("fh-entity-card .name");
  await expect(names).toHaveText(["Stehlampen", "Stehlampe 1", "Stehlampe 2", "Deckenlicht"]);
  const group = cardOf(page, "Stehlampen");
  await expect(group.locator(".label")).toHaveText(/^\d+ % · 2 lights$/);
  await expect(cardOf(page, "Deckenlicht").locator(".label")).toHaveText(/^\d+ %$/);

  const first = cardOf(page, "Stehlampe 1");
  const layout = await watchLayout(page);
  await press(first.getByRole("switch"));
  await expect.poll(() => homeAssistant.stateOf(FIRST)).toBe("off");
  await expect(first.locator(".label")).toHaveText("Off");
  for (const other of [SECOND, GROUP, CEILING])
    expect(await homeAssistant.stateOf(other), other).toBe("on");
  await press(group.getByRole("switch"));
  await expect.poll(() => homeAssistant.stateOf(SECOND)).toBe("off");
  await expect(group.locator(".label")).toHaveText("Off · 2 lights");
  for (const { card, position, height } of await layout.finish())
    expect.soft(Math.max(position, height), card).toBeLessThanOrEqual(1);
});
