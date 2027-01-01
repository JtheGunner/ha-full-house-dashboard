import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

/** One in the room with the most devices, whose lights are on, and one in a small room. */
const SENSORS = {
  Wohnzimmer: { id: "binary_sensor.living_radar_presence", device_class: "occupancy", usual: "on" },
  Eingang: { id: "binary_sensor.entrance_motion", device_class: "motion", usual: "off" },
};
const ROOMS = Object.keys(SENSORS) as (keyof typeof SENSORS)[];
const SIZE_PX = 10;
const TOLERANCE_PX = 1;

const presenceIn = (page: Page, room: string): Locator =>
  page.locator("fh-room-card", { hasText: room }).getByRole("img");

/** Sets the state of both sensors as an integration would. */
async function report(state: (room: keyof typeof SENSORS) => string): Promise<void> {
  const { E2E_URL: url, E2E_TOKEN: token } = process.env;
  for (const room of ROOMS) {
    const { id, device_class } = SENSORS[room];
    const response = await fetch(`${url}/api/states/${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ state: state(room), attributes: { device_class } }),
    });
    expect(response.ok).toBe(true);
  }
}

/** What is to be seen of the dot, and the colours of the icon and of quiet text beside it. */
const lookOf = (page: Page, room: string) =>
  presenceIn(page, room).evaluate((dot) => {
    const { backgroundColor, borderTopColor, opacity } = getComputedStyle(dot);
    const quiet = document.createElement("span");
    quiet.style.color = "var(--fh-text-soft)";
    dot.append(quiet);
    const soft = getComputedStyle(quiet).color;
    quiet.remove();
    const icon = getComputedStyle(dot.parentElement!).color;
    return { fill: backgroundColor, border: borderTopColor, opacity, icon, soft };
  });

test.afterEach(() => report((room) => SENSORS[room].usual));

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  test(`the presence has one place and moves nothing in the style ${style}`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
    await report(() => "off");
    await page.goto(`${dashboard}/home`);
    for (const room of ROOMS)
      await expect(presenceIn(page, room)).toHaveAccessibleName(
        `${en.chip_presence}: ${en.presence_off}`,
      );
    await expect(page.locator("fh-room-card .presence")).toHaveCount(ROOMS.length);

    const places = new Set<string>();
    for (const [state, text] of [
      ["on", en.presence_on],
      ["unavailable", en.device_not_reachable],
      ["off", en.presence_off],
    ] as const) {
      const layout = await watchLayout(page);
      await report(() => state);
      for (const room of ROOMS)
        await expect(presenceIn(page, room)).toHaveAccessibleName(`${en.chip_presence}: ${text}`);
      const moved = (await layout.finish()).filter(
        ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
      );
      expect(moved, `cards that moved with ${state}`).toEqual([]);
      for (const room of ROOMS) {
        const place = await presenceIn(page, room).evaluate((element) => {
          const card = (element.getRootNode() as ShadowRoot).host.getBoundingClientRect();
          const { x, y, width, height } = element.getBoundingClientRect();
          return [x - card.x, y - card.y, width, height].map(Math.round);
        });
        expect(place.slice(2)).toEqual([SIZE_PX, SIZE_PX]);
        places.add(place.join(" "));
        await expect(async () => {
          const { fill, border, opacity, icon, soft } = await lookOf(page, room);
          const expected = {
            on: { fill: icon, border: icon, opacity: "1" },
            unavailable: { fill: "rgba(0, 0, 0, 0)", border: soft, opacity: "1" },
            off: { fill, border, opacity: "0" },
          }[state];
          expect({ fill, border, opacity }, `${room} with ${state}`).toEqual(expected);
        }).toPass();
      }
    }
    expect([...places], "places of the presence within a tile").toHaveLength(1);
  });

test("the presence and the temperature fit on narrow tiles", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  const isPhone = project.name === "phone";
  if (isPhone) await page.setViewportSize({ width: 320, height: 700 });
  // The narrowest tile there is on a desktop, and the usual one on a small phone.
  const room = {
    type: "custom:fh-room-card",
    room: "wohnzimmer",
    ...(!isPhone && { grid_options: { columns: 3 } }),
  };
  await savePlainDashboard(homeAssistant, dashboard.slice(1), [room]);
  await page.goto(`${dashboard}/plain`);
  await expect(page.locator("fh-room-card .presence")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const { gaps, ...temperature } = await page.locator("fh-room-card .top").evaluate((top) => {
    const boxes = [...top.children].map((child) => child.getBoundingClientRect());
    const tile = top.parentElement!.getBoundingClientRect();
    const last = top.lastElementChild!;
    return {
      gaps: [
        boxes[0]!.left - tile.left,
        ...boxes.slice(1).map(({ left }, index) => left - boxes[index]!.right),
        tile.right - boxes.at(-1)!.right,
      ],
      text: last.textContent,
      isCut: last.scrollWidth > last.clientWidth,
    };
  });
  expect(temperature).toEqual({ text: "21.6°", isCut: false });
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(4 - 0.5);
  const distance = await page.locator("fh-room-card .top").evaluate((top) => {
    const [dot, value] = [".presence", ".temperature"].map((part) =>
      top.querySelector(part)!.getBoundingClientRect(),
    );
    return value!.left - dot!.right;
  });
  expect(distance, "from the dot to the temperature").toBeGreaterThanOrEqual(2);
});

test("a tap on the presence opens the room", async ({ page, dashboard }) => {
  await page.goto(`${dashboard}/home`);
  const presence = presenceIn(page, "Eingang");
  await expect(presence).toBeVisible();
  // A press on a place, not on an element, only hits once the page stands still.
  await (await watchLayout(page)).finish();
  // In the middle, where the bar at the bottom does not cover it.
  await presence.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const box = (await presence.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(`${dashboard}/room-eingang`);
});

test("dot and temperature are at the end of icon and tile in both directions of writing", async ({
  page,
  dashboard,
}) => {
  await page.goto(`${dashboard}/home`);
  const card = page.locator("fh-room-card", { hasText: "Wohnzimmer" });
  await expect(card.locator(".temperature")).toBeVisible();
  for (const direction of ["ltr", "rtl"]) {
    // Home Assistant sets the direction here, not on the document.
    await page
      .locator("home-assistant")
      .evaluate((app: HTMLElement, dir) => (app.style.direction = dir), direction);
    const gap = await card.locator(".top").evaluate((top, isRtl) => {
      const [row, temperature] = [top, top.querySelector(".temperature")!].map((element) =>
        element.getBoundingClientRect(),
      );
      return isRtl ? temperature!.left - row!.left : row!.right - temperature!.right;
    }, direction === "rtl");
    expect(Math.abs(gap), direction).toBeLessThanOrEqual(TOLERANCE_PX);
    const { beside, above } = await card.locator(".presence").evaluate((dot, isRtl) => {
      const [own, icon] = [dot, dot.parentElement!].map((element) =>
        element.getBoundingClientRect(),
      );
      return {
        beside: isRtl ? icon!.left - own!.left : own!.right - icon!.right,
        above: icon!.top - own!.top,
      };
    }, direction === "rtl");
    expect(beside, `dot beyond the end of the icon, ${direction}`).toBeGreaterThan(0);
    expect(above, `dot above the icon, ${direction}`).toBeGreaterThan(0);
  }
});
