import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { interceptCalendars } from "./support/calendars";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { openSettingsGroup } from "./support/settings";

const TYPE = "custom:full-house";
const ROUND_PX = 44;
const GAP_PX = 8;
const TOLERANCE_PX = 1;
const LONG_GREETING = "Good afternoon, Maximiliane Alexandra Featherstonehaugh";
const LONG_ROOM = "Donaudampfschifffahrtsgesellschaft";
const NAMES = [en.switch_to_dark, en.dashboard_settings];

interface Saved {
  strategy?: { style?: string; views?: { title: string }[]; hide_found?: boolean };
  views?: object[];
}

const saved = (client: HomeAssistantClient, dashboard: string): Promise<Saved> =>
  client.call<Saved>("lovelace/config", { url_path: dashboard.slice(1) });

/** Where the parts of the header are, how its first line lies, and what is on each button. */
const measure = (page: Page) =>
  page
    .locator("fh-header-card")
    .first()
    .evaluate((host) => {
      const root = host.shadowRoot!;
      const boxOf = (part: { getBoundingClientRect: () => DOMRect }) => {
        const { left, top, right, bottom } = part.getBoundingClientRect();
        return { left, top, right, bottom };
      };
      const title = document.createRange();
      title.selectNodeContents(root.querySelector("h1")!);
      const lines = [...title.getClientRects()];
      const others = [...root.querySelectorAll(".date, .chip, fh-hint-chip")].map(boxOf);
      return {
        end: host.getBoundingClientRect().right - parseFloat(getComputedStyle(host).paddingRight),
        lineMiddle: (lines[0]!.top + lines[0]!.bottom) / 2,
        parts: [...lines.map((line) => boxOf({ getBoundingClientRect: () => line })), ...others],
        buttons: [...root.querySelectorAll<HTMLElement>(".round")].map((button) => {
          const box = boxOf(button);
          const [x, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
          const hits = [-20, 0, 20].map((away) =>
            button.contains(root.elementFromPoint(x, y + away)),
          );
          return {
            ...box,
            label: button.getAttribute("aria-label"),
            radius: getComputedStyle(button).borderRadius,
            isFree: hits.every(Boolean),
          };
        }),
        screen: window.innerWidth,
        content: document.documentElement.scrollWidth,
      };
    });

/** The buttons are where they belong, and nothing lies on anything else. */
async function expectInPlace(page: Page, where: string, labels: string[]): Promise<void> {
  await expect(page.locator("fh-header-card .round:not(.reserved)")).toHaveCount(labels.length);
  await (await watchLayout(page)).finish();
  const { buttons, parts, end, lineMiddle, screen, content } = await measure(page);
  expect(content, where).toBeLessThanOrEqual(screen);
  expect(
    buttons.map(({ label }) => label),
    where,
  ).toEqual(labels);
  for (const button of buttons) {
    expect(button.right - button.left, where).toBeCloseTo(ROUND_PX, 0);
    expect(button.bottom - button.top, where).toBeCloseTo(ROUND_PX, 0);
    expect(button.radius).toBe("50%");
    expect(button.isFree, `${where}: all of it takes a finger`).toBe(true);
    expect(Math.abs((button.top + button.bottom) / 2 - lineMiddle), where).toBeLessThan(2);
    for (const part of parts) {
      const isApart =
        part.right <= button.left + TOLERANCE_PX ||
        part.left >= button.right - TOLERANCE_PX ||
        part.bottom <= button.top + TOLERANCE_PX ||
        part.top >= button.bottom - TOLERANCE_PX;
      expect(isApart, `${where}: ${JSON.stringify([button, part])}`).toBe(true);
    }
  }
  if (buttons.length === 2)
    expect(buttons[1]!.left - buttons[0]!.right, where).toBeCloseTo(GAP_PX, 0);
  const last = buttons.at(-1);
  if (last) expect(Math.abs(last.right - end), `${where}: at the end`).toBeLessThan(2);
}

const chooseMode = (client: HomeAssistantClient, dark?: boolean): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "theme", value: { theme: "", dark } });

test.beforeEach(({ homeAssistant }) => chooseMode(homeAssistant, false));
// The choice belongs to the user, so every other test would see it, too.
test.afterEach(({ homeAssistant }) => chooseMode(homeAssistant));

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  test(`two round buttons stand beside every title in the style ${style}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }, { project }) => {
    const path = dashboardPath(project.name);
    const widths = project.name === "phone" ? [320, 375] : [1280];
    const resize = (width: number): Promise<void> => page.setViewportSize({ width, height: 800 });
    await saveDashboard(homeAssistant, path, { style, rooms: { kuche: { name: LONG_ROOM } } });
    // All styles arrange the header alike, so one of them stands for the pages.
    const hasAllPages = style === "lamplight";
    for (const view of hasAllPages
      ? ["home", "room-kuche", "topic-security", "topic-found"]
      : ["room-kuche"]) {
      await page.goto(`${dashboard}/${view}`);
      for (const width of widths) {
        await resize(width);
        await expectInPlace(page, `${view}, ${width}`, NAMES);
      }
    }

    const header = {
      type: "custom:fh-header-card",
      title: LONG_GREETING,
      next_event: true,
      dashboard: { type: TYPE, style },
    };
    for (const [options, labels] of [
      [{}, NAMES],
      [{ hide_chips: ["dark_mode"] }, NAMES.slice(1)],
    ] as const) {
      await savePlainDashboard(homeAssistant, path, [{ ...header, ...options }]);
      await page.goto(`${dashboard}/plain`);
      for (const width of widths) {
        await resize(width);
        await expectInPlace(page, `long greeting, ${width}`, [...labels]);
      }
    }

    // On the narrowest screen, with the longest title.
    await savePlainDashboard(homeAssistant, path, [header, { type: "custom:fh-hints-card" }]);
    await resize(widths[0]!);
    await page.goto(`${dashboard}/plain`);
    const toDark = page.getByRole("button", { name: en.switch_to_dark });
    await expect(toDark).toBeVisible();
    const layout = await watchLayout(page);
    const before = await toDark.boundingBox();
    await press(toDark);
    const toLight = page.getByRole("button", { name: en.switch_to_light });
    await expect(toLight).toBeVisible();
    const moved = (await layout.finish()).filter(
      ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
    );
    expect(moved).toEqual([]);
    expect(await toLight.boundingBox()).toEqual(before);
  });

// In older browsers the container of the title is a layer of its own; `contain` makes it one here.
for (const isLayer of [false, true])
  test(`buttons and date share their space${isLayer ? " in older browsers" : ""}`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    // They only share it below a title of one line and beside a long event. The greeting and the
    // next event change with the time of day, so both are given here.
    await interceptCalendars(page, {
      change: (message) => message.replace(/Filmabend|Geburtstag Mia/g, LONG_ROOM),
    });
    const header = {
      type: "custom:fh-header-card",
      title: "Hello, Demo",
      next_event: true,
      dashboard: { type: TYPE },
    };
    // The date is a button only where there is a page for today.
    const views = [
      { path: "plain", type: "sections", sections: [{ cards: [header] }] },
      { path: "topic-today", type: "sections", sections: [] },
    ];
    await homeAssistant.call("lovelace/config/save", {
      url_path: dashboardPath(project.name),
      config: { views },
    });
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`${dashboard}/plain`);
    await expect(page.locator("fh-header-card button.date")).toContainText(LONG_ROOM);
    await (await watchLayout(page)).finish();
    const hits = await page.locator("fh-header-card").evaluate((host, hasLayer) => {
      const root = host.shadowRoot!;
      if (hasLayer) root.querySelector<HTMLElement>(".top")!.style.contain = "layout";
      const at = (x: number, y: number): string =>
        root.elementFromPoint(x, y)?.closest("button")?.className ?? "none";
      const button = root.querySelector(".round")!.getBoundingClientRect();
      const date = root.querySelector("button.date")!.getBoundingClientRect();
      const title = document.createRange();
      title.selectNodeContents(root.querySelector("h1")!);
      const above = date.top - 11;
      return {
        isShared: date.right > button.left + 22 && button.bottom > above,
        button: at(button.left + 22, button.bottom - 2),
        onTitle: at(date.left + 20, above),
        besideTitle: at((title.getBoundingClientRect().right + button.left) / 2, above),
      };
    }, isLayer);
    expect(hits.isShared).toBe(true);
    expect(hits.button).toContain("round");
    expect(hits.onTitle).toContain("date");
    expect(hits.besideTitle).toContain("date");
  });

test("on a dashboard of another kind only light and dark is there", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  const path = dashboardPath(project.name);
  const cards = [{ type: "custom:fh-header-card" }];
  await savePlainDashboard(homeAssistant, path, cards);
  await page.goto(`${dashboard}/plain`);
  await expectInPlace(page, "another kind", NAMES.slice(0, 1));
});

const openSettings = async (page: Page, press: (target: Locator) => Promise<void>) => {
  await press(page.getByRole("button", { name: en.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: en.dashboard_settings });
  await expect(dialog.locator("details").first()).toBeVisible();
  return dialog;
};

test("the settings of an automatic dashboard are saved and it stays automatic", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await page.goto(`${dashboard}/home`);
  const dialog = await openSettings(page, press);
  // Saved elsewhere in the meantime, as from another device.
  await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "sky" });
  await openSettingsGroup(dialog, "pages", press);
  await press(dialog.getByRole("button", { name: en.add_page }));
  await press(dialog.getByRole("button", { name: en.save, exact: true }));
  await expect(dialog).toBeHidden();
  await expect(
    page.locator("fh-navigation-card").getByRole("button", { name: en.new_page }),
  ).toBeVisible();
  await expect(page.locator("fh-header-card")).toHaveAttribute("look", "sky");
  await expect(page).toHaveURL(`${dashboard}/home`);
  const { strategy, ...others } = await saved(homeAssistant, dashboard);
  expect(others).toEqual({});
  expect(strategy).toMatchObject({ type: TYPE, style: "sky", views: [{ title: en.new_page }] });
});

test("what was found is hidden with all its links and comes back", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  const topics = { leave_out: ["calendar.week_numbers"] };
  await saveDashboard(homeAssistant, dashboardPath(project.name), { topics });
  await page.goto(`${dashboard}/topic-security`);
  const link = page.locator("fh-found-link-card").getByRole("button");
  await expect(link).toBeVisible();
  for (const isHidden of [true, false]) {
    const dialog = await openSettings(page, press);
    await openSettingsGroup(dialog, "found", press);
    await expect(dialog.getByRole("link", { name: en.found })).toHaveCount(isHidden ? 1 : 0);
    await press(dialog.locator(".found-link ha-selector-boolean"));
    await expect(dialog.getByRole("link", { name: en.found })).toHaveCount(isHidden ? 0 : 1);
    await press(dialog.getByRole("button", { name: en.save, exact: true }));
    await expect(dialog).toBeHidden();
    await expect(link).toHaveCount(isHidden ? 0 : 1);
    const { strategy } = await saved(homeAssistant, dashboard);
    expect(strategy).toEqual({ type: TYPE, topics, ...(isHidden && { hide_found: true }) });
    if (!isHidden) continue;
    // Its address still opens it.
    await page.goto(`${dashboard}/topic-found`);
    await expect(page.locator("fh-found-card")).toBeVisible();
    await page.goto(`${dashboard}/topic-security`);
  }
});

test("a page that goes with the change leads home", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    views: [{ title: "Mine", path: "mine", cards: [{ type: "custom:fh-header-card" }] }],
  });
  for (const [view, group, action] of [
    ["room-kuche", "rooms", `${en.hide}: Küche`],
    ["mine", "pages", `${en.remove}: Mine`],
    ["topic-found", undefined, undefined],
  ] as const) {
    await page.goto(`${dashboard}/topic-today`);
    await page.goto(`${dashboard}/${view}`);
    const dialog = await openSettings(page, press);
    if (group) {
      await openSettingsGroup(dialog, group, press);
      await press(dialog.getByRole("button", { name: action }));
    } else {
      await openSettingsGroup(dialog, "found", press);
      await press(dialog.locator(".found-link ha-selector-boolean"));
    }
    await press(dialog.getByRole("button", { name: en.save, exact: true }));
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(`${dashboard}/home`);
    await expect(page.locator("fh-topic-card").first()).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(`${dashboard}/topic-today`);
  }
});

test("settings show a spacious two-column layout on desktop and an accordion on a phone", async ({
  page,
  dashboard,
  press,
}, { project }) => {
  await page.goto(`${dashboard}/home`);
  const dialog = await openSettings(page, press);
  const frame = dialog;
  const nav = dialog.locator(".nav");
  const panels = dialog.locator(".panels");
  if (project.name !== "phone") {
    await frame.evaluate((element) =>
      Promise.all(element.getAnimations().map(({ finished }) => finished)),
    );
    const dialogBox = (await frame.boundingBox())!;
    expect(dialogBox.width).toBeGreaterThanOrEqual(900);
    await expect(nav).toBeVisible();
    await expect(panels).toBeVisible();
    const navBox = (await nav.boundingBox())!;
    const panelsBox = (await panels.boundingBox())!;
    expect(navBox.x + navBox.width).toBeLessThanOrEqual(panelsBox.x + TOLERANCE_PX);

    await press(dialog.locator('[data-tab="style_and_background"]'));
    const afterBox = (await frame.boundingBox())!;
    expect(Math.abs(afterBox.height - dialogBox.height)).toBeLessThanOrEqual(TOLERANCE_PX);
    const backgroundBox = (await dialog.locator("fh-background-settings").boundingBox())!;
    expect(backgroundBox.width).toBeGreaterThanOrEqual(520);

    await press(dialog.locator('[data-tab="found"]'));
    await expect(dialog.locator(".found-link")).toBeVisible();
    await expect(dialog.getByRole("link", { name: en.found })).toBeVisible();
    await expect(dialog.locator(".found-link ha-selector-boolean")).toBeVisible();
    return;
  }
  await expect(nav).toBeHidden();
  await expect(dialog.locator("[data-group=general]")).toHaveAttribute("open", "");
  const styleSummary = dialog.locator("[data-group=style_and_background] > summary");
  await expect(styleSummary).toBeVisible();
  await press(styleSummary);
  await expect(dialog.locator("[data-group=style_and_background]")).toHaveAttribute("open", "");
});
