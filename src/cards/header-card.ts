import { css, html, nothing, type TemplateResult } from "lit";
import { lowBatteries } from "../core/home-model";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { formatDegrees, isActive, temperatureOf } from "../core/state";
import type { HomeAssistant } from "../core/types";
import type { PopupTarget } from "../popup/controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface HeaderCardConfig extends FullHouseCardConfig {
  /** With a room: its name and climate. Without: the greeting and the state of the home. */
  room?: string;
}

export function greetingKey(hour: number): LocaleKey {
  if (hour < 5) return "good_night";
  if (hour < 11) return "good_morning";
  return hour < 18 ? "good_afternoon" : "good_evening";
}

interface Chip {
  icon: string;
  color: string;
  text: string;
  target?: PopupTarget;
}

/** The title of a view with chips that appear only when they have something to say. */
export class HeaderCard extends FullHouseCard<HeaderCardConfig> {
  static override styles = [
    cardStyles,
    css`
      :host {
        padding: 4px;
      }
      h1 {
        margin: 0;
        font-size: 24px;
        line-height: 1.25;
        font-weight: 700;
      }
      .label {
        font-size: 14px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: 38px;
        padding: 0 14px;
        border-radius: var(--fh-radius-chip);
        font-size: 13px;
        font-weight: 600;
        --mdc-icon-size: 18px;
      }
      .chip ha-icon {
        color: rgb(var(--color));
      }
      @media (hover: hover) {
        button.chip:hover {
          background: color-mix(in srgb, rgb(var(--fh-ink)) 8%, var(--fh-surface));
        }
      }
    `,
  ];

  private timer: ReturnType<typeof setInterval> | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    this.timer = setInterval(() => this.requestUpdate(), 60_000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
  }

  protected override watched(hass: HomeAssistant): string[] {
    const home = this.home(hass);
    const ids = home.rooms.flatMap((room) => [
      ...room.lights,
      ...room.openings,
      ...room.presence,
      ...[room.temperature, room.humidity].filter((id) => id !== undefined),
    ]);
    return [...ids, ...home.batteries, ...home.problems, home.weather ?? ""];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    const room = this.config?.room
      ? this.home(hass).rooms.find((item) => item.id === this.config?.room)
      : undefined;
    const now = new Date();
    const greeting = t(hass, greetingKey(now.getHours()));
    const user = hass.user?.name?.split(" ")[0];
    const title = room?.name ?? (user ? `${greeting}, ${user}` : greeting);
    const date = new Intl.DateTimeFormat(languageOf(hass), {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now);
    const chips = room ? this.roomChips(hass) : this.homeChips(hass);
    return html`<h1>${title}</h1>
      ${room ? nothing : html`<div class="label">${date}</div>`}
      <div class="chips">${chips.map((chip) => this.chip(chip))}</div>`;
  }

  private chip(chip: Chip): TemplateResult {
    const content = html`<ha-icon .icon=${chip.icon}></ha-icon>${chip.text}`;
    const { target } = chip;
    return target
      ? html`<button
          class="chip surface"
          style="--color:${chip.color}"
          @click=${() => this.popup(target)}
        >
          ${content}
        </button>`
      : html`<span class="chip surface" style="--color:${chip.color}">${content}</span>`;
  }

  private homeChips(hass: HomeAssistant): Chip[] {
    const home = this.home(hass);
    const active = (ids: string[]) => ids.filter((id) => isActive(hass.states[id]));
    const lights = active(home.rooms.flatMap((room) => room.lights));
    const openings = active(home.rooms.flatMap((room) => room.openings));
    const problems = active(home.problems);
    const batteries = lowBatteries(hass, home);
    const chips: Chip[] = [];
    const list = (key: LocaleKey, icon: string, color: string, entities: string[]): void => {
      if (entities.length === 0) return;
      const label = key === "lights_on" && entities.length === 1 ? "light_on" : key;
      const title = t(hass, label);
      chips.push({
        icon,
        color: `var(--fh-${color})`,
        text: `${entities.length} ${title}`,
        target: { title, icon, entities, allOff: key === "lights_on" },
      });
    };
    const weather = home.weather ? hass.states[home.weather] : undefined;
    const outside = weather?.attributes.temperature;
    if (weather && typeof outside === "number")
      chips.push({
        icon: WEATHER_ICONS[weather.state] ?? "mdi:weather-partly-cloudy",
        color: "var(--fh-blue)",
        text: `${formatDegrees(hass, outside)} ${hass.formatEntityState?.(weather) ?? ""}`.trim(),
        target: { entityId: weather.entity_id },
      });
    list("problem", "mdi:alert", "red", problems);
    list("lights_on", "mdi:lightbulb-group", "yellow", lights);
    list("open_now", "mdi:window-open-variant", "yellow", openings);
    list("battery_low", "mdi:battery-alert-variant-outline", "red", batteries);
    if (problems.length + openings.length + batteries.length === 0)
      chips.push({ icon: "mdi:check-circle", color: "var(--fh-green)", text: t(hass, "all_good") });
    return chips;
  }

  private roomChips(hass: HomeAssistant): Chip[] {
    const room = this.home(hass).rooms.find((item) => item.id === this.config?.room);
    if (!room) return [];
    const chips: Chip[] = [];
    const temperature = temperatureOf(hass, room.temperature);
    if (temperature !== undefined && room.temperature)
      chips.push({
        icon: "mdi:thermometer",
        color: "var(--fh-red)",
        text: formatDegrees(hass, temperature),
        target: { entityId: room.temperature },
      });
    const humidity = temperatureOf(hass, room.humidity);
    if (humidity !== undefined && room.humidity)
      chips.push({
        icon: "mdi:water-percent",
        color: "var(--fh-blue)",
        text: `${Math.round(humidity)} %`,
        target: { entityId: room.humidity },
      });
    const occupied = room.presence.find((id) => isActive(hass.states[id]));
    if (occupied)
      chips.push({
        icon: "mdi:motion-sensor",
        color: "var(--fh-green)",
        text: t(hass, "presence_on"),
        target: { entityId: occupied },
      });
    return chips;
  }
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
