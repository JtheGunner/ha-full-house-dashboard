import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const ROOMS = ["Wohnzimmer", "Badezimmer", "Eingang", "Küche", "Schlafzimmer"];
const LIGHT = "light.bath_ceiling";
const TOLERANCE_PX = 1;
/** Everything the topics add to the home view. */
const TOPIC_CARDS = [
  ["fh-today-card", 1],
  ["fh-topic-card", 2],
] as const;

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
    // Otherwise the press may scroll the page, which moves every card.
    await light.scrollIntoViewIfNeeded();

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
