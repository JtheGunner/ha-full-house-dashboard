import { appendFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { FullConfig } from "@playwright/test";
import { dashboardPath } from "./dashboards";
import { setUp } from "./first-setup";
import { install, resolveVersion, start, type Server } from "./server";

/** Runs one Home Assistant for all tests, in a folder that is gone afterwards. */
export default async function globalSetup(config: FullConfig): Promise<() => Promise<void>> {
  const version = resolveVersion(process.env.HOME_ASSISTANT_VERSION);
  const { GITHUB_STEP_SUMMARY: summary } = process.env;
  console.log(`Testing with Home Assistant ${version}`);
  if (summary) appendFileSync(summary, `Tested with Home Assistant ${version}\n`);

  const output = config.projects[0]!.outputDir;
  const root = mkdtempSync(join(tmpdir(), "full-house-e2e-"));
  let server: Server | undefined;
  const tearDown = async (): Promise<void> => {
    await server?.stop();
    rmSync(root, { recursive: true, force: true });
  };
  try {
    install(version, root);
    mkdirSync(output, { recursive: true });
    server = await start(root, join(output, "home-assistant.log"));
    const login = join(root, "login.json");
    const dashboards = config.projects.map(({ name }) => dashboardPath(name));
    // The tests run in processes of their own, which inherit these.
    process.env.E2E_TOKEN = await setUp(server.url, dashboards, login);
    process.env.E2E_URL = server.url;
    // The invented past ends on this day, also for tests that run after midnight.
    process.env.E2E_STARTED = new Date().toISOString();
    process.env.E2E_LOGIN = login;
  } catch (error) {
    await tearDown();
    throw error;
  }
  return tearDown;
}
