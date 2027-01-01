import { defineConfig } from "@playwright/test";

const isCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "test/e2e",
  outputDir: "test-results",
  globalSetup: "./test/e2e/support/global-setup.ts",
  // On GitHub, shorter than the limit of the workflow, so that screenshots and logs are still kept.
  // There, each half of a project runs on its own; at home, all run one after the other.
  globalTimeout: (isCi ? 12 : 20) * 60_000,
  timeout: 45_000,
  expect: { timeout: 15_000 },
  // All tests share one Home Assistant.
  workers: 1,
  retries: 0,
  forbidOnly: isCi,
  reporter: isCi ? [["list"], ["github"]] : "list",
  use: {
    browserName: "chromium",
    locale: "en-GB",
    timezoneId: "Europe/Zurich",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    {
      name: "phone",
      use: { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true },
    },
  ],
});
