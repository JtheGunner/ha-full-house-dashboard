import type { HomeAssistantClient } from "./client";

/** Every screen size has a dashboard of its own, stored by Home Assistant so that it can be saved. */
export const dashboardPath = (project: string): string => `full-house-${project}`;

/** Gives the dashboard its automatic content. */
export const resetDashboard = (client: HomeAssistantClient, path: string): Promise<unknown> =>
  client.call("lovelace/config/save", {
    url_path: path,
    config: { strategy: { type: "custom:full-house" } },
  });
