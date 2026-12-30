import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";

const DASHBOARD = { dashboard: { type: "custom:full-house" } };
const PORTRAIT = { width: 375, height: 812 };
const LANDSCAPE = { width: 812, height: 375 };
const NO_BARS = { top: 0, bottom: 0 };
const PHONE_BARS = { top: 40, bottom: 30 };
/** The least space that has to be visible between the status bar and a popup. */
const LEAST_GAP = 8;

type Bars = typeof PHONE_BARS;

/** Bars of the phone above the page, as the Android app tells Home Assistant about them. */
const toldByApp = async (page: Page, { top, bottom }: Bars): Promise<void> => {
  await page.addStyleTag({
    content: `:root {
      --app-safe-area-inset-top: ${top}px !important;
      --app-safe-area-inset-bottom: ${bottom}px !important;
    }`,
  });
};

/** Bars of the phone above the page, as a browser knows them, for example on an iPhone. */
const toldByBrowser = async (page: Page, { top, bottom }: Bars): Promise<void> => {
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, bottom } });
};

/** Where the popup lies once it has slid in. */
const placeOf = (popup: Locator): Promise<{ top: number; bottom: number }> =>
  popup.evaluate(async (dialog) => {
    await Promise.all(dialog.getAnimations().map(({ finished }) => finished));
    const { top, bottom } = dialog.getBoundingClientRect();
    return { top, bottom };
  });

/** Checks that the popup and what it shows, up to `last`, are clear of the bars of the phone. */
async function expectClear(page: Page, popup: Locator, last: Locator, bars: Bars): Promise<void> {
  await expect(popup).toBeVisible();
  await expect(last).toBeVisible();
  const place = await placeOf(popup);
  const { height } = page.viewportSize()!;
  expect(place.top).toBeGreaterThanOrEqual(bars.top + LEAST_GAP);
  expect(place.bottom).toBeLessThanOrEqual(height);

  const header = popup.locator("header");
  for (const part of await header.locator("h2, .circle, .tool").all()) {
    const box = (await part.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(place.top);
    expect(box.y + box.height).toBeLessThanOrEqual(place.bottom);
  }
  // Only tries whether the button can be reached.
  await header.getByRole("button", { name: en.close, exact: true }).click({ trial: true });

  // What is inside may still be loading and grow.
  await expect(async () => {
    await popup.locator(".body").evaluate((body) => {
      body.scrollTo({ top: body.scrollHeight, behavior: "instant" });
    });
    const box = (await last.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(place.top);
    expect(box.y + box.height).toBeLessThanOrEqual(Math.min(place.bottom, height - bars.bottom));
  }).toPass({ timeout: 5_000 });
}

async function openLight(page: Page, press: (target: Locator) => Promise<void>): Promise<Locator> {
  const card = page.locator("fh-entity-card").getByRole("button", { name: /^Deckenlicht/ });
  await press(card.first());
  return page.getByRole("dialog", { name: "Deckenlicht" });
}

for (const [source, tell] of [
  ["the app", toldByApp],
  ["the browser", toldByBrowser],
] as const)
  for (const [position, size] of [
    ["upright", PORTRAIT],
    ["sideways", LANDSCAPE],
  ] as const)
    test(`popups are clear of the bars of a phone held ${position}, told by ${source}`, async ({
      page,
      dashboard,
      press,
      homeAssistant,
    }) => {
      await page.setViewportSize(size);
      await savePlainDashboard(homeAssistant, dashboard.slice(1), [
        { type: "custom:fh-header-card", ...DASHBOARD },
        { type: "custom:fh-entity-card", entity: "light.kitchen_ceiling", ...DASHBOARD },
        { type: "custom:fh-room-card", room: "wohnzimmer", ...DASHBOARD },
      ]);
      await page.goto(`${dashboard}/plain`);
      await tell(page, PHONE_BARS);
      const close = async (popup: Locator): Promise<void> => {
        await press(popup.getByRole("button", { name: en.close, exact: true }));
        await expect(popup).toBeHidden();
      };

      await test.step("a device and the popup editor", async () => {
        const popup = await openLight(page, press);
        await expectClear(page, popup, popup.locator(".foot .details"), PHONE_BARS);
        await press(popup.getByRole("button", { name: en.edit_popup }));
        const save = popup.getByRole("button", { name: en.save, exact: true });
        await expectClear(page, popup, save, PHONE_BARS);
        await close(popup);
      });
      await test.step("a list", async () => {
        await press(page.getByRole("button", { name: /^Wohnzimmer/ }));
        const popup = page.getByRole("dialog", { name: "Wohnzimmer" });
        await expectClear(page, popup, popup.locator("fh-entity-card").last(), PHONE_BARS);
        await close(popup);
      });
      await test.step("the settings after taking control", async () => {
        await press(page.getByRole("button", { name: en.dashboard_settings }));
        const settings = page.getByRole("dialog", { name: en.dashboard_settings });
        const save = settings.getByRole("button", { name: en.save, exact: true });
        await expectClear(page, settings, save, PHONE_BARS);
      });
    });

test("without bars a popup keeps its place", async ({ page, dashboard, press }) => {
  await page.goto(`${dashboard}/room-kuche`);
  const popup = await openLight(page, press);
  await expectClear(page, popup, popup.locator(".foot .details"), NO_BARS);
  const { width, height } = page.viewportSize()!;
  const { top, bottom } = await placeOf(popup);
  expect(top).toBe(24);
  if (width <= 600) expect(bottom).toBe(height);
  else expect(bottom).toBeLessThanOrEqual(height - 24);
});
