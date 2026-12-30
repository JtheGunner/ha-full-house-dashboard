import type { Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const BATTERY = "sensor.a_plant_battery";
const LOW = "4";
const FULL = "80";
const TOLERANCE_PX = 1;
/** Above the title of a group; a gap for a missing section would be added to it. */
const TITLE_SPACE_PX = 12;
/** What must not move; "Active now" makes room for the hints. */
const STEADY = /^fh-(header|today|room|topic|unassigned)-card/;

const hintsSaid = (count: number): string => t({}, "count_hints", { count });

/** Sets a state as an integration would, or removes the entity that was made up. */
async function report(entityId: string, state?: string, attributes?: object): Promise<void> {
  const { E2E_URL: url, E2E_TOKEN: token } = process.env;
  const response = await fetch(`${url}/api/states/${entityId}`, {
    method: state === undefined ? "DELETE" : "POST",
    headers: { Authorization: `Bearer ${token}` },
    ...(state !== undefined && { body: JSON.stringify({ state, attributes }) }),
  });
  expect(response.ok).toBe(true);
}
const charge = (level: string): Promise<void> =>
  report(BATTERY, level, { device_class: "battery", unit_of_measurement: "%" });

/** The space between the top of the column beside the rooms and its first visible card. */
const spaceAbove = (page: Page): Promise<number> =>
  page.locator("hui-view-sidebar").evaluate((sidebar) => {
    const cards = (root: ParentNode): Element[] =>
      [...root.querySelectorAll("*")].flatMap((element) => [
        ...(element.localName.startsWith("fh-") ? [element] : []),
        ...(element.shadowRoot ? cards(element.shadowRoot) : []),
      ]);
    const tops = cards(sidebar.shadowRoot!)
      .map((card) => card.getBoundingClientRect())
      .filter(({ height }) => height > 0)
      .map(({ top }) => top);
    return Math.min(...tops) - sidebar.getBoundingClientRect().top;
  });

test.afterEach(() => charge(LOW));

test("a hint that comes and goes moves no room and leaves no gap", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  // Only the battery is left, so that there can be no hint at all.
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { hide: ["household"] },
  });
  // Cards that fade in stand lower for a moment.
  const expectNoGap = (): Promise<void> =>
    expect.poll(() => spaceAbove(page)).toBeLessThanOrEqual(TITLE_SPACE_PX + TOLERANCE_PX);
  await charge(FULL);
  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-active-card")).toBeVisible();
  const card = page.locator("fh-hints-card");
  await expect(card).toBeAttached();
  await expect(card).toBeHidden();
  const chip = page.locator("fh-header-card .chip").filter({ hasText: /hint/ });
  const isPhone = project.name === "phone";
  await expect(chip).toHaveCount(isPhone ? 1 : 0);
  if (isPhone) await expect(chip).toHaveText(hintsSaid(0));
  await expectNoGap();
  // The chip for people comes last and stands beside the one for the hints.
  await expect(
    page.locator("fh-header-card .chip").filter({ hasText: `1 ${en.at_home}` }),
  ).toBeVisible();
  const placesOfChips = (): Promise<number[][]> =>
    page.locator("fh-header-card .chip").evaluateAll((all) =>
      all.map((one) => {
        const { x, y, width } = one.getBoundingClientRect();
        return [x, y, width];
      }),
    );

  for (const [level, isThere] of [
    [LOW, true],
    [FULL, false],
  ] as const) {
    const layout = await watchLayout(page);
    const places = await placesOfChips();
    await charge(level);
    await expect(card).toBeVisible({ visible: isThere });
    if (isPhone) await expect(chip).toHaveText(isThere ? hintsSaid(1) : hintsSaid(0));
    const shifts = (await layout.finish()).filter(({ card: name }) => STEADY.test(name));
    expect(shifts.length).toBeGreaterThan(5);
    const moved = shifts.filter(
      ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
    );
    const chipsAfter = await placesOfChips();
    expect(chipsAfter).toHaveLength(places.length);
    const distances = chipsAfter.flat().map((at, index) => Math.abs(at - places.flat()[index]!));
    expect(Math.max(...distances), "pixels that a chip moved").toBeLessThanOrEqual(TOLERANCE_PX);
    expect(moved, `cards that moved with the battery at ${level} %`).toEqual([]);
  }
  await expectNoGap();
});

test("the hints stand above what is active, and on a phone a chip leads there", async ({
  page,
  dashboard,
  press,
}, { project }) => {
  await page.goto(`${dashboard}/home`);
  const card = page.locator("fh-hints-card");
  const title = card.getByRole("heading");
  await expect(title).toHaveText(hintsSaid(3));
  const top = async (selector: string): Promise<number> =>
    (await page.locator(selector).last().boundingBox())!.y;
  expect(await top("fh-hints-card")).toBeLessThan(await top("fh-active-card"));

  const chip = page.locator("fh-header-card").getByRole("button", { name: hintsSaid(3) });
  if (project.name === "desktop") {
    await expect(chip).toHaveCount(0);
    expect(await top("fh-hints-card")).toBeLessThan(await top("fh-room-card"));
  } else {
    expect(await top("fh-hints-card")).toBeGreaterThan(await top("fh-topic-card"));
    await expect(title).not.toBeInViewport();
    await press(chip);
    await expect(title).toBeInViewport({ ratio: 1 });
    await expect(title).toBeFocused();
  }
  await press(card.getByRole("button").last());
  await expect(page.locator("fh-popup").getByRole("heading").first()).toBeVisible();
});

test("many hints stay short until the rest is opened", async ({ page, dashboard, press }, {
  project,
}) => {
  const plants = Array.from({ length: 4 }, (_, index) => `plant.made_up_${index}`);
  try {
    for (const plant of plants) await report(plant, "problem", { problem: "moisture low" });
    await page.goto(`${dashboard}/home`);
    const card = page.locator("fh-hints-card");
    await expect(card.getByRole("heading")).toHaveText(hintsSaid(7));
    const lines = card.locator(".line");
    const limit = project.name === "phone" ? 3 : 5;
    await expect(lines).toHaveCount(limit);
    const more = t({}, "more_hints", { count: 7 - limit });
    await press(card.getByRole("button", { name: more }));
    await expect(lines).toHaveCount(7);
    await press(card.getByRole("button", { name: en.show_less }));
    await expect(lines).toHaveCount(limit);
  } finally {
    for (const plant of plants) await report(plant);
  }
});
