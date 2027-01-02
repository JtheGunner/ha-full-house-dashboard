import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { openSettingsGroup } from "./support/settings";

const LIGHT = "light.bath_ceiling";

const rgb = (hex: string): string =>
  `rgb(${[1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16)).join(", ")})`;
const background = (element: Locator): Promise<string> =>
  element.evaluate((node) => getComputedStyle(node).backgroundColor);
const token = (page: Page, name: string): Promise<string> =>
  page.evaluate(
    (name) => getComputedStyle(document.documentElement).getPropertyValue(`--fh-${name}`),
    name,
  );

/** What the user profile of Home Assistant does when a theme is chosen there. */
const chooseTheme = (page: Page, theme: string, dark?: boolean): Promise<void> =>
  page.evaluate(
    (detail) => {
      const root = document.querySelector("home-assistant")!;
      root.dispatchEvent(new CustomEvent("settheme", { detail }));
    },
    { theme, dark },
  );

test.beforeEach(({ homeAssistant }) =>
  homeAssistant.call("call_service", {
    domain: "light",
    service: "turn_on",
    service_data: { entity_id: LIGHT },
  }),
);

test("the style theme follows the theme without a reload, on cards and in a popup", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "theme" });
  await page.goto(`${dashboard}/home`);
  const lit = page.locator("fh-room-card", { hasText: "Badezimmer" }).locator(".surface.on");
  await expect(lit).toBeVisible();
  await page.evaluate(() => Object.assign(window, { isSamePage: true }));

  try {
    await chooseTheme(page, "Forest", false);
    await expect.poll(() => background(lit)).toBe(rgb("#8a2be2"));
    expect(await token(page, "surface")).toBe("#fbfff8");
    // The theme lacks it: Home Assistant fills in its own colour, the dashboard keeps the usual one.
    expect(await token(page, "control")).toBe("#f1f3f5");
    await chooseTheme(page, "Forest", true);
    await expect.poll(() => token(page, "background")).toBe("#10210f");
    expect(await token(page, "control")).toBe("#262a30");
    expect(await page.evaluate(() => document.documentElement.dataset.fhMode)).toBe("dark");

    await press(page.locator("fh-entity-card .text").first());
    const popup = page.locator("fh-popup dialog");
    await expect(popup).toBeVisible();
    await expect.poll(() => background(popup)).toBe(rgb("#10210f"));
    await chooseTheme(page, "Old night");
    await expect.poll(() => background(popup)).toBe(rgb("#1a1b26"));
    expect(await page.evaluate(() => document.documentElement.dataset.fhMode)).toBe("dark");
    await expect.poll(() => background(lit)).toBe(rgb("#ffd400"));
    expect(await page.evaluate(() => "isSamePage" in window)).toBe(true);
  } finally {
    await chooseTheme(page, "default", false);
  }
});

test("an own colour fills what is on in the style focus", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    style: "focus",
    accent_color: "255, 212, 0",
  });
  await page.goto(`${dashboard}/home`);
  const lit = page.locator("fh-room-card", { hasText: "Badezimmer" }).locator(".surface.on");
  await expect.poll(() => background(lit)).toBe(rgb("#ffd400"));
  expect(await lit.evaluate((node) => getComputedStyle(node).color)).toBe(rgb("#15181c"));
});

test("the colour of the style focus is chosen in the settings and goes back to the standard", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "focus" });
  await page.goto(`${dashboard}/home`);
  const lit = page.locator("fh-room-card", { hasText: "Badezimmer" }).locator(".surface.on");
  await expect.poll(() => background(lit)).toBe(rgb("#12707a"));

  const dialog = page.locator("ha-dialog", { has: page.locator("fh-settings-editor") });
  const change = async (step: () => Promise<void>): Promise<void> => {
    await press(page.getByRole("button", { name: "Open dashboard menu" }));
    await press(page.getByRole("menuitem", { name: "Edit dashboard" }));
    await openSettingsGroup(dialog, "style_and_background", press);
    await step();
    await press(dialog.getByRole("button", { name: "Save", exact: true }));
    await expect(dialog).toBeHidden();
  };
  await change(async () => {
    await dialog.locator("ha-selector-color_rgb input").first().fill("#c2185b");
    await expect(dialog.getByRole("button", { name: en.standard_color })).toBeVisible();
  });
  await expect.poll(() => background(lit)).toBe(rgb("#c2185b"));
  await change(() => press(dialog.getByRole("button", { name: en.standard_color })));
  await expect.poll(() => background(lit)).toBe(rgb("#12707a"));
});
