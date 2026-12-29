import type { Locator, Page } from "@playwright/test";
import { pickable } from "./support/card-picker";
import { expect, test } from "./support/fixtures";

const LIGHT = "light.kitchen_ceiling";

/** The popup of the ceiling light, opened from the page of its room. */
async function openPopup(page: Page, press: (target: Locator) => Promise<void>): Promise<Locator> {
  const card = page.locator("fh-entity-card").getByRole("button", { name: /^Deckenlicht/ });
  await press(card.first());
  const popup = page.getByRole("dialog", { name: "Deckenlicht" });
  await expect(popup).toBeVisible();
  return popup;
}

test("the back button closes a popup and stays on the page", async ({ page, dashboard, press }) => {
  await page.goto(`${dashboard}/home`);
  await press(page.locator("fh-room-card").getByRole("button", { name: /^Küche/ }));
  await expect(page).toHaveURL(`${dashboard}/room-kuche`);

  const popup = await openPopup(page, press);
  await page.goBack();

  await expect(popup).toBeHidden();
  await expect(page).toHaveURL(`${dashboard}/room-kuche`);
  await expect(page.locator("fh-entity-card").first()).toBeVisible();
});

test("a card added in the popup editor is still there after a reload", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/room-kuche`);
  const popup = await openPopup(page, press);
  await expect(popup.locator("hui-markdown-card")).toHaveCount(0);

  await press(popup.getByRole("button", { name: "Customise popup" }));
  const editor = popup.locator("fh-popup-editor");
  await press(editor.getByRole("button", { name: "Card", exact: true }));
  const picker = editor.locator("hui-card-picker");
  await expect(picker, "Home Assistant's card picker").toBeVisible();
  await picker.getByRole("textbox").fill("Markdown");
  await press(pickable(picker, "Markdown").locator(".overlay"));
  await expect(picker).toBeHidden();
  await press(editor.getByRole("button", { name: "Save" }));
  await expect(editor).toBeHidden();

  await page.reload();
  const reopened = await openPopup(page, press);
  await expect(reopened.locator("hui-markdown-card")).toBeVisible();
  const saved = await homeAssistant.call("lovelace/config", { url_path: dashboard.slice(1) });
  expect(saved).toMatchObject({
    strategy: { popups: { entities: { [LIGHT]: {} } } },
  });
});
