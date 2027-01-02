import type { HomeAssistantClient } from "./client.ts";
import { deviceOf } from "./devices.ts";

/** Every screen size has a dashboard of its own, stored by Home Assistant so that it can be saved. */
export const dashboardPath = (project: string): string => `full-house-${project}`;

/** Gives the dashboard its automatic content, with these settings. */
export const saveDashboard = (
  client: HomeAssistantClient,
  path: string,
  settings: Record<string, unknown>,
): Promise<unknown> =>
  client.call("lovelace/config/save", {
    url_path: path,
    config: { strategy: { type: "custom:full-house", ...settings } },
  });

/** Gives the dashboard its automatic content. */
export const resetDashboard = (client: HomeAssistantClient, path: string): Promise<unknown> =>
  saveDashboard(client, path, {});

/** Whose the invented watch is, as the setting `topics` has it. Until then, it is a question. */
export const ownerOfWatch = async (
  client: HomeAssistantClient,
  person: string,
): Promise<{ owners: Record<string, string> }> => ({
  owners: { [await deviceOf(client, "sensor.watch_steps")]: person },
});

/** Gives the dashboard one page of sections with these cards, as if it was made by hand. */
export const savePlainDashboard = (
  client: HomeAssistantClient,
  path: string,
  cards: object[],
): Promise<unknown> =>
  client.call("lovelace/config/save", {
    url_path: path,
    config: {
      views: [{ title: "Plain", path: "plain", type: "sections", sections: [{ cards }] }],
    },
  });
