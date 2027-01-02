import { answerOf, isRefusal, messageOf } from "./answer";
import { validateConfig, type FullHouseConfig, type PopupsConfig } from "./config";
import { holdPlace } from "./hold-place";
import { t } from "./i18n";
import { SETTINGS_KEY, settingsIn, withSettings, type SavedDashboard } from "./saved-dashboard";
import { noteDashboard } from "./shown-dashboard";
import type { HomeAssistant } from "./types";

/** Why a change could not be saved; `yaml`: the dashboard is kept in a file. */
export class SaveError extends Error {
  /** It was sent, and nobody has said no: it may be saved all the same. */
  isAnswerLost = false;

  constructor(
    readonly reason: "yaml" | "other",
    message: string,
    /** What belongs at the top level of the file once Home Assistant has taken control. */
    readonly block?: object,
  ) {
    super(message);
  }
}

function toSaveError(error: unknown, block?: object): SaveError {
  if (error instanceof SaveError) return error;
  const message = messageOf(error);
  return /not supported/i.test(message)
    ? new SaveError("yaml", message, block)
    : new SaveError("other", message);
}

let savingCount = 0;

const onUnload = (event: Event): void => event.preventDefault();

/**
 * Lets the browser ask before the page is left while something is being saved, which would break it
 * off. Going to another page of Home Assistant does not.
 */
async function guarded<T>(saving: Promise<T>): Promise<T> {
  savingCount += 1;
  window.addEventListener("beforeunload", onUnload);
  try {
    return await saving;
  } finally {
    savingCount -= 1;
    if (savingCount === 0) window.removeEventListener("beforeunload", onUnload);
  }
}

/** The last change of each dashboard, so that the next one starts from its result. */
const running = new Map<string | null, Promise<unknown>>();

/**
 * Changes the settings of the saved dashboard and returns the new ones. It starts from what is
 * saved now, so that changes made elsewhere in the meantime survive. One change follows the other.
 */
export function saveSettings(
  hass: HomeAssistant,
  url_path: string | null,
  change: (config: FullHouseConfig) => FullHouseConfig,
): Promise<FullHouseConfig> {
  const before = running.get(url_path) ?? Promise.resolve();
  const saving = guarded(before.then(() => save(hass, url_path, change)));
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
  let block: object | undefined;
  let isSent = false;
  try {
    if (!hass.callWS) throw new SaveError("other", t(hass, "no_connection"));
    const silence = (): SaveError => new SaveError("other", t(hass, "no_answer"));
    const saved = await answerOf(
      hass.callWS<SavedDashboard>({ type: "lovelace/config", url_path }),
      silence,
    );
    const settings = settingsIn(saved);
    if (!settings) throw new SaveError("other", t(hass, "not_our_dashboard"));
    const next = change(settings.config);
    // A configuration that fails here would replace the whole dashboard with an error.
    validateConfig(next, hass);
    if (settings.source !== "strategy") block = { [SETTINGS_KEY]: next };
    const config = withSettings(hass, saved, settings, next);
    isSent = true;
    const letGo = holdPlace();
    try {
      await answerOf(hass.callWS({ type: "lovelace/config/save", url_path, config }), silence);
    } finally {
      letGo();
    }
    isSent = false;
    noteDashboard(url_path, config);
    return next;
  } catch (error) {
    const problem = toSaveError(error, block);
    problem.isAnswerLost = isSent && problem.reason === "other" && !isRefusal(error);
    throw problem;
  }
}

/** Changes only the popups. */
export const savePopups = (
  hass: HomeAssistant,
  url_path: string | null,
  change: (popups: PopupsConfig | undefined) => PopupsConfig | undefined,
): Promise<FullHouseConfig> =>
  saveSettings(hass, url_path, ({ popups, ...config }) => {
    const next = change(popups);
    return next ? { ...config, popups: next } : config;
  });
