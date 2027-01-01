import type { Build, Difference, Subject } from "../../scripts/nightwatch/types";

/** A night, or a core with the frontend of another day such as `nightly-20270101+frontend-20261230`. */
export function buildOf(id: string): Build {
  const [core = "", frontend] = id.split("+frontend-");
  const day = frontend ?? core.replace("nightly-", "");
  const isNight = core.startsWith("nightly-");
  return {
    id,
    environment: `/builds/${id}`,
    core: isNight ? { version: "2027.2.0.dev0", commit: `core-${core}` } : { version: core },
    frontend: { version: /^\d{8}$/.test(day) ? `${day}.0.dev0` : day },
  };
}

export const SUBJECT: Subject = {
  name: "Full House Dashboard",
  bundle: "/repository/dist/ha-full-house-dashboard.js",
  dashboard: { views: [] },
};

export const MISSING_PICKER: Difference = {
  kind: "missing",
  where: "hui-card-picker in the editor of the popup",
  before: "hui-card-picker is shown",
  after: "hui-card-picker is not defined",
};
