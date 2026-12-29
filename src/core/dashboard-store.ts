import { answerOf } from "./answer";
import { validateConfig, type FullHouseConfig, type PopupsConfig } from "./config";
import { holdPlace } from "./hold-place";
import { t } from "./i18n";
import type { HomeAssistant } from "./types";

export const STRATEGY_TYPE = "custom:full-house";

/** Why a change could not be saved; `yaml`: the dashboard is kept in a file. */
export class SaveError extends Error {
  constructor(
    readonly reason: "yaml" | "other",
    message: string,
  ) {
    super(message);
  }
}

/** The dashboard of the current page; Home Assistant's default one has no path of its own. */
export function currentUrlPath(): string | null {
  const path = window.location.pathname.split("/")[1] ?? "";
  return path === "" || path === "lovelace" ? null : path;
}

function toSaveError(error: unknown): SaveError {
  if (error instanceof SaveError) return error;
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String(error.message)
      : String(error);
  return new SaveError(/not supported/i.test(message) ? "yaml" : "other", message);
}

/** The last change of each dashboard, so that the next one starts from its result. */
const running = new Map<string | null, Promise<unknown>>();

/**
 * Changes the settings in the saved dashboard and returns its new configuration. It starts from what
 * is saved now, so that changes made elsewhere in the meantime survive. One change follows the other.
 */
export function saveDashboard(
  hass: HomeAssistant,
  url_path: string | null,
  change: (config: FullHouseConfig) => FullHouseConfig,
): Promise<FullHouseConfig> {
  const before = running.get(url_path) ?? Promise.resolve();
  const saving = before.then(() => save(hass, url_path, change));
  running.set(
    url_path,
    saving.catch(() => undefined),
  );
  return saving;
}

async function save(
  hass: HomeAssistant,
  url_path: string | null,
  change: (config: FullHouseConfig) => FullHouseConfig,
): Promise<FullHouseConfig> {
  try {
    if (!hass.callWS) throw new SaveError("other", t(hass, "no_connection"));
    const silence = (): SaveError => new SaveError("other", t(hass, "no_answer"));
    const saved = await answerOf(
      hass.callWS<{ strategy?: FullHouseConfig }>({ type: "lovelace/config", url_path }),
      silence,
    );
    if (saved.strategy?.type !== STRATEGY_TYPE)
      throw new SaveError("other", t(hass, "not_our_dashboard"));
    const strategy = change(saved.strategy);
    // A configuration that fails here would replace the whole dashboard with an error.
    validateConfig(strategy, hass);
    const letGo = holdPlace();
    try {
      await answerOf(
        hass.callWS({ type: "lovelace/config/save", url_path, config: { ...saved, strategy } }),
        silence,
      );
    } finally {
      letGo();
    }
    return strategy;
  } catch (error) {
    throw toSaveError(error);
  }
}

/** Changes only the popups of the saved dashboard. */
export const savePopups = (
  hass: HomeAssistant,
  url_path: string | null,
  change: (popups: PopupsConfig | undefined) => PopupsConfig | undefined,
): Promise<FullHouseConfig> =>
  saveDashboard(hass, url_path, (config) => {
    const next: FullHouseConfig = { ...config };
    const popups = change(config.popups);
    if (popups) next.popups = popups;
    else delete next.popups;
    return next;
  });
