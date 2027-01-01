import { domainOf, lookOf } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/** The icon of one kind of value, as in the file `icons.json` of an integration. */
interface Icons {
  default?: unknown;
  /** By the state, such as another one while something is wrong. */
  state?: Record<string, unknown>;
  /** By the number from which on it counts. */
  range?: Record<string, unknown>;
}
/** By domain and then by what the value is: the key of the integration, or the class. */
type IconsOfKinds = Record<string, Record<string, Icons | undefined> | undefined>;

interface Entry {
  /** Missing until Home Assistant has answered. */
  icons?: IconsOfKinds;
  waiting: Set<() => void>;
}

/** By integration; `CLASSES` for those that Home Assistant has for classes. */
const entries = new Map<string, Entry>();
const CLASSES = "";
/** What Home Assistant has for a whole domain, beside its classes. */
const ANY_CLASS = "_";

/** For tests. */
export const forgetIcons = (): void => entries.clear();

async function load(hass: HomeAssistant, integration: string, entry: Entry): Promise<void> {
  const question =
    integration === CLASSES
      ? { category: "entity_component" }
      : { category: "entity", integration };
  try {
    const answer = await hass.callWS!<{ resources?: Record<string, unknown> } | null>({
      type: "frontend/get_icons",
      ...question,
    });
    const resources = answer?.resources ?? {};
    entry.icons = ((integration === CLASSES ? resources : resources[integration]) ??
      {}) as IconsOfKinds;
  } catch {
    // An icon is not worth a message, and a general one is there. Asked again after a reload.
    entry.icons = {};
  }
  const { waiting } = entry;
  entry.waiting = new Set();
  for (const answered of waiting) answered();
}

/** What Home Assistant has answered so far. The first question for an integration asks it. */
function iconsFrom(
  hass: HomeAssistant,
  integration: string,
  onAnswer: () => void,
): IconsOfKinds | undefined {
  const known = entries.get(integration);
  if (known?.icons || !hass.callWS) return known?.icons;
  const entry = known ?? { waiting: new Set() };
  entry.waiting.add(onAnswer);
  if (!known) {
    entries.set(integration, entry);
    void load(hass, integration, entry);
  }
  return undefined;
}

/** Like Home Assistant: by the state, else by how high it is, else the usual one. */
function iconIn(icons: Icons | undefined, state: string): string | undefined {
  const value = state.trim() === "" ? NaN : Number(state);
  const [from] = Object.keys(icons?.range ?? {})
    .filter((start) => Number(start) <= value)
    .sort((a, b) => Number(b) - Number(a));
  const icon =
    icons?.state?.[state] ??
    (from === undefined ? undefined : icons?.range?.[from]) ??
    icons?.default;
  return typeof icon === "string" ? icon : undefined;
}

/**
 * The icon that Home Assistant shows for an entity. Integrations keep theirs in a file, and the
 * state does not name them, so Home Assistant has to be asked: until then it is a general one, and
 * `onAnswer` says when to draw again.
 */
export function iconOfEntity(
  hass: HomeAssistant,
  state: HassEntityState | undefined,
  onAnswer: () => void,
): string {
  if (!state || typeof state.attributes.icon === "string") return lookOf(state).icon;
  const domain = domainOf(state.entity_id);
  const { platform, translation_key: key } = hass.entities[state.entity_id] ?? {};
  const iconOf = (icons: IconsOfKinds | undefined, kind: string): string | undefined =>
    iconIn(icons?.[domain]?.[kind], state.state);
  if (platform && key) {
    const icons = iconsFrom(hass, platform, onAnswer);
    const own = iconOf(icons, key);
    // Without an answer yet, it is too early to ask for anything more general.
    if (own || !icons) return own ?? lookOf(state).icon;
  }
  const { device_class: cls } = state.attributes;
  return lookOf(state, () => {
    const icons = iconsFrom(hass, CLASSES, onAnswer);
    return (typeof cls === "string" && iconOf(icons, cls)) || iconOf(icons, ANY_CLASS);
  }).icon;
}
