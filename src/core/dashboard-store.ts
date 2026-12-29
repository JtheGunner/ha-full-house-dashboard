import { validateConfig, type FullHouseConfig, type PopupsConfig } from "./config";
import { t } from "./i18n";
import type { HomeAssistant } from "./types";

const STRATEGY_TYPE = "custom:full-house";

/** Why a change could not be saved; `yaml`: the dashboard is kept in a file. */
export class SaveError extends Error {
  constructor(
    readonly reason: "yaml" | "other",
    message: string,
  ) {
    super(message);
  }
}

const ANSWER_MS = 15_000;

/** The connection may be gone without an error; nobody should wait for it for ever. */
async function answerOf<T>(hass: HomeAssistant, request: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const silence = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new SaveError("other", t(hass, "no_answer"))), ANSWER_MS);
  });
  try {
    return await Promise.race([request, silence]);
  } finally {
    clearTimeout(timer);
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

/**
 * Changes only the popups of the saved dashboard and returns its new configuration. It starts from
 * what is saved now, so that changes made elsewhere in the meantime survive.
 */
export async function savePopups(
  hass: HomeAssistant,
  url_path: string | null,
  change: (popups: PopupsConfig | undefined) => PopupsConfig | undefined,
): Promise<FullHouseConfig> {
  try {
    if (!hass.callWS) throw new SaveError("other", t(hass, "no_connection"));
    const saved = await answerOf(
      hass,
      hass.callWS<{ strategy?: FullHouseConfig }>({ type: "lovelace/config", url_path }),
    );
    if (saved.strategy?.type !== STRATEGY_TYPE)
      throw new SaveError("other", t(hass, "not_our_dashboard"));
    const strategy: FullHouseConfig = { ...saved.strategy };
    const popups = change(strategy.popups);
    if (popups) strategy.popups = popups;
    else delete strategy.popups;
    // A configuration that fails here would replace the whole dashboard with an error.
    validateConfig(strategy, hass);
    await answerOf(
      hass,
      hass.callWS({ type: "lovelace/config/save", url_path, config: { ...saved, strategy } }),
    );
    return strategy;
  } catch (error) {
    throw toSaveError(error);
  }
}
