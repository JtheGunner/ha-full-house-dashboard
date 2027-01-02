import type { Locator, Page } from "@playwright/test";
import { contrast, GRAPHIC_RATIO } from "../../src/core/color";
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
const SIZE_PX = 36;
const TOLERANCE_PX = 1;

const presenceIn = (page: Page, room: string): Locator =>
  page.locator("fh-room-card", { hasText: room }).getByRole("img");

const surfaceOf = (page: Page, room: string): Locator =>
  page.locator("fh-room-card", { hasText: room }).locator(".surface");

/** What the tile of a small room looks like, and where its parts are. */
const tileOf = (page: Page) =>
  surfaceOf(page, "Eingang").evaluate((surface) => {
    const { backgroundColor, boxShadow } = getComputedStyle(surface);
    const places = [surface, ...surface.querySelectorAll("*")].map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x, y, width, height].map(Math.round).join(" ");
    });
    return { background: backgroundColor, ring: boxShadow.includes("0px 1.5px"), places };
  });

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

/** How the icon of the room lies on its disc, and the contrast between the two. */
const lookOf = (page: Page, room: string) =>
  presenceIn(page, room).evaluate((disc) => {
    const { backgroundColor, borderTopStyle, color } = getComputedStyle(disc);
    const context = document.createElement("canvas").getContext("2d")!;
    // The disc can be see-through, so it is painted over the colour it has to stand out from.
    const painted = (...colors: string[]): [number, number, number] => {
      for (const fill of colors) {
        context.fillStyle = fill;
        context.fillRect(0, 0, 1, 1);
      }
      const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
      return [red!, green!, blue!];
    };
    return {
      isFilled: backgroundColor !== "rgba(0, 0, 0, 0)",
      border: borderTopStyle,
      icon: painted(color),
      disc: painted(color, backgroundColor),
    };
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
      // With a light the tile looks as always; without one it stands out while somebody is there.
      await expect(surfaceOf(page, "Wohnzimmer")).toHaveClass("surface on");
      await expect(surfaceOf(page, "Eingang")).toHaveClass(
        state === "on" ? "surface occupied" : /^surface\s*$/,
      );
      for (const room of ROOMS) {
        const place = await presenceIn(page, room).evaluate((element) => {
          const card = (element.getRootNode() as ShadowRoot).host.getBoundingClientRect();
          const { x, y, width, height } = element.getBoundingClientRect();
          return [x - card.x, y - card.y, width, height].map(Math.round);
        });
        expect(place.slice(2)).toEqual([SIZE_PX, SIZE_PX]);
        places.add(place.join(" "));
        await expect(async () => {
          const { isFilled, border, icon, disc } = await lookOf(page, room);
          const expected = {
            on: [true, "solid"],
            unavailable: [false, "dashed"],
            off: [false, "solid"],
          };
          expect([isFilled, border], `${room} with ${state}`).toEqual(expected[state]);
          if (isFilled) expect(contrast(icon, disc), room).toBeGreaterThanOrEqual(GRAPHIC_RATIO);
        }).toPass();
      }
    }
    expect([...places], "places of the presence within a tile").toHaveLength(1);
  });

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  test(`a tile with own or hidden buttons stands out without moving in the style ${style}`, async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    const room = { type: "custom:fh-room-card", room: "eingang", dashboard: { style } };
    for (const extra of [{ buttons: ["light.entrance_ceiling"] }, { hide_buttons: true }]) {
      await report(() => "off");
      await savePlainDashboard(homeAssistant, dashboard.slice(1), [{ ...room, ...extra }]);
      await page.goto(`${dashboard}/plain`);
      await expect(surfaceOf(page, "Eingang")).toBeVisible();
      await expect(page.locator("fh-room-card")).toHaveAttribute("look", style);
      await page.evaluate(() => document.fonts.ready);
      await (await watchLayout(page)).finish();
      const empty = await tileOf(page);
      expect(empty.ring).toBe(false);

      await report(() => "on");
      await expect(presenceIn(page, "Eingang")).toHaveAccessibleName(
        `${en.chip_presence}: ${en.presence_on}`,
      );
      await expect(async () => {
        const occupied = await tileOf(page);
        expect(occupied.ring).toBe(true);
        expect(occupied.background).not.toBe(empty.background);
        expect(occupied.places).toEqual(empty.places);
      }).toPass();
    }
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

test("the temperature is at the end of the tile in both directions of writing", async ({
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
  }
});
