import type { Locator } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const ROOMS = ["Wohnzimmer", "Badezimmer", "Eingang", "Küche", "Schlafzimmer"];
const LIGHT = "light.bath_ceiling";
const LOCK = "lock.front_lock";
/** The door that stands open in the invented home. */
const OPEN_DOOR = "binary_sensor.balcony_door";
const TOLERANCE_PX = 1;
/** Everything the topics add to the home view. */
const TOPIC_CARDS = [["fh-topic-card", 2]] as const;

test("the home view shows the rooms", async ({ page, dashboard }) => {
  await page.goto(`${dashboard}/home`);
  const tiles = page.locator("fh-room-card");
  for (const room of ROOMS)
    await expect(tiles.getByRole("button", { name: new RegExp(`^${room}`) })).toBeVisible();
  // An area without devices of a room, such as the one for online services, is none.
  await expect(tiles).toHaveCount(ROOMS.length);
});

test("the bar at the top shows the title only when one is set", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  const title = page.locator("hui-root .main-title");
  await page.goto(`${dashboard}/home`);
  await expect(page.locator("fh-room-card").first()).toBeVisible();
  await expect(title).toHaveText("");

  await saveDashboard(homeAssistant, dashboardPath(project.name), { title: "Villa" });
  await page.goto(`${dashboard}/home`);
  await expect(title).toHaveText("Villa");
});

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  test(`switching a light moves no card in the style ${style}`, async ({
    page,
    dashboard,
    press,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
    await homeAssistant.call("call_service", {
      domain: "light",
      service: "turn_off",
      service_data: { entity_id: LIGHT },
    });
    await page.goto(`${dashboard}/home`);
    const tile = page.locator("fh-room-card", { hasText: "Badezimmer" });
    const light = tile.getByRole("button", { name: "Deckenlicht Badezimmer" });
    await expect(light).toHaveAccessibleName(/: Off$/);
    for (const [topic, count] of TOPIC_CARDS) await expect(page.locator(topic)).toHaveCount(count);
    // Otherwise the press may scroll the page, which moves every card. In the middle, where the bar
    // at the bottom does not cover it.
    await light.evaluate((target) => target.scrollIntoView({ block: "center" }));

    for (const [state, label] of [
      ["on", /: On$/],
      ["off", /: Off$/],
    ] as const) {
      const layout = await watchLayout(page);
      await press(light);
      await expect(light).toHaveAccessibleName(label);
      const shifts = await layout.finish();

      expect(await homeAssistant.stateOf(LIGHT)).toBe(state);
      expect(shifts.length).toBeGreaterThan(ROOMS.length);
      const moved = shifts.filter(
        ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
      );
      expect(moved, `cards that moved while the light was turned ${state}`).toEqual([]);
    }
  });

for (const direction of ["ltr", "rtl"])
  test(`the disc behind the icon makes no chip larger, ${direction}`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    const chips = page.locator("fh-header-card .chip");
    /**
     * Where the chips and their texts are, in the style, how large their icons are and how far from
     * the edge, and the space between icon and text.
     */
    const measure = async (style: string, view: string) => {
      await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
      await page.goto(`${dashboard}/${view}`);
      await expect(chips.first()).toBeVisible();
      // Home Assistant sets the direction here, not on the document.
      await page
        .locator("home-assistant")
        .evaluate((app: HTMLElement, dir) => (app.style.direction = dir), direction);
      await watchLayout(page);
      const all = await chips.evaluateAll((elements) =>
        elements.map((chip) => {
          const icon = chip.querySelector("ha-icon")!;
          const text = document.createRange();
          text.setStartAfter(icon);
          text.setEndAfter(chip.lastChild!);
          const [box, words] = [chip, text].map((part) => part.getBoundingClientRect());
          // In the row, because the title above it has less space beside the sun of `sky`.
          const y = box!.y - chip.parentElement!.getBoundingClientRect().y;
          const places = [box!.x, y, box!.width, box!.height, words!.x, words!.width];
          const { left, right, width, height } = icon.getBoundingClientRect();
          const isRtl = getComputedStyle(chip).direction === "rtl";
          const edge = isRtl ? box!.right - right : left - box!.left;
          const gap = isRtl ? left - words!.right : words!.left - right;
          return {
            places: places.map(Math.round),
            icon: [width, height, edge].map(Math.round),
            gap,
          };
        }),
      );
      return {
        places: all.map(({ places }) => places),
        icons: all.map(({ icon }) => icon),
        gaps: all.map(({ gap }) => gap),
      };
    };
    for (const view of ["home", "room-wohnzimmer"]) {
      const plain = await measure("focus", view);
      expect(plain.places.length).toBeGreaterThan(1);
      for (const style of ["lamplight", "rooms", "sky"]) {
        const { places, icons, gaps } = await measure(style, view);
        expect(places, `${view} in ${style}`).toEqual(plain.places);
        expect(icons).toEqual(places.map(() => [28, 28, 6]));
        expect(Math.min(...gaps)).toBeGreaterThan(0);
      }
    }
  });

for (const [home, topics, closed] of [
  ["with something else to report", {}, t({}, "count_open", { count: 0 })],
  ["in which all is good", { hide: ["household", "development", "technology"] }, en.all_good],
] as const)
  test(`unlocking a door moves no card in a home ${home}`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    const act = (service: "lock" | "unlock"): Promise<unknown> =>
      homeAssistant.call("call_service", {
        domain: "lock",
        service,
        service_data: { entity_id: LOCK },
      });
    await saveDashboard(homeAssistant, dashboardPath(project.name), {
      // With a low battery, no chip would say that all is good.
      hide: ["sensor.a_plant_battery"],
      topics: { leave_out: [OPEN_DOOR], ...topics },
    });
    await act("lock");
    await page.goto(`${dashboard}/home`);
    const chip = (text: string): Locator =>
      page.locator("fh-header-card .chip").filter({ hasText: text });
    await expect(chip(closed)).toBeVisible();
    try {
      for (const [service, text] of [
        ["unlock", t({}, "count_open", { count: 1 })],
        ["lock", closed],
      ] as const) {
        const layout = await watchLayout(page);
        await act(service);
        await expect(chip(text)).toBeVisible();
        const moved = (await layout.finish()).filter(
          ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
        );
        expect(moved, `cards that moved with ${service}`).toEqual([]);
      }
    } finally {
      await act("lock");
    }
  });
