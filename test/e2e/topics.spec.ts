import type { Locator } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { dragFinger } from "./support/finger";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";
import { entryOf, nameField, namesOf, openPages, pageRows, save } from "./support/pages-settings";

const LIST = "todo.personal";
const TASK = "Pflanzen umtopfen";
const SOCKET = "switch.washer_plug";
const PRINTER = "Drucker";
const TICKETS = "Tickets Hausverwaltung";
/** The longest name without a place to break. */
const LONG_TITLE = "Donaudampfschifffahrt".repeat(6).slice(0, 120);
/** 80 characters, the one with places to break and the other without. */
const LONG_NAME = "Everything that keeps the house safe ".repeat(3).slice(0, 80);
const LONG_WORD = LONG_TITLE.slice(0, 80);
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

test("a page renamed in the settings has its name on tile, title and bar", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const typed = "Chores and more";
  await page.goto(`${dashboard}/home`);
  const tile = (name: string): Locator => page.locator("fh-topic-card", { hasText: name });
  await expect(tile(en.topic_household)).toBeVisible();

  let dialog = await openPages(page, press);
  const field = await nameField(dialog, press, en.topic_household);
  const places = await pageRows(dialog).evaluateAll((rows) =>
    rows.map((row) => (row as HTMLElement).dataset.key),
  );
  await press(field);
  // The press may scroll the field clear of the footer, so its place counts from here.
  const top = (await field.boundingBox())!.y;
  // Every letter changes the name of the row, which is drawn anew around the field.
  for (const [index, letter] of [...typed].entries()) {
    await page.keyboard.type(letter);
    await expect(field).toHaveValue(typed.slice(0, index + 1));
    await expect(field).toBeFocused();
  }
  await expect(namesOf(dialog).filter({ hasText: typed })).toHaveCount(1);
  expect((await field.boundingBox())!.y).toBeCloseTo(top, 0);
  expect(
    await pageRows(dialog).evaluateAll((rows) =>
      rows.map((row) => (row as HTMLElement).dataset.key),
    ),
  ).toEqual(places);
  await save(dialog, press);

  await expect(tile(typed)).toBeVisible();
  await expect(tile(en.topic_household)).toHaveCount(0);
  await expect(entryOf(page, typed)).toBeVisible();
  await press(entryOf(page, typed));
  await expect(page).toHaveURL(/\/topic-household$/);
  await expect(page.locator("fh-header-card h1")).toHaveText(typed);
  const { strategy } = await homeAssistant.call<{ strategy: object }>("lovelace/config", {
    url_path: dashboard.slice(1),
  });
  expect(strategy).toEqual({
    type: "custom:full-house",
    topics: { names: { household: typed } },
  });

  // Without a name of its own, it has the usual one again.
  dialog = await openPages(page, press);
  await (await nameField(dialog, press, typed)).fill("");
  await save(dialog, press);
  await expect(page.locator("fh-header-card h1")).toHaveText(en.topic_household);
  await expect(entryOf(page, en.topic_household)).toBeVisible();
});

test("a page of the user is dragged between two automatic ones, and the bar follows", async ({
  page,
  dashboard,
  press,
  homeAssistant,
  hasTouch,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    views: [{ title: "Garden", path: "garden", cards: [] }],
  });
  await page.goto(`${dashboard}/home`);
  const inBar = page.getByRole("navigation", { name: en.pages }).locator("button .title");
  const usual = [
    en.bar_home,
    en.today,
    en.topic_household,
    en.topic_security,
    en.field_energy,
    en.field_development,
    en.field_technology,
    "Garden",
  ];
  await expect(inBar).toHaveText(usual);

  const dialog = await openPages(page, press);
  // Not in the bar: nobody has said yet whose the watch is.
  const below = en.field_activity;
  await expect(namesOf(dialog)).toHaveText([...usual, below]);
  const handle = (name: string): Locator =>
    dialog.getByRole("button", { name: `${en.move}: ${name}`, exact: true });
  const body = page.locator("fh-settings-dialog .body");
  await handle(en.field_development).evaluate((row) => row.scrollIntoView({ block: "center" }));
  const scrolled = (): Promise<number> => body.evaluate((element) => element.scrollTop);
  const before = await scrolled();
  const from = (await handle("Garden").boundingBox())!;
  // A little above the middle of Security, whose place it takes.
  const up = (await handle(en.topic_security).boundingBox())!.y - from.y - 4;
  if (hasTouch) await dragFinger(page, handle("Garden"), 0, up);
  else {
    await handle("Garden").hover();
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2 + up, { steps: 10 });
    await page.mouse.up();
  }
  const sorted = [...usual.slice(0, 3), "Garden", ...usual.slice(3, -1)];
  await expect(namesOf(dialog)).toHaveText([...sorted, below]);
  expect(await scrolled()).toBe(before);
  await save(dialog, press);
  await expect(inBar).toHaveText(sorted);

  await page.reload();
  await expect(inBar).toHaveText(sorted);
});

test.describe("on a phone of 360 px", () => {
  test.use({ viewport: { width: 360, height: 780 } });
  test.skip(({ isMobile }) => !isMobile, "only a phone is this narrow");

  for (const [kind, name] of [
    ["words", LONG_NAME],
    ["one word", LONG_WORD],
  ] as const) {
    test(`a name of ${kind} with 80 characters leaves the buttons of its row in place`, async ({
      page,
      dashboard,
      press,
      homeAssistant,
    }, { project }) => {
      await saveDashboard(homeAssistant, dashboardPath(project.name), {
        topics: { names: { security: name } },
        views: [{ title: name, path: "own", cards: [] }],
      });
      await page.goto(`${dashboard}/home`);
      const dialog = await openPages(page, press);
      const rows = pageRows(dialog);
      const usual = (await rows.filter({ hasText: en.topic_household }).boundingBox())!;
      const long = rows.filter({ hasText: name });
      await expect(long).toHaveCount(2);
      for (const row of await long.all()) {
        const edge = (await row.boundingBox())!;
        expect(edge.height).toBeCloseTo(usual.height, 0);
        const label = row.locator(".row > .grow");
        expect(await label.evaluate((text) => text.scrollWidth - text.clientWidth)).toBeGreaterThan(
          0,
        );
        // Handle, eye, pencil and for a page of the user the bin, none on the name or on another.
        const parts = await row
          .locator(".row > button, .row > .grow")
          .evaluateAll((all) =>
            all.map((part) => part.getBoundingClientRect().toJSON() as DOMRect),
          );
        expect(parts.length).toBeGreaterThanOrEqual(4);
        for (const [index, { left, right, width }] of parts.entries()) {
          expect(left).toBeGreaterThanOrEqual(index ? parts[index - 1]!.right : edge.x);
          expect(right).toBeLessThanOrEqual(edge.x + edge.width);
          expect(width).toBeGreaterThanOrEqual(40);
        }
      }
      expect(
        await page
          .locator("fh-settings-dialog .body")
          .evaluate((body) => body.scrollWidth - body.clientWidth),
      ).toBeLessThanOrEqual(0);
    });

    test(`a name of ${kind} with 80 characters moves nothing on the pages`, async ({
      page,
      dashboard,
      homeAssistant,
    }, { project }) => {
      const show = async (topics: object): Promise<{ tiles: unknown; bar: unknown }> => {
        await saveDashboard(homeAssistant, dashboardPath(project.name), {
          topics,
          moment: {
            enabled: true,
            otherwise: { tiles: ["weather", "openings", "lights", "tasks"] },
          },
        });
        await page.goto(`${dashboard}/home`);
        await page.reload();
        await expect(page.locator("fh-moment-card .tile")).toHaveCount(4);
        await expect(page.locator("fh-topic-card")).toHaveCount(2);
        await expect(entryOf(page, en.bar_home)).toBeVisible();
        await (await watchLayout(page)).finish();
        const boxes = (target: Locator): Promise<object[]> =>
          target.evaluateAll((all) =>
            all.map((element) => {
              const { x, y, width, height } = element.getBoundingClientRect();
              return { x, y: y + window.scrollY, width, height };
            }),
          );
        return {
          tiles: await boxes(
            page.locator("fh-moment-card .tile, fh-topic-card, fh-field-card, fh-room-card"),
          ),
          bar: (await boxes(page.getByRole("navigation", { name: en.pages }).locator(".bar"))).map(
            (box) => ({ ...box, width: 0, x: 0 }),
          ),
        };
      };
      const usual = await show({});
      const names = Object.fromEntries(
        ["today", "household", "security", "development", "technology"].map((topic) => [
          topic,
          name,
        ]),
      );
      const long = await show({ names });
      expect(long).toEqual(usual);
      // Those of Security and of Today.
      await expect(page.locator("fh-moment-card .tile", { hasText: name })).toHaveCount(2);
      await expect(page.locator("fh-topic-card", { hasText: name })).toHaveCount(2);
      await expect(page.locator("fh-field-card", { hasText: name })).toHaveCount(2);
      await expect(entryOf(page, name)).toHaveCount(5);

      const entries = await page
        .getByRole("navigation", { name: en.pages })
        .getByRole("button")
        .evaluateAll((all) =>
          all.map((entry) => entry.getBoundingClientRect().toJSON() as DOMRect),
        );
      for (const [index, { left, width }] of entries.entries()) {
        if (index > 0) expect(left).toBeGreaterThanOrEqual(entries[index - 1]!.right);
        expect(width).toBeLessThan(360 / 2);
      }

      // The title of the page is the one place where the name is shown in full.
      await page.goto(`${dashboard}/topic-security`);
      await expect(page.locator("fh-header-card h1")).toHaveText(name);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0);
    });
  }
});
