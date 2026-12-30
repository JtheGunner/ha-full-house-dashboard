import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const TOLERANCE_PX = 1;
const FINGER_PX = 44;
/** A common phone. */
const PHONE = { width: 390, height: 844 };
const MACHINES = ["sensor.washer_state", "sensor.dryer_state"];
/** Every kind of device that can be in the row; those that run already come first. */
const DEVICES: [entity: string, on: string, off: string, data?: object][] = [
  ["media_player.living_tv", "media_play", "turn_off"],
  ["climate.living_heating", "turn_on", "turn_off"],
  ["climate.bath_heating", "turn_on", "turn_off"],
  ["media_player.living_speaker", "media_play", "turn_on"],
  ["vacuum.robot", "start", "return_to_base"],
  ["fan.kitchen_purifier", "turn_on", "turn_off"],
  ["fan.bedroom_fan", "turn_on", "turn_off"],
];
const RUNNING_AT_FIRST = 3;

interface State {
  entity_id: string;
  state: string;
  attributes: object;
}

const rowOn = (page: Page): Locator => page.locator("fh-active-card .row");
const pieceOf = (page: Page, name: string): Locator =>
  rowOn(page).locator("> *", { has: page.getByRole("button", { name: new RegExp(`^${name}`) }) });

async function turn(
  client: HomeAssistantClient,
  way: "on" | "off",
  devices = DEVICES,
): Promise<void> {
  for (const [entity_id, on, off] of devices)
    await client.call("call_service", {
      domain: entity_id.split(".")[0],
      service: way === "on" ? on : off,
      service_data: { entity_id },
    });
}

/** Sets what the machines say, as their integration would. */
async function report(states: State[]): Promise<void> {
  for (const { entity_id, state, attributes } of states) {
    const { ok } = await fetch(`${process.env.E2E_URL}/api/states/${entity_id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.E2E_TOKEN}` },
      body: JSON.stringify({ state, attributes }),
    });
    expect(ok).toBe(true);
  }
}

/** Notes in every frame how far down the first room is, from the moment it is there. */
const watchFirstRoom = (page: Page): Promise<unknown> =>
  page.addInitScript(() => {
    const tops: number[] = [];
    Object.assign(window, { roomTops: tops });
    const search = (root: ParentNode): Element | null =>
      root.querySelector("fh-room-card") ??
      [...root.querySelectorAll("*")].reduce<Element | null>(
        (found, { shadowRoot }) => found ?? (shadowRoot && search(shadowRoot)),
        null,
      );
    let room: Element | null = null;
    const look = (): void => {
      room = room?.isConnected ? room : search(document);
      if (room?.shadowRoot?.querySelector(".surface")) tops.push(room.getBoundingClientRect().top);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });

const placesOf = (row: Locator): Promise<Record<string, number>> =>
  row.evaluate((element) =>
    Object.fromEntries(
      [...element.children].map((piece) => [
        (piece as HTMLElement & { config: { entity: string } }).config.entity,
        piece.getBoundingClientRect().left,
      ]),
    ),
  );

test.afterEach(async ({ homeAssistant }) => {
  await turn(homeAssistant, "on", DEVICES.slice(0, RUNNING_AT_FIRST));
  await turn(homeAssistant, "off", DEVICES.slice(RUNNING_AT_FIRST));
});

test("active devices are beside the rooms, or in a row where there is one column", async ({
  page,
  dashboard,
}) => {
  await page.goto(`${dashboard}/home`);
  const card = page.locator("fh-active-card");
  // The first two are on either side of the width at which Home Assistant moves its sidebar.
  for (const width of [735, 736, 1280, PHONE.width]) {
    await page.setViewportSize({ width, height: 800 });
    const isNarrow = width < 736;
    await expect(rowOn(page)).toHaveCount(isNarrow ? 1 : 0);
    // Also off the screen there is no second one for a screen reader.
    await expect(card).toHaveCount(1);
    await expect(card).toBeVisible();
    await expect(page.getByRole("heading", { name: en.active_now })).toHaveCount(1);
    await expect(page.locator(".wrapper.single-column")).toHaveCount(isNarrow ? 1 : 0);
    await expect(page.locator("hui-view-sidebar")).toBeVisible({ visible: !isNarrow });
    await expect(page.locator(".sidebar-tabs")).toHaveCount(0);
  }
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });
  test.beforeEach(({ hasTouch }) => test.skip(!hasTouch, "beside the rooms on a wide screen"));

  test("the first room is in view with many active devices, and stays where it is without any", async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    const machines = (await homeAssistant.call<State[]>("get_states")).filter(({ entity_id }) =>
      MACHINES.includes(entity_id),
    );
    await turn(homeAssistant, "on");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await watchFirstRoom(page);
    await page.goto(`${dashboard}/home`);
    const row = rowOn(page);
    await expect(row.locator("> *")).toHaveCount(DEVICES.length + MACHINES.length);
    await expect(page.locator("fh-hint-chip .count")).toHaveText("1/3");
    await (await watchLayout(page)).finish();
    const tops = await page.evaluate(() => (window as unknown as { roomTops: number[] }).roomTops);
    expect(tops.length).toBeGreaterThan(5);
    expect(Math.max(...tops) - Math.min(...tops), "while loading").toBeLessThanOrEqual(1);

    const room = (await page.locator("fh-room-card").first().boundingBox())!;
    const bar = (await page.getByRole("navigation", { name: en.pages }).boundingBox())!;
    expect(room.y + room.height).toBeLessThanOrEqual(bar.y);

    // Up to both edges of the screen, without making the page wider.
    const { x, width } = (await row.boundingBox())!;
    expect([x, width]).toEqual([0, PHONE.width]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
    for (const button of await row.locator(".action, fh-switch").all()) {
      const box = (await button.boundingBox())!;
      expect(Math.round(Math.min(box.width, box.height))).toBeGreaterThanOrEqual(FINGER_PX);
    }

    const layout = await watchLayout(page);
    try {
      await turn(homeAssistant, "off");
      await report(machines.map((machine) => ({ ...machine, state: "off" })));
      await expect(page.locator("fh-active-card")).toHaveText(en.nothing_active);
      await turn(homeAssistant, "on", DEVICES.slice(0, 1));
      await expect(row.locator("> *")).toHaveCount(1);
    } finally {
      await report(machines);
    }
    const moved = (await layout.finish()).filter(
      ({ card, position, height }) =>
        !/^fh-(entity|appliance)-card/.test(card) && Math.max(position, height) > TOLERANCE_PX,
    );
    expect(moved).toEqual([]);
  });

  test("a device is operated in the row, which keeps its place when others come and go", async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    await turn(homeAssistant, "on");
    await page.goto(`${dashboard}/home`);
    const row = rowOn(page);
    await expect(row.locator("> *")).toHaveCount(DEVICES.length + MACHINES.length);
    const fan = pieceOf(page, "Ventilator");
    /** The heating of the first room, so it is before the piece in the middle. */
    const earlier = DEVICES.filter(([entity]) => entity === "climate.bath_heating");

    for (const direction of ["ltr", "rtl"]) {
      await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
      // With the keyboard, all of the device comes into view.
      await fan.getByRole("switch").focus();
      const box = (await fan.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width);
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      await row.evaluate((element) => {
        const middle = [...element.children][5]!.getBoundingClientRect();
        element.scrollLeft += middle.left - 90;
      });
      const before = await placesOf(row);
      const middle = Object.keys(before)[5]!;
      expect(Object.keys(before).indexOf(earlier[0]![0])).toBeLessThan(5);
      for (const way of ["off", "on"] as const) {
        await turn(homeAssistant, way, earlier);
        await expect(row.locator("> *")).toHaveCount(way === "off" ? 8 : 9);
        const after = await placesOf(row);
        expect(Math.abs(after[middle]! - before[middle]!), direction).toBeLessThanOrEqual(1);
      }
    }
    await page.evaluate(() => (document.documentElement.dir = "ltr"));

    const robot = pieceOf(page, "Staubsauger");
    await robot.getByRole("button", { name: en.pause }).tap();
    await expect.poll(() => homeAssistant.stateOf("vacuum.robot")).toBe("paused");
    await robot.getByRole("button", { name: en.resume }).tap();
    await expect.poll(() => homeAssistant.stateOf("vacuum.robot")).toBe("cleaning");

    await fan.getByRole("switch").tap();
    await expect.poll(() => homeAssistant.stateOf("fan.bedroom_fan")).toBe("off");
    await expect(fan).toHaveCount(0);
    await row.evaluate((element) => (element.scrollLeft = 0));
    await pieceOf(page, "Waschmaschine").getByRole("button").tap();
    await expect(page.getByRole("dialog", { name: "Waschmaschine" })).toBeVisible();
  });

  test("the keyboard focus moves on inside the row when its device goes", async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    await turn(homeAssistant, "on");
    await page.goto(`${dashboard}/home`);
    const row = rowOn(page);
    const all = DEVICES.length + MACHINES.length;
    await expect(row.locator("> *")).toHaveCount(all);
    const focused = (): Promise<string | undefined> =>
      row.evaluate((element) => {
        const piece = (element.getRootNode() as ShadowRoot).activeElement;
        return (piece as (HTMLElement & { config: { entity: string } }) | null)?.config.entity;
      });

    // In the middle the one after it takes the focus, at the end the one before it.
    for (const [index, neighbour] of [
      [5, 6],
      [all - 2, all - 3],
    ] as const) {
      const entities = Object.keys(await placesOf(row));
      const entity = entities[index]!;
      await row.locator("> *").nth(index).getByRole("button").first().focus();
      expect(await focused()).toBe(entity);
      const device = DEVICES.filter(([id]) => id === entity);
      await turn(homeAssistant, "off", device);
      await expect(row.locator("> *")).toHaveCount(entities.length - 1);
      expect(await focused()).toBe(entities[neighbour]);
    }
  });

  test("nothing comes or goes while a finger is on the row", async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    const coming = DEVICES.filter(([entity]) => entity === "fan.bedroom_fan");
    const going = DEVICES.filter(([entity]) => entity === "climate.bath_heating");
    await turn(homeAssistant, "on");
    await turn(homeAssistant, "off", coming);
    await page.goto(`${dashboard}/home`);
    const row = rowOn(page);
    await expect(row.locator("> *")).toHaveCount(DEVICES.length + MACHINES.length - 1);
    await (await watchLayout(page)).finish();
    const heating = pieceOf(page, "Heizung Badezimmer");
    const fan = pieceOf(page, "Ventilator");

    const { x, y, width, height } = (await row.locator("> *").nth(1).boundingBox())!;
    const client = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", moved = 0): Promise<unknown> =>
      client.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + width / 4 - moved, y: y + height / 2 }],
      });
    // It swipes, which cancels the pointer for the page, and then rests on the row.
    await touch("touchStart");
    for (const moved of [20, 60, 100]) await touch("touchMove", moved);
    await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBeGreaterThan(50);
    const before = await placesOf(row);
    await turn(homeAssistant, "off", going);
    await turn(homeAssistant, "on", coming);
    // What it says is up to date, but it is still there, also longer than the rest after a touch.
    await expect(heating.getByRole("switch")).toHaveAttribute("aria-checked", "false");
    await page.waitForTimeout(700);
    expect(await placesOf(row)).toEqual(before);

    await touch("touchEnd");
    await expect(heating).toHaveCount(0);
    await expect(fan).toHaveCount(1);
  });
});
