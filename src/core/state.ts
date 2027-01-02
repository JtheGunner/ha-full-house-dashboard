import { agoText } from "./ago";
import { asTitle, languageOf, t, type LocaleKey } from "./i18n";
import type { ShownState } from "./light-pairs";
import type { HassEntityState, HomeAssistant } from "./types";

const MINUTE = 60_000;
/** The units of a time, in milliseconds. */
export const DURATIONS: Record<string, number> = {
  ms: 1,
  s: 1000,
  min: MINUTE,
  h: 60 * MINUTE,
  d: 24 * 60 * MINUTE,
  w: 7 * 24 * 60 * MINUTE,
};

/** What a device does for the home; each kind has a colour, see `KINDS` in tokens.ts. */
export type KindName = "light" | "heat" | "cool" | "media" | "cover";

/** Asked many thousand times for one home, so it makes no list of the parts. */
export function domainOf(entityId: string): string {
  const end = entityId.indexOf(".");
  return end < 0 ? entityId : entityId.slice(0, end);
}

const INACTIVE = new Set([
  "off",
  "closed",
  "idle",
  "standby",
  "docked",
  "locked",
  "ok",
  "unavailable",
  "unknown",
  "not_home",
]);

/** Their state is the time they were last run, so it says nothing about being on. */
const STATELESS = new Set(["scene", "button", "input_button"]);

/** Their state is a reading, a choice or a time; neither on nor off. */
const WITHOUT_ON_OFF = new Set([
  "sensor",
  "event",
  "number",
  "input_number",
  "counter",
  "select",
  "input_select",
  "text",
  "input_text",
  "date",
  "time",
  "datetime",
  "input_datetime",
  "weather",
  "air_quality",
  "sun",
  "zone",
  "image",
  "todo",
  "tag",
  "notify",
]);

export const hasOnOff = (entityId: string): boolean => !WITHOUT_ON_OFF.has(domainOf(entityId));

export function isUnavailable(state: HassEntityState | undefined): boolean {
  return !state || state.state === "unavailable";
}

/** What an entity reports, or nothing while that is not known. */
export function reportedState(hass: HomeAssistant, entityId: string): string | undefined {
  const state = hass.states[entityId]?.state.trim();
  return state && state !== "unavailable" && state !== "unknown" ? state : undefined;
}

/** The number an entity reports, or nothing while it reports none. */
export function reportedNumber(
  hass: HomeAssistant,
  entityId: string | undefined,
): number | undefined {
  const value = Number((entityId && reportedState(hass, entityId)) || NaN);
  return Number.isFinite(value) ? value : undefined;
}

export function isActive(state: HassEntityState | undefined): boolean {
  if (!state || STATELESS.has(domainOf(state.entity_id))) return false;
  if (domainOf(state.entity_id) === "climate") {
    const action = state.attributes.hvac_action;
    return typeof action === "string"
      ? !["off", "idle"].includes(action)
      : !INACTIVE.has(state.state);
  }
  return !INACTIVE.has(state.state);
}

const DOMAIN_LOOK: Record<string, { icon: string; kind: KindName }> = {
  light: { icon: "mdi:lightbulb-outline", kind: "light" },
  climate: { icon: "mdi:radiator", kind: "heat" },
  cover: { icon: "mdi:curtains", kind: "cover" },
  media_player: { icon: "mdi:speaker", kind: "media" },
  vacuum: { icon: "mdi:robot-vacuum", kind: "cover" },
  switch: { icon: "mdi:power-socket-eu", kind: "media" },
  plant: { icon: "mdi:sprout-outline", kind: "cover" },
  fan: { icon: "mdi:fan", kind: "cover" },
  lock: { icon: "mdi:lock-outline", kind: "media" },
  camera: { icon: "mdi:cctv", kind: "media" },
  alarm_control_panel: { icon: "mdi:shield-home-outline", kind: "media" },
  person: { icon: "mdi:account-outline", kind: "media" },
  scene: { icon: "mdi:palette-outline", kind: "media" },
  script: { icon: "mdi:script-text-outline", kind: "media" },
  button: { icon: "mdi:gesture-tap-button", kind: "media" },
  input_button: { icon: "mdi:gesture-tap-button", kind: "media" },
  water_heater: { icon: "mdi:water-boiler", kind: "heat" },
  humidifier: { icon: "mdi:air-humidifier", kind: "cover" },
  valve: { icon: "mdi:pipe-valve", kind: "cover" },
  siren: { icon: "mdi:bullhorn-outline", kind: "media" },
  lawn_mower: { icon: "mdi:robot-mower-outline", kind: "cover" },
  remote: { icon: "mdi:remote", kind: "media" },
  event: { icon: "mdi:gesture-tap", kind: "media" },
  select: { icon: "mdi:format-list-bulleted", kind: "media" },
  input_select: { icon: "mdi:format-list-bulleted", kind: "media" },
  number: { icon: "mdi:tune-vertical", kind: "media" },
  input_number: { icon: "mdi:tune-vertical", kind: "media" },
  text: { icon: "mdi:form-textbox", kind: "media" },
  input_text: { icon: "mdi:form-textbox", kind: "media" },
  time: { icon: "mdi:clock-outline", kind: "media" },
  date: { icon: "mdi:calendar-outline", kind: "media" },
  datetime: { icon: "mdi:calendar-clock-outline", kind: "media" },
  input_datetime: { icon: "mdi:calendar-clock-outline", kind: "media" },
  image: { icon: "mdi:image-outline", kind: "media" },
  update: { icon: "mdi:package-up", kind: "media" },
  device_tracker: { icon: "mdi:map-marker-outline", kind: "media" },
  weather: { icon: "mdi:weather-partly-cloudy", kind: "media" },
};

const CLASS_LOOK: Record<string, { icon: string; kind: KindName }> = {
  window: { icon: "mdi:window-closed-variant", kind: "media" },
  door: { icon: "mdi:door", kind: "media" },
  opening: { icon: "mdi:door", kind: "media" },
  garage_door: { icon: "mdi:garage", kind: "media" },
  garage: { icon: "mdi:garage", kind: "cover" },
  gate: { icon: "mdi:gate", kind: "cover" },
  occupancy: { icon: "mdi:motion-sensor", kind: "cover" },
  presence: { icon: "mdi:motion-sensor", kind: "cover" },
  motion: { icon: "mdi:motion-sensor", kind: "cover" },
  blind: { icon: "mdi:blinds", kind: "cover" },
  shutter: { icon: "mdi:window-shutter", kind: "cover" },
  tv: { icon: "mdi:television", kind: "media" },
  temperature: { icon: "mdi:thermometer", kind: "media" },
  humidity: { icon: "mdi:water-outline", kind: "media" },
  battery: { icon: "mdi:battery-alert-variant-outline", kind: "media" },
  carbon_dioxide: { icon: "mdi:molecule-co2", kind: "media" },
  carbon_monoxide: { icon: "mdi:molecule-co", kind: "media" },
  aqi: { icon: "mdi:air-filter", kind: "media" },
  pm1: { icon: "mdi:blur", kind: "media" },
  pm25: { icon: "mdi:blur", kind: "media" },
  pm4: { icon: "mdi:blur", kind: "media" },
  pm10: { icon: "mdi:blur", kind: "media" },
  volatile_organic_compounds: { icon: "mdi:air-filter", kind: "media" },
  volatile_organic_compounds_parts: { icon: "mdi:air-filter", kind: "media" },
  nitrogen_dioxide: { icon: "mdi:molecule", kind: "media" },
  ozone: { icon: "mdi:molecule", kind: "media" },
  moisture: { icon: "mdi:water-percent", kind: "media" },
  ph: { icon: "mdi:ph", kind: "media" },
  conductivity: { icon: "mdi:sprout-outline", kind: "media" },
  power: { icon: "mdi:flash-outline", kind: "media" },
  energy: { icon: "mdi:lightning-bolt-outline", kind: "media" },
  energy_storage: { icon: "mdi:home-battery-outline", kind: "media" },
  current: { icon: "mdi:current-ac", kind: "media" },
  water: { icon: "mdi:water-outline", kind: "media" },
  volume: { icon: "mdi:water-outline", kind: "media" },
  volume_storage: { icon: "mdi:storage-tank-outline", kind: "media" },
  volume_flow_rate: { icon: "mdi:waves-arrow-right", kind: "media" },
  gas: { icon: "mdi:meter-gas-outline", kind: "media" },
  precipitation: { icon: "mdi:weather-rainy", kind: "media" },
  precipitation_intensity: { icon: "mdi:weather-pouring", kind: "media" },
  wind_speed: { icon: "mdi:weather-windy", kind: "media" },
  wind_direction: { icon: "mdi:compass-outline", kind: "media" },
  illuminance: { icon: "mdi:brightness-5", kind: "media" },
  irradiance: { icon: "mdi:weather-sunny", kind: "media" },
  sound_pressure: { icon: "mdi:ear-hearing", kind: "media" },
  atmospheric_pressure: { icon: "mdi:gauge", kind: "media" },
  pressure: { icon: "mdi:gauge", kind: "media" },
  distance: { icon: "mdi:arrow-left-right", kind: "media" },
  enum: { icon: "mdi:information-outline", kind: "media" },
  doorbell: { icon: "mdi:bell-ring-outline", kind: "media" },
  vibration: { icon: "mdi:vibrate", kind: "media" },
  sound: { icon: "mdi:music-note-outline", kind: "media" },
  smoke: { icon: "mdi:smoke-detector-variant", kind: "media" },
  safety: { icon: "mdi:shield-alert-outline", kind: "media" },
  problem: { icon: "mdi:alert-circle-outline", kind: "media" },
  valve: { icon: "mdi:pipe-valve", kind: "cover" },
  restart: { icon: "mdi:restart", kind: "media" },
};

const OPEN_ICONS: Record<string, string> = {
  window: "mdi:window-open-variant",
  door: "mdi:door-open",
  opening: "mdi:door-open",
  garage_door: "mdi:garage-open",
  garage: "mdi:garage-open",
  gate: "mdi:gate-open",
};

/** The icon of something in the building that stands open, by its class. */
export const openIcon = (deviceClass: unknown): string | undefined =>
  typeof deviceClass === "string" ? OPEN_ICONS[deviceClass] : undefined;

/** What is left for kinds that have no icon of their own, nor one from Home Assistant. */
const GENERAL_ICONS: Record<string, string> = { sensor: "mdi:gauge" };
/** From this charge on, a battery needs no warning in its icon. */
const CHARGED = 21;

/** What only the state tells: an air conditioner cools, and a lock or a window is open. */
function lookOfState(
  state: HassEntityState | undefined,
): Partial<{ icon: string; kind: KindName }> {
  const domain = domainOf(state?.entity_id ?? "");
  if (domain === "lock" && state?.state === "unlocked")
    return { icon: "mdi:lock-open-variant-outline" };
  if (domain === "sensor" && state?.attributes.device_class === "battery")
    return Number(state.state) >= CHARGED ? { icon: "mdi:battery-outline" } : {};
  const opened = ["binary_sensor", "cover"].includes(domain) && isActive(state);
  const icon = opened ? openIcon(state?.attributes.device_class) : undefined;
  if (icon) return { icon };
  const modes = state?.attributes.hvac_modes;
  if (domain !== "climate" || !Array.isArray(modes) || !modes.includes("cool")) return {};
  const isCooling = state?.attributes.hvac_action === "cooling" || state?.state === "cool";
  return { icon: "mdi:air-conditioner", ...(isCooling && { kind: "cool" as const }) };
}

/** Domains that only tell something. */
const READ_ONLY = ["sensor", "binary_sensor", "event", "image", "device_tracker"];

/** Whether an entity has nothing to press or to set. */
export const onlyTells = (entityId: string): boolean => READ_ONLY.includes(domainOf(entityId));

export function lookOf(
  state: HassEntityState | undefined,
  /** The icon where neither the class nor the domain has one here. */
  otherIcon?: () => string | undefined,
): { icon: string; kind: KindName } {
  const cls = state?.attributes.device_class;
  const byKind = (typeof cls === "string" ? CLASS_LOOK[cls] : undefined) ??
    DOMAIN_LOOK[domainOf(state?.entity_id ?? "")] ?? {
      icon: otherIcon?.() ?? GENERAL_ICONS[domainOf(state?.entity_id ?? "")] ?? "mdi:eye-outline",
      kind: "media",
    };
  const look = { ...byKind, ...lookOfState(state) };
  const icon = state?.attributes.icon;
  return typeof icon === "string" ? { ...look, icon } : look;
}

const WEATHER_ICONS: Record<string, string> = {
  "clear-night": "mdi:weather-night",
  cloudy: "mdi:weather-cloudy",
  fog: "mdi:weather-fog",
  lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy",
  partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring",
  rainy: "mdi:weather-rainy",
  snowy: "mdi:weather-snowy",
  sunny: "mdi:weather-sunny",
  windy: "mdi:weather-windy",
};

export const weatherIcon = ({ state }: HassEntityState): string =>
  WEATHER_ICONS[state] ?? "mdi:weather-partly-cloudy";

/** The temperature outside and what the sky does, or nothing without a temperature. */
export function weatherText(hass: HomeAssistant, weather: HassEntityState): string | undefined {
  const outside = weather.attributes.temperature;
  if (typeof outside !== "number") return undefined;
  return `${formatDegrees(hass, outside)} ${hass.formatEntityState?.(weather) ?? ""}`.trim();
}

export function brightnessPercent(state: HassEntityState | undefined): number | undefined {
  const value = state?.attributes.brightness;
  return typeof value === "number" ? Math.max(1, Math.round((value / 255) * 100)) : undefined;
}

export function canDim(state: HassEntityState | undefined): boolean {
  const modes = state?.attributes.supported_color_modes;
  return Array.isArray(modes) && modes.some((mode) => mode !== "onoff");
}

/** Stands for a secret text, whatever its length. */
const SECRET = "••••••";

/** Whether the state is a text that nobody may read, such as a password or a code. */
export const isSecret = (state: HassEntityState | undefined): boolean =>
  ["text", "input_text"].includes(domainOf(state?.entity_id ?? "")) &&
  state?.attributes.mode === "password";

/** The state as Home Assistant writes it. Everything that shows one takes it from here. */
export function writtenState(hass: HomeAssistant, state: HassEntityState): string {
  if (isSecret(state) && !["unavailable", "unknown"].includes(state.state)) return SECRET;
  return hass.formatEntityState?.(state) ?? state.state;
}

/** Their state is the time they were last used. */
export const isTimed = (entityId: string): boolean =>
  ["button", "input_button", "scene", "event"].includes(domainOf(entityId));

/** When somebody last pressed a button, and for a remote control or a doorbell also what it was. */
function usedText(hass: HomeAssistant, state: HassEntityState): string {
  const isEvent = domainOf(state.entity_id) === "event";
  const date = new Date(state.state);
  if (Number.isNaN(date.getTime())) return t(hass, isEvent ? "no_event_yet" : "not_used_yet");
  const when = agoText(hass, date, new Date());
  if (!isEvent) return when;
  const { event_type: type } = state.attributes;
  if (typeof type !== "string" || type === "") return when;
  const what = hass.formatEntityAttributeValue?.(state, "event_type") ?? type.replaceAll("_", " ");
  return `${asTitle(what)} · ${when}`;
}

/** The state in words; for a lamp with a switch, take that of `shownState`. */
export function stateText(
  hass: HomeAssistant,
  state: (HassEntityState & Pick<ShownState, "lamp">) | undefined,
): string {
  if (!state || isUnavailable(state)) return t(hass, "unavailable");
  if (["occupancy", "presence", "motion"].includes(String(state.attributes.device_class))) {
    const keys: Record<string, LocaleKey> = { on: "presence_on", off: "presence_off" };
    const key = keys[state.state];
    if (key) return t(hass, key);
  }
  if (isTimed(state.entity_id)) return usedText(hass, state);
  const text = writtenState(hass, state);
  if (state.state === "on" && domainOf(state.entity_id) === "light") {
    if (state.lamp?.is === "away") return t(hass, "lamp_not_reachable");
    // The lamp is still starting and has not said how bright it is.
    if (state.lamp?.is === "awaited") return text;
    const brightness = brightnessPercent(state);
    return brightness === undefined ? text : `${brightness} %`;
  }
  if (["climate", "water_heater"].includes(domainOf(state.entity_id))) {
    const measured = measuredTemperature(state);
    return measured === undefined ? text : `${text} · ${formatDegrees(hass, measured)}`;
  }
  if (domainOf(state.entity_id) === "media_player") {
    const title = state.attributes.media_title;
    return typeof title === "string" && title !== "" ? title : text;
  }
  return text;
}

export function formatDegrees(hass: HomeAssistant, value: number): string {
  return `${new Intl.NumberFormat(languageOf(hass), { maximumFractionDigits: 1 }).format(value)}°`;
}

export const formatPercent = (hass: HomeAssistant, value: number): string =>
  `${new Intl.NumberFormat(languageOf(hass), { maximumFractionDigits: 0 }).format(value)} %`;

/** The time of day at home, wherever the browser is, written as the user wants it. */
export function formatTime(hass: HomeAssistant, date: Date): string {
  const hourCycle = { "12": "h12", "24": "h23" } as const;
  return new Intl.DateTimeFormat(languageOf(hass), {
    timeStyle: "short",
    hourCycle: hourCycle[hass.locale?.time_format as keyof typeof hourCycle],
    timeZone: hass.config?.time_zone,
  }).format(date);
}

/** The temperature a sensor reports or a thermostat measures. */
export function temperatureOf(hass: HomeAssistant, id: string | undefined): number | undefined {
  const state = id ? hass.states[id] : undefined;
  return state && measuredTemperature(state);
}

function measuredTemperature(state: HassEntityState): number | undefined {
  const raw = ["climate", "water_heater"].includes(domainOf(state.entity_id))
    ? state.attributes.current_temperature
    : state.state;
  if (raw === null || raw === undefined || raw === "") return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}
