import { languageOf, t, type LocaleKey } from "./i18n";
import type { HassEntityState, HomeAssistant } from "./types";

export type ColorName = "yellow" | "green" | "blue" | "red";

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

export function isUnavailable(state: HassEntityState | undefined): boolean {
  return !state || state.state === "unavailable";
}

export function isActive(state: HassEntityState | undefined): boolean {
  if (!state) return false;
  if (domainOf(state.entity_id) === "climate") {
    const action = state.attributes.hvac_action;
    return typeof action === "string"
      ? !["off", "idle"].includes(action)
      : !INACTIVE.has(state.state);
  }
  return !INACTIVE.has(state.state);
}

const DOMAIN_LOOK: Record<string, { icon: string; color: ColorName }> = {
  light: { icon: "mdi:lightbulb", color: "yellow" },
  climate: { icon: "mdi:radiator", color: "red" },
  cover: { icon: "mdi:curtains", color: "blue" },
  media_player: { icon: "mdi:speaker", color: "blue" },
  vacuum: { icon: "mdi:robot-vacuum", color: "green" },
  switch: { icon: "mdi:power-socket-eu", color: "blue" },
  plant: { icon: "mdi:sprout", color: "green" },
  fan: { icon: "mdi:fan", color: "green" },
  lock: { icon: "mdi:lock", color: "red" },
  camera: { icon: "mdi:cctv", color: "blue" },
};

const CLASS_LOOK: Record<string, { icon: string; color: ColorName }> = {
  window: { icon: "mdi:window-closed-variant", color: "yellow" },
  door: { icon: "mdi:door", color: "yellow" },
  occupancy: { icon: "mdi:motion-sensor", color: "green" },
  presence: { icon: "mdi:motion-sensor", color: "green" },
  motion: { icon: "mdi:motion-sensor", color: "green" },
  blind: { icon: "mdi:blinds", color: "blue" },
  shutter: { icon: "mdi:window-shutter", color: "blue" },
  tv: { icon: "mdi:television", color: "blue" },
  temperature: { icon: "mdi:thermometer", color: "red" },
  humidity: { icon: "mdi:water-percent", color: "blue" },
  battery: { icon: "mdi:battery-alert-variant-outline", color: "red" },
};

/** What only the state tells: an air conditioner cools, and a lock is open. */
function lookOfState(
  state: HassEntityState | undefined,
): Partial<{ icon: string; color: ColorName }> {
  const domain = domainOf(state?.entity_id ?? "");
  if (domain === "lock" && state?.state === "unlocked") return { icon: "mdi:lock-open-variant" };
  const modes = state?.attributes.hvac_modes;
  if (domain !== "climate" || !Array.isArray(modes) || !modes.includes("cool")) return {};
  const isCooling = state?.attributes.hvac_action === "cooling" || state?.state === "cool";
  return { icon: "mdi:air-conditioner", ...(isCooling && { color: "blue" as const }) };
}

export function lookOf(state: HassEntityState | undefined): { icon: string; color: ColorName } {
  const cls = state?.attributes.device_class;
  const byKind = (typeof cls === "string" ? CLASS_LOOK[cls] : undefined) ??
    DOMAIN_LOOK[domainOf(state?.entity_id ?? "")] ?? { icon: "mdi:eye-outline", color: "blue" };
  const look = { ...byKind, ...lookOfState(state) };
  const icon = state?.attributes.icon;
  return typeof icon === "string" ? { ...look, icon } : look;
}

/** The colour of the thing itself: a coloured lamp shows its own light. */
export function colorOf(state: HassEntityState | undefined): string {
  const rgb = state?.attributes.rgb_color;
  const isColored = ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(
    String(state?.attributes.color_mode),
  );
  if (isColored && Array.isArray(rgb) && rgb.length === 3 && rgb.every(Number.isFinite))
    return rgb.join(", ");
  return `var(--fh-${lookOf(state).color})`;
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
