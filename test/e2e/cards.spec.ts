import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";

const ROOM = { type: "custom:fh-room-card", room: "wohnzimmer" };
const PICKABLE = [
  en.card_active_name,
  en.card_entity_name,
  en.card_devices_name,
  en.card_header_name,
  en.card_heading_name,
  en.card_room_name,
];

const savedCards = async (client: HomeAssistantClient, url_path: string): Promise<object[]> => {
  const { views } = await client.call<{ views: { sections: { cards: object[] }[] }[] }>(
    "lovelace/config",
    { url_path },
  );
  return views[0]!.sections[0]!.cards;
};

/** A card in Home Assistant's card picker; before 2026.12 it was no button with a name. */
const pickable = (picker: Locator, name: string): Locator =>
  picker.locator(".card").filter({ has: picker.page().getByText(name, { exact: true }) });

/** Picks an entry of Home Assistant's own list with a search field. */
async function choose(page: Page, field: Locator, text: string): Promise<void> {
  await field.click();
  await page.getByPlaceholder(/^Search/).fill(text);
  await page.getByRole("option", { name: text }).first().click();
}

test("a room card from the card picker keeps what was changed in its editor", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const path = dashboard.slice(1);
  await savePlainDashboard(homeAssistant, path, []);
  await page.goto(`${dashboard}/plain?edit=1`);
  await press(page.getByRole("button", { name: "Add card" }));
  await press(page.getByRole("tab", { name: "By card" }));
  const picker = page.locator("hui-card-picker");
  await picker.getByRole("textbox").fill("Full House");
  for (const name of PICKABLE) await expect(pickable(picker, name)).toBeVisible();
  await expect(picker.locator("fh-room-card .name")).toHaveText("Wohnzimmer");
  await press(pickable(picker, en.card_room_name).locator(".overlay"));

  const editor = page.locator("fh-card-editor");
  await editor.getByRole("textbox", { name: en.name, exact: true }).fill("Den");
  await press(editor.getByRole("button", { name: en.buttons_take_over }));
  const list = editor.locator("ha-selector-object");
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await press(list.getByRole("listitem").first().locator("ha-icon-button").first());
  const button = page.locator("dialog-form");
  for (const text of [en.entity, en.icon, en.as_device, en.tap])
    await expect(button.getByText(text, { exact: true }).first()).toBeVisible();
  await choose(page, button.locator("ha-icon-picker"), "mdi:sofa");
  await press(button.getByRole("button", { name: "Save" }));
  await expect(button.getByText(en.as_device)).toBeHidden();
  await press(page.locator("hui-dialog-edit-card").getByRole("button", { name: "Save" }));
  await expect(editor).toBeHidden();

  await page.goto(`${dashboard}/plain`);
  await expect(page.locator("fh-room-card .name")).toHaveText("Den");
  const [card] = await savedCards(homeAssistant, path);
  expect(card).toEqual({
    ...ROOM,
    name: "Den",
    buttons: [
      { entity: "light.living_group", icon: "mdi:sofa" },
      { entity: "media_player.living_tv" },
      { entity: "climate.living_heating" },
    ],
  });
});

test("the editor of a card forgets an attribute that the new entity does not have", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const path = dashboard.slice(1);
  const value = { value_entity: "climate.living_heating", value_attribute: "current_temperature" };
  await savePlainDashboard(homeAssistant, path, [{ ...ROOM, ...value }]);
  await page.goto(`${dashboard}/plain?edit=1`);
  // The button lies below a layer that opens the editor, too.
  await page.getByRole("button", { name: "Edit card" }).dispatchEvent("click");
  const editor = page.locator("fh-card-editor");
  await expect(editor.locator("ha-selector-attribute")).toBeVisible();
  await choose(page, editor.locator("ha-entity-picker").nth(1), "Kaffeemaschine");
  await press(page.locator("hui-dialog-edit-card").getByRole("button", { name: "Save" }));
  await expect(editor).toBeHidden();
  expect(await savedCards(homeAssistant, path)).toEqual([
    { ...ROOM, value_entity: "switch.coffee" },
  ]);
});

test("cards on a plain dashboard work without its pages and leave the bar alone", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const path = dashboard.slice(1);
  const barColor = (): Promise<string> =>
    page.locator("hui-root .header").evaluate((bar) => getComputedStyle(bar).backgroundColor);
  await savePlainDashboard(homeAssistant, path, [{ type: "heading", heading: "Plain" }]);
  await page.goto(`${dashboard}/plain`);
  await page.locator("hui-heading-card").waitFor();
  const own = await barColor();

  const toggle = { entity: "switch.coffee", tap_action: { action: "toggle" } };
  const tap_action = { action: "navigate", navigation_path: `${dashboard}/plain?arrived` };
  await savePlainDashboard(homeAssistant, path, [
    { type: "custom:fh-header-card" },
    ROOM,
    { ...ROOM, room: "kuche", buttons: [toggle], tap_action },
  ]);
  await page.reload();
  await press(page.getByRole("button", { name: /^Wohnzimmer/ }));
  const popup = page.getByRole("dialog", { name: "Wohnzimmer" });
  await expect(popup.locator("fh-entity-card").first()).toBeVisible();
  expect(await barColor()).toBe(own);
  await page.goBack();
  await expect(popup).toBeHidden();

  const before = await homeAssistant.stateOf(toggle.entity);
  await press(page.getByRole("button", { name: /^Kaffeemaschine Küche/ }));
  await expect.poll(() => homeAssistant.stateOf(toggle.entity)).not.toBe(before);
  await press(page.getByRole("button", { name: /^Küche/ }));
  await expect(page).toHaveURL(`${dashboard}/plain?arrived`);
});

test("a card on an own page takes the style of its dashboard", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    style: "sky",
    views: [{ title: "Own", path: "own", cards: [ROOM] }],
  });
  await page.goto(`${dashboard}/own`);
  await expect(page.locator("fh-room-card")).toHaveAttribute("look", "sky");
  expect(await page.evaluate(() => document.documentElement.dataset.fhStyle)).toBe("sky");
});

test("own buttons of a room card stay large enough and apart", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  const entities = ["living_ceiling", "living_bulb_1", "living_bulb_2", "living_group"];
  const lights = [...entities, "kitchen_ceiling", "kitchen_counter", "bath_ceiling"];
  const buttons = lights.map((id) => ({ entity: `light.${id}` }));
  await savePlainDashboard(homeAssistant, dashboard.slice(1), [
    { ...ROOM, buttons },
    { ...ROOM, buttons, grid_options: { columns: 3 } },
    { type: "custom:fh-heading-card", heading: "Heading", icon: "mdi:sofa" },
  ]);
  await page.goto(`${dashboard}/plain`);
  await expect(page.locator("fh-room-card .device")).toHaveCount(2 * buttons.length);
  for (const card of await page.locator("fh-room-card").all()) {
    const problems = await card.evaluate((element) => {
      const tile = element.getBoundingClientRect();
      const devices = [...element.shadowRoot!.querySelectorAll<HTMLElement>(".device")];
      const boxes = [element.shadowRoot!.querySelector(".open")!, ...devices].map((button) =>
        button.getBoundingClientRect(),
      );
      const isOutside = (box: DOMRect): boolean =>
        box.left < tile.left || box.right > tile.right || box.bottom > tile.bottom;
      const overlaps = (a: DOMRect, b: DOMRect): boolean =>
        a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return {
        small: devices.filter(
          ({ offsetWidth, offsetHeight }) => Math.min(offsetWidth, offsetHeight) < 36,
        ).length,
        outside: boxes.filter(isOutside).length,
        overlapping: boxes.filter((a, i) => boxes.slice(i + 1).some((b) => overlaps(a, b))).length,
      };
    });
    expect(problems).toEqual({ small: 0, outside: 0, overlapping: 0 });
  }

  const offset = await page.locator("fh-heading-card h2").evaluate((heading) => {
    const middle = ({ top, bottom }: DOMRect): number => (top + bottom) / 2;
    const text = document.createRange();
    text.selectNode(heading.lastChild!);
    const icon = heading.querySelector("ha-icon")!.getBoundingClientRect();
    return Math.abs(middle(icon) - middle(text.getBoundingClientRect()));
  });
  expect(offset, "the icon of a heading is beside its text").toBeLessThan(2);
});
