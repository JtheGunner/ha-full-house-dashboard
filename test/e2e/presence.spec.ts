import { randomBytes } from "node:crypto";
import type { Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { HomeAssistantClient } from "./support/client";
import { dashboardPath, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { holdHistory } from "./support/history";
import { watchLayout } from "./support/layout";

const WEEK_MS = 7 * 24 * 3_600_000;
const SOURCES = [
  "person.mia",
  "device_tracker.mia_phone",
  "device_tracker.mia_wifi",
  "person.ben",
  "device_tracker.ben_wifi",
];
/** Mia at home, Ben away, and "Demo", for whom the first setup made a person without a tracker. */
const PEOPLE = "1 at home · 1 unsure";

const chip = (page: Page) => page.locator("fh-header-card .chip").filter({ hasText: PEOPLE });

/** What the dashboard asks for, with the time and the size of the answer. */
async function askHistory(client: HomeAssistantClient) {
  const start = performance.now();
  const answer = await client.call<Record<string, { s: string; lu: number }[]>>(
    "history/history_during_period",
    {
      start_time: new Date(Date.now() - WEEK_MS).toISOString(),
      entity_ids: SOURCES,
      minimal_response: true,
      no_attributes: true,
    },
  );
  const rows = Object.values(answer).reduce((sum, list) => sum + list.length, 0);
  return { answer, rows, ms: performance.now() - start, bytes: JSON.stringify(answer).length };
}

/** Logs in somebody who is no administrator, as the page for the login does it. */
async function logInUser(admin: HomeAssistantClient, url: string) {
  const [username, password] = ["guest", "test"].map(
    (name) => `${name}${randomBytes(12).toString("hex")}`,
  );
  const { user } = await admin.call<{ user: { id: string } }>("config/auth/create", {
    name: "Guest",
    group_ids: ["system-users"],
  });
  await admin.call("config/auth_provider/homeassistant/create", {
    user_id: user.id,
    username,
    password,
  });
  const clientId = `${url}/`;
  const post = async (path: string, body: object): Promise<Record<string, unknown>> => {
    const isForm = body instanceof URLSearchParams;
    const response = await fetch(`${url}${path}`, {
      method: "POST",
      body: isForm ? body : JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return (await response.json()) as Record<string, unknown>;
  };
  const { flow_id } = await post("/auth/login_flow", {
    client_id: clientId,
    handler: ["homeassistant", null],
    redirect_uri: clientId,
  });
  const { result: code } = await post(`/auth/login_flow/${String(flow_id)}`, {
    client_id: clientId,
    username,
    password,
  });
  const tokens = await post(
    "/auth/token",
    new URLSearchParams({
      grant_type: "authorization_code",
      code: String(code),
      client_id: clientId,
    }),
  );
  const hassTokens = {
    ...tokens,
    hassUrl: url,
    clientId,
    expires: Date.now() + Number(tokens.expires_in) * 1000,
  };
  return { id: user.id, token: String(tokens.access_token), hassTokens };
}

test("the header says who is at home from the sources that are steady", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  // The phone of Mia says "away", but has changed its mind too often.
  expect(await homeAssistant.stateOf("device_tracker.mia_phone")).toBe("not_home");
  await page.goto(`${dashboard}/home`);
  await expect(chip(page)).toBeVisible();
  await page.goto(`${dashboard}/topic-security`);
  const people = page.locator("fh-security-card .line");
  await expect(people.filter({ hasText: "Mia" })).toContainText("Home");
  await expect(people.filter({ hasText: "Ben" })).toContainText("Away");

  const { answer, rows, ms, bytes } = await askHistory(homeAssistant);
  expect(Object.keys(answer).sort()).toEqual([...SOURCES].sort());
  expect(answer["device_tracker.mia_phone"]!.length).toBeGreaterThan(36);
  console.log(
    `History of the invented home (${project.name}): ${SOURCES.length} sources, ${rows} rows, ` +
      `${(bytes / 1024).toFixed(1)} KB, ${ms.toFixed(0)} ms`,
  );
});

test("nothing moves when it is known who is at home", async ({ page, dashboard, homeAssistant }, {
  project,
}) => {
  // Only as many chips as fill the first row, so that the one for people begins another.
  await savePlainDashboard(homeAssistant, dashboardPath(project.name), [
    { type: "custom:fh-header-card", hide_chips: ["dark_mode", "openings", "all_good"] },
    { type: "custom:fh-heading-card", heading: "Rooms" },
  ]);
  const history = await holdHistory(page);
  await page.goto(`${dashboard}/plain`);
  await expect(page.locator("fh-header-card .chip").first()).toBeVisible();
  const layout = await watchLayout(page);
  await expect(chip(page)).toBeHidden();

  history.release();
  await expect(chip(page)).toBeVisible();
  const shifts = await layout.finish();
  expect(shifts).toHaveLength(2);
  expect(shifts.filter(({ position, height }) => position > 1 || height > 1)).toEqual([]);
});

test("a source can be chosen on the page What was found", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/topic-found`);
  const mia = page.locator("fh-found-card li.item").filter({ hasText: "Mia" }).first();
  await expect(mia).toContainText("Mia Handy: changes too often, 46 times in 7 days");
  await press(mia.getByRole("button", { name: "Mia Handy: Mia" }));
  await expect(mia).toContainText(`Source: Mia Handy · ${en.found_chosen}`);
  // The page says so at once, and saves meanwhile.
  await expect
    .poll(() => homeAssistant.call("lovelace/config", { url_path: dashboard.slice(1) }))
    .toMatchObject({
      strategy: { topics: { presence: { "person.mia": "device_tracker.mia_phone" } } },
    });
  await page.goto(`${dashboard}/home`);
  await expect(
    page.locator("fh-header-card .chip").filter({ hasText: "0 at home · 1 unsure" }),
  ).toBeVisible();
});

test("the page What was found follows a source and moves nothing", async ({ page, dashboard }) => {
  const [url, token] = [process.env.E2E_URL!, process.env.E2E_TOKEN!];
  const wifi = `${url}/api/states/device_tracker.mia_wifi`;
  const headers = { Authorization: `Bearer ${token}` };
  const before = (await (await fetch(wifi, { headers })).json()) as object;
  const send = async (state: object): Promise<void> => {
    const response = await fetch(wifi, { method: "POST", headers, body: JSON.stringify(state) });
    expect(response.ok).toBe(true);
  };
  await page.goto(`${dashboard}/topic-found`);
  const mia = page.locator("fh-found-card li.item").filter({ hasText: "Mia" }).first();
  const said = mia.locator(".label:not([aria-hidden=true])");
  await expect(said).toContainText("46 times in 7 days");
  const tops = (): Promise<number[]> =>
    page
      .locator("fh-found-card button")
      .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().top));
  const layout = await watchLayout(page);
  const start = await tops();
  try {
    await send({ ...before, state: "unavailable" });
    await expect(said).toContainText(`Mia WLAN: ${en.found_source_unknown}`);
    expect(await tops()).toEqual(start);
  } finally {
    await send(before);
  }
  await expect(said).not.toContainText("Mia WLAN:");
  expect(await tops()).toEqual(start);
  expect((await layout.finish()).filter(({ position, height }) => position + height > 1)).toEqual(
    [],
  );
});

test("somebody who is no administrator sees it, too", async ({
  browser,
  homeAssistant,
  dashboard,
}) => {
  const url = process.env.E2E_URL!;
  const user = await logInUser(homeAssistant, url);
  const client = await HomeAssistantClient.connect(url, user.token);
  const context = await browser.newContext({
    baseURL: url,
    storageState: {
      cookies: [],
      origins: [
        {
          origin: url,
          localStorage: [
            { name: "hassTokens", value: JSON.stringify(user.hassTokens) },
            { name: "selectedLanguage", value: JSON.stringify("en") },
          ],
        },
      ],
    },
  });
  try {
    expect((await askHistory(client)).rows).toBeGreaterThan(36);
    const related = await client.call<{ person?: string[] }>("search/related", {
      item_type: "entity",
      item_id: "device_tracker.mia_wifi",
    });
    expect(related.person).toEqual(["person.mia"]);
    const page = await context.newPage();
    await page.goto(`${dashboard}/home`);
    await expect(chip(page)).toBeVisible();
  } finally {
    await context.close();
    client.close();
    await homeAssistant.call("config/auth/delete", { user_id: user.id });
  }
});
