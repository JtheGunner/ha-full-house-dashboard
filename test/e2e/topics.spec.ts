import type { Locator } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const LIST = "todo.personal";
const TASK = "Pflanzen umtopfen";
const SOCKET = "switch.washer_plug";
const PRINTER = "Drucker";
const TICKETS = "Tickets Hausverwaltung";
/** The longest name without a place to break. */
const LONG_TITLE = "Donaudampfschifffahrt".repeat(6).slice(0, 120);
const TOLERANCE_PX = 1;

const boxOf = async (target: Locator): Promise<{ top: number; bottom: number }> => {
  const { y, height } = (await target.boundingBox())!;
  return { top: y, bottom: y + height };
};

const callTodo = (
  client: HomeAssistantClient,
  service: string,
  service_data: Record<string, unknown>,
): Promise<unknown> =>
  client.call("call_service", {
    domain: "todo",
    service,
    service_data: { entity_id: LIST, ...service_data },
  });

const statusOf = async (client: HomeAssistantClient, summary: string): Promise<string> => {
  const { items } = await client.call<{ items: { summary: string; status: string }[] }>(
    "todo/item/list",
    { entity_id: LIST },
  );
  return items.find((item) => item.summary === summary)!.status;
};

test("today is only in the header and the topics are below the rooms", async ({
  page,
  dashboard,
}) => {
  await page.goto(`${dashboard}/home`);
  const today = page.locator("fh-header-card button.date");
  const tiles = page.locator("fh-topic-card");
  const rooms = page.locator("fh-room-card");
  // Late in the evening the film is over, and the birthday is left.
  await expect(today).toContainText(/Filmabend|Geburtstag Mia/);
  await expect(page.locator("fh-today-card")).toHaveCount(0);
  await expect(tiles).toHaveCount(2);
  for (const name of [en.topic_security, en.topic_household])
    await expect(tiles.filter({ hasText: name })).toHaveCount(1);
  await (await watchLayout(page)).finish();

  const boxes = await Promise.all((await rooms.all()).map(boxOf));
  expect((await boxOf(today)).bottom).toBeLessThan(Math.min(...boxes.map(({ top }) => top)));
  for (const tile of await tiles.all())
    expect((await boxOf(tile)).top).toBeGreaterThan(Math.max(...boxes.map(({ bottom }) => bottom)));
});

test("a tile opens its page and back returns", async ({ page, dashboard, press }) => {
  await page.goto(`${dashboard}/home`);
  const tile = (name: string): Locator => page.locator("fh-topic-card", { hasText: name });
  for (const [card, path, content] of [
    [page.locator("fh-header-card button.date"), "topic-today", "fh-today-page-card"],
    [tile(en.topic_household), "topic-household", "fh-household-card"],
    [tile(en.topic_security), "topic-security", "fh-security-card"],
  ] as const) {
    await press(card);
    await expect(page).toHaveURL(new RegExp(`/${path}$`));
    await expect(page.locator(content).first()).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/home$/);
    await expect(card).toBeVisible();
  }
});

test("one press does not switch the socket of a machine off", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const sent: string[] = [];
  page.on("websocket", (socket) =>
    socket.on("framesent", ({ payload }) => sent.push(String(payload))),
  );
  await page.goto(`${dashboard}/room-badezimmer`);
  const card = page.locator("fh-entity-card", { hasText: "Steckdose Waschmaschine" });
  await expect(card.getByRole("switch")).toHaveCount(0);
  await press(card);
  const popup = page.getByRole("dialog", { name: "Steckdose Waschmaschine" });
  await press(popup.getByRole("button", { name: en.turn_off, exact: true }));
  const confirm = popup.getByRole("button", { name: en.turn_off_confirm });
  await expect(confirm).toBeVisible();
  // What is sent counts: the state would still be "on" while a wrong command is on its way.
  const switched = (): string[] => sent.filter((message) => message.includes('"turn_off"'));
  expect(switched()).toEqual([]);
  expect(await homeAssistant.stateOf(SOCKET)).toBe("on");
  await press(confirm);
  try {
    await expect.poll(() => homeAssistant.stateOf(SOCKET)).toBe("off");
    expect(switched()).toHaveLength(1);
  } finally {
    await homeAssistant.call("call_service", {
      domain: "switch",
      service: "turn_on",
      service_data: { entity_id: SOCKET },
    });
  }
});

test("a socket stays without a switch when its machine is left out", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { leave_out: ["sensor.washer_state", "sensor.dryer_state"] },
  });
  await page.goto(`${dashboard}/room-badezimmer`);
  const card = page.locator("fh-entity-card", { hasText: "Steckdose Waschmaschine" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("switch")).toHaveCount(0);
});

test("ticking off a task changes its list, and a second press brings it back", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/topic-today`);
  const task = page.locator("fh-today-page-card").getByRole("checkbox", { name: TASK });
  await expect(task).not.toBeChecked();
  const open = Number(await homeAssistant.stateOf(LIST));
  for (const [isDone, status, count] of [
    [true, "completed", open - 1],
    [false, "needs_action", open],
  ] as const) {
    await press(task);
    await expect(task).toBeChecked({ checked: isDone });
    await expect.poll(() => statusOf(homeAssistant, TASK)).toBe(status);
    expect(Number(await homeAssistant.stateOf(LIST))).toBe(count);
  }
});

test("a choice on what was found moves nothing and is still there after a reload", async ({
  page,
  dashboard,
  press,
}) => {
  await page.goto(`${dashboard}/topic-found`);
  const card = page.locator("fh-found-card");
  const button = (does: string, name: string): Locator =>
    card.getByRole("button", { name: `${does}: ${name}` });
  const leftOut = card.getByRole("button", { name: new RegExp(`^${en.found_left_out}`) });
  await press(leftOut);
  // The second one is at the end of the page, which loses its place first when it gets shorter.
  for (const [name, before, after] of [
    [PRINTER, en.leave_out, en.show],
    [TICKETS, en.show, en.leave_out],
  ] as const) {
    // In the middle, so that the press itself scrolls nothing.
    await button(before, name).evaluate((target) => target.scrollIntoView({ block: "center" }));
    await (await watchLayout(page)).finish();
    const { top } = await boxOf(button(before, name));
    const moved = async (): Promise<number> =>
      Math.abs((await boxOf(button(after, name))).top - top);
    const drawnBefore = (await card.elementHandle())!;

    await press(button(before, name));
    // The choice shows at once, in the old card; then Home Assistant draws the page anew.
    await expect.poll(() => drawnBefore.evaluate(({ isConnected }) => isConnected)).toBe(false);
    await expect(button(after, name)).toBeFocused();
    await (await watchLayout(page)).finish();
    await expect(page).toHaveURL(/\/topic-found$/);
    expect(await moved(), `pixels that ${name} moved`).toBeLessThanOrEqual(TOLERANCE_PX);
    // Until then the page is kept as high as it was.
    await expect.poll(() => page.evaluate(() => document.body.style.minHeight)).toBe("");
    expect(await moved(), `pixels that ${name} moved later`).toBeLessThanOrEqual(TOLERANCE_PX);
  }

  await page.reload();
  await press(leftOut);
  await expect(button(en.show, PRINTER)).toBeVisible();
  await expect(button(en.leave_out, TICKETS)).toBeVisible();
});

test("a long title makes no page wider than the screen", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  // Without calendars the card for today shows the tasks as well.
  const calendars = ["calendar.family", "calendar.work", "calendar.week_numbers"];
  const settings = { topics: { leave_out: calendars } };
  const path = dashboardPath(project.name);
  await callTodo(homeAssistant, "add_item", { item: LONG_TITLE, due_date: "2020-01-01" });
  try {
    for (const [view, card] of [
      ["plain", "fh-today-card"],
      ["topic-today", "fh-today-page-card"],
    ] as const) {
      // The home view does not have the card any more, but a dashboard edited by hand can.
      if (view === "plain")
        await savePlainDashboard(homeAssistant, path, [
          { type: `custom:${card}`, dashboard: { type: "custom:full-house", ...settings } },
        ]);
      else await saveDashboard(homeAssistant, path, settings);
      await page.goto(`${dashboard}/${view}`);
      await expect(page.locator(card)).toContainText(LONG_TITLE);
      const [content, screen] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(content, view).toBeLessThanOrEqual(screen!);
    }
  } finally {
    await callTodo(homeAssistant, "remove_item", { item: LONG_TITLE });
  }
});
