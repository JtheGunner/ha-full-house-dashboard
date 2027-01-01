import { test as base, type Locator } from "@playwright/test";
import { HomeAssistantClient } from "./client";
import { dashboardPath, resetDashboard } from "./dashboards";

export type Press = (target: Locator) => Promise<void>;

interface TestFixtures {
  /** Address of the dashboard for this screen size, with its automatic content. */
  dashboard: string;
  /** Uses a finger on the phone and the mouse on the desktop. */
  press: Press;
}

interface WorkerFixtures {
  homeAssistant: HomeAssistantClient;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  baseURL: process.env.E2E_URL,
  storageState: process.env.E2E_LOGIN,
  homeAssistant: [
    // eslint-disable-next-line no-empty-pattern -- Playwright reads the needed fixtures from it
    async ({}, use) => {
      const { E2E_URL: url, E2E_TOKEN: token } = process.env;
      if (!url || !token) throw new Error("Home Assistant was not started by the global setup");
      const client = await HomeAssistantClient.connect(url, token);
      await use(client);
      client.close();
    },
    { scope: "worker" },
  ],
  dashboard: async ({ homeAssistant }, use, { project }) => {
    const path = dashboardPath(project.name);
    await resetDashboard(homeAssistant, path);
    await use(`/${path}`);
  },
  press: async ({ hasTouch }, use) => {
    await use((target) => (hasTouch ? target.tap() : target.click()));
  },
});

export { expect } from "@playwright/test";
