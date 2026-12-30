import type { Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const TOLERANCE_PX = 1;

const modeOf = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => document.documentElement.dataset.fhMode);
/** The colour Home Assistant itself gives the page; only the chosen theme has these. */
const themeBackground = (page: Page): Promise<string> =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--primary-background-color"),
  );
const chooseTheme = (client: HomeAssistantClient, value: object): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "theme", value });

// The choice belongs to the user, so every other test would see it, too.
test.afterEach(async ({ homeAssistant }) => {
  await chooseTheme(homeAssistant, { theme: "" });
});

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  test(`the chip switches between light and dark for good in the style ${style}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
    await chooseTheme(homeAssistant, { theme: "Forest", dark: false });
    await page.goto(`${dashboard}/home`);
    const toDark = page.getByRole("button", { name: en.switch_to_dark });
    const toLight = page.getByRole("button", { name: en.switch_to_light });
    await expect(toDark).toBeVisible();
    await expect.poll(() => themeBackground(page)).toBe("#eef5e9");
    await page.evaluate(() => Object.assign(window, { isSamePage: true }));

    const layout = await watchLayout(page);
    await press(toDark);
    await expect(toLight).toBeVisible();
    const shifts = await layout.finish();
    expect(shifts.length).toBeGreaterThan(0);
    const moved = shifts.filter(
      ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
    );
    expect(moved, "cards that moved while the mode changed").toEqual([]);
    await expect.poll(() => modeOf(page)).toBe("dark");
    await expect.poll(() => themeBackground(page)).toBe("#10210f");
    expect(await page.evaluate(() => "isSamePage" in window)).toBe(true);

    await page.reload();
    await expect(toLight).toBeVisible();
    await expect.poll(() => modeOf(page)).toBe("dark");
    await expect.poll(() => themeBackground(page)).toBe("#10210f");

    await press(toLight);
    await expect(toDark).toBeVisible();
    await expect.poll(() => modeOf(page)).toBe("light");
    await expect.poll(() => themeBackground(page)).toBe("#eef5e9");
  });

/** The colours of every card and popup on the page, down to their smallest parts. */
const coloursOf = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const partsOf = (root: ParentNode, owner = ""): string[] =>
      [...root.querySelectorAll("*")].flatMap((element) => {
        const isOurs = /^fh-.*(card|popup)$/.test(element.localName);
        const name = isOurs ? element.localName : owner;
        const { color, backgroundColor, borderTopColor, fill } = getComputedStyle(element);
        return [
          ...(name ? [[name, color, backgroundColor, borderTopColor, fill].join(" ")] : []),
          ...(element.shadowRoot ? partsOf(element.shadowRoot, name) : []),
        ];
      });
    return [...new Set(partsOf(document))].sort();
  });

const PAGES: [path: string, cards: string[]][] = [
  [
    "home",
    [
      "fh-header-card",
      "fh-today-card",
      "fh-topic-card",
      "fh-room-card",
      "fh-hints-card",
      "fh-active-card",
    ],
  ],
  ["topic-today", ["fh-today-page-card"]],
  ["topic-household", ["fh-household-card"]],
  ["topic-security", ["fh-security-card"]],
  ["topic-found", ["fh-found-card"]],
];

for (const [path, cards] of PAGES)
  test(`every card of the page ${path} follows the mode at once`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }) => {
    await chooseTheme(homeAssistant, { theme: "", dark: false });
    await page.goto(`${dashboard}/${path}`);
    for (const card of cards) await expect(page.locator(card).first()).toBeVisible();
    await (await watchLayout(page)).finish();
    const light = await coloursOf(page);
    for (const card of cards)
      expect(light.filter((part) => part.startsWith(`${card} `))).not.toEqual([]);

    const chip = page.getByRole("button", { name: en.switch_to_dark });
    if (path === "home") await press(chip);
    else {
      // The header of a page about a topic has only its title, so the profile switches here.
      await expect(page.locator("fh-header-card .chip")).toHaveCount(0);
      await chooseTheme(homeAssistant, { theme: "", dark: true });
    }
    await expect.poll(() => modeOf(page)).toBe("dark");
    await (await watchLayout(page)).finish();
    const switched = await coloursOf(page);
    for (const card of cards) {
      const ofCard = (all: string[]): string[] => all.filter((part) => part.startsWith(`${card} `));
      expect(ofCard(switched), card).not.toEqual(ofCard(light));
    }

    await page.reload();
    for (const card of cards) await expect(page.locator(card).first()).toBeVisible();
    await expect.poll(() => coloursOf(page)).toEqual(switched);
  });

test("an open popup follows the mode at once", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await chooseTheme(homeAssistant, { theme: "", dark: false });
  await page.goto(`${dashboard}/home`);
  await press(page.locator("fh-header-card").getByRole("button", { name: /\d lights on/ }));
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  const colour = (): Promise<string> =>
    popup.evaluate((element) => getComputedStyle(element).color);
  const light = await colour();
  await chooseTheme(homeAssistant, { theme: "", dark: true });
  await expect.poll(() => modeOf(page)).toBe("dark");
  await expect.poll(colour).not.toBe(light);
  await expect(popup).toBeVisible();
});
