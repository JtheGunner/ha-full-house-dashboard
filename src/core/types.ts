export interface HassEntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed?: string;
  /** Also after a change of the attributes alone. */
  last_updated?: string;
}

export interface HassEntityRegistryEntry {
  entity_id: string;
  name?: string | null;
  device_id?: string | null;
  area_id?: string | null;
  platform?: string;
  /** The integration's own key for what the entity is, the same in every language. */
  translation_key?: string;
  entity_category?: "config" | "diagnostic" | null;
  hidden?: boolean;
}

export interface HassDevice {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
  identifiers?: [string, string][];
  area_id?: string | null;
  /** A service is no device one could touch, such as a calendar account. */
  entry_type?: "service" | null;
  /** The device that this one is part of, such as the server of a virtual machine. */
  via_device_id?: string | null;
  /** The page where it is looked after, which for a repository is the one of its host. */
  configuration_url?: string | null;
}

export interface HassArea {
  area_id: string;
  name: string;
  icon?: string | null;
  temperature_entity_id?: string | null;
  humidity_entity_id?: string | null;
}

type ThemeColors = Record<string, unknown>;
/** The variables a theme names, without the leading dashes; `modes` has those for one mode only. */
export type Theme = ThemeColors & { modes?: { light?: ThemeColors; dark?: ThemeColors } };

export interface HomeAssistant {
  states: Record<string, HassEntityState>;
  entities: Record<string, HassEntityRegistryEntry>;
  devices: Record<string, HassDevice>;
  areas: Record<string, HassArea>;
  /** Both are missing until Home Assistant knows the user. */
  /** `time_format` is "12" or "24", or a word for leaving it to the language or the browser. */
  /** `first_weekday` is a day such as "monday", or "language". */
  locale?: { language: string; time_format?: string; first_weekday?: string };
  language?: string;
  /**
   * The settings of the home, not of the user. `state` is that of Home Assistant itself, such as
   * "STARTING" or "RUNNING".
   */
  config?: { time_zone?: string; state?: string; currency?: string };
  user?: { id?: string; name?: string; is_admin?: boolean };
  themes?: {
    darkMode?: boolean;
    /** The name of the theme that is shown. */
    theme?: string;
    themes?: Record<string, Theme>;
  };
  /** What the user chose in the profile; another object after every change. */
  selectedTheme?: {
    theme?: string;
    primaryColor?: string;
    /** Missing while the mode follows the device. */
    dark?: boolean;
  } | null;
  formatEntityState?: (state: HassEntityState, value?: string) => string;
  formatEntityAttributeValue?: (
    state: HassEntityState,
    attribute: string,
    value?: unknown,
  ) => string;
  /** Home Assistant's own texts. */
  localize?: (key: string) => string;
  /** Loads texts that not every page has, here the names of all integrations. */
  loadBackendTranslation?: (category: "title") => Promise<(key: string) => string>;
  /** A message to Home Assistant over its websocket. */
  callWS?: <T>(message: { type: string; [key: string]: unknown }) => Promise<T>;
  /** Stays the same object for as long as the page is open, also when it is lost and back. */
  connection?: {
    subscribeEvents: <T>(callback: (event: T) => void, eventType: string) => Promise<unknown>;
    subscribeMessage<T>(
      callback: (message: T) => void,
      message: { type: string; [key: string]: unknown },
      /** Without it, the connection subscribes anew by itself, but tells nobody of a refusal. */
      options?: { resubscribe?: boolean },
    ): Promise<() => Promise<void>>;
    connected?: boolean;
    /** "ready" comes each time the connection is back. */
    addEventListener?: (type: "ready", listener: () => void) => void;
    removeEventListener?: (type: "ready", listener: () => void) => void;
  };
  callService: (
    domain: string,
    service: string,
    data?: Record<string, unknown>,
  ) => Promise<unknown>;
}

/** Any dashboard card configuration, built-in or from the community. */
export interface LovelaceCardConfig {
  type: string;
  [key: string]: unknown;
}

export interface LovelaceCard extends HTMLElement {
  hass?: HomeAssistant;
}
