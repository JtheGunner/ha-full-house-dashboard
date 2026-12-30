import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { many } from "./parts";

const PROJECTS = 45;
const VALUES_PER_PROJECT = 40;
const KEYS = {
  mystery_code: ["stars", "open_pull_requests", "latest_release", "last_commit", "size", "owner"],
  mystery_tracker: ["issues_open", "issues_total", "issues_resolved", "progress", "due"],
};

/** Projects that all have the same values, half of them in each of two integrations. */
export const developer = (): HomeAssistant =>
  fixtureHass(
    {},
    many(PROJECTS, (project) => {
      const platform = project % 2 === 0 ? "mystery_tracker" : "mystery_code";
      const keys = KEYS[platform];
      return many(VALUES_PER_PROJECT, (index) => ({
        id: `sensor.project_${project}_value_${index}`,
        device: `project_${project}`,
        service: true,
        platform,
        key: keys[index % keys.length],
      }));
    }),
  );
