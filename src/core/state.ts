import { languageOf, t, type LocaleKey } from "./i18n";
import type { HassEntityState, HomeAssistant } from "./types";

/** What a device does for the home; each kind has a colour, see `KINDS` in tokens.ts. */
export type KindName = "light" | "heat" | "cool" | "media" | "cover";

export const domainOf = (entityId: string): string => entityId.split(".")[0] ?? "";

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
  scene: { icon: "mdi:palette-outline", kind: "media" },
  script: { icon: "mdi:script-text-outline", kind: "media" },
  button: { icon: "mdi:gesture-tap-button", kind: "media" },
  input_button: { icon: "mdi:gesture-tap-button", kind: "media" },
};

const CLASS_LOOK: Record<string, { icon: string; kind: KindName }> = {
  window: { icon: "mdi:window-closed-variant", kind: "media" },
  door: { icon: "mdi:door", kind: "media" },
  occupancy: { icon: "mdi:motion-sensor", kind: "cover" },
  presence: { icon: "mdi:motion-sensor", kind: "cover" },
  motion: { icon: "mdi:motion-sensor", kind: "cover" },
  blind: { icon: "mdi:blinds", kind: "cover" },
  shutter: { icon: "mdi:window-shutter", kind: "cover" },
  tv: { icon: "mdi:television", kind: "media" },
  temperature: { icon: "mdi:thermometer", kind: "media" },
  humidity: { icon: "mdi:water-outline", kind: "media" },
  battery: { icon: "mdi:battery-alert-variant-outline", kind: "media" },
};

/** What only the state tells: an air conditioner cools, and a lock is open. */
function lookOfState(
  state: HassEntityState | undefined,
): Partial<{ icon: string; kind: KindName }> {
  const domain = domainOf(state?.entity_id ?? "");
  if (domain === "lock" && state?.state === "unlocked")
    return { icon: "mdi:lock-open-variant-outline" };
  const modes = state?.attributes.hvac_modes;
  if (domain !== "climate" || !Array.isArray(modes) || !modes.includes("cool")) return {};
  const isCooling = state?.attributes.hvac_action === "cooling" || state?.state === "cool";
  return { icon: "mdi:air-conditioner", ...(isCooling && { kind: "cool" as const }) };
}

export function lookOf(state: HassEntityState | undefined): { icon: string; kind: KindName } {
  const cls = state?.attributes.device_class;
  const byKind = (typeof cls === "string" ? CLASS_LOOK[cls] : undefined) ??
    DOMAIN_LOOK[domainOf(state?.entity_id ?? "")] ?? { icon: "mdi:eye-outline", kind: "media" };
  const look = { ...byKind, ...lookOfState(state) };
  const icon = state?.attributes.icon;
  return typeof icon === "string" ? { ...look, icon } : look;
}

export function brightnessPercent(state: HassEntityState | undefined): number | undefined {
  const value = state?.attributes.brightness;
  return typeof value === "number" ? Math.max(1, Math.round((value / 255) * 100)) : undefined;
}

export function canDim(state: HassEntityState | undefined): boolean {
  const modes = state?.attributes.supported_color_modes;
  return Array.isArray(modes) && modes.some((mode) => mode !== "onoff");
}

export function stateText(hass: HomeAssistant, state: HassEntityState | undefined): string {
  if (!state || isUnavailable(state)) return t(hass, "unavailable");
  if (["occupancy", "presence", "motion"].includes(String(state.attributes.device_class))) {
    const keys: Record<string, LocaleKey> = { on: "presence_on", off: "presence_off" };
    const key = keys[state.state];
    if (key) return t(hass, key);
  }
  const text = hass.formatEntityState?.(state) ?? state.state;
  if (state.state === "on" && domainOf(state.entity_id) === "light") {
    const brightness = brightnessPercent(state);
    return brightness === undefined ? text : `${brightness} %`;
  }
  if (domainOf(state.entity_id) === "climate") {
    const target = state.attributes.temperature;
    return typeof target === "number" ? `${text} · ${formatDegrees(hass, target)}` : text;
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

/** The temperature a sensor reports or a thermostat measures. */
export function temperatureOf(hass: HomeAssistant, id: string | undefined): number | undefined {
  const state = id ? hass.states[id] : undefined;
  if (!state) return undefined;
  const raw =
    domainOf(state.entity_id) === "climate" ? state.attributes.current_temperature : state.state;
  if (raw === null || raw === undefined || raw === "") return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}
