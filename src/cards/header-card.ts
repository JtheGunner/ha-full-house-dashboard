import { css, html, nothing, type TemplateResult } from "lit";
import { lowBatteries, type Home, type Room } from "../core/home-model";
import { asTitle, languageOf, t, type LocaleKey } from "../core/i18n";
import { formatDegrees, isActive, temperatureOf } from "../core/state";
import { adaptFrame } from "../core/page";
import { timeByClock, type TimeOfDay } from "../core/time-of-day";
import type { HomeAssistant } from "../core/types";
import type { PopupTarget } from "../popup/controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface HeaderCardConfig extends FullHouseCardConfig {
  /** With a room: its name and climate. Without: the greeting and the state of the home. */
  room?: string;
}

const GREETINGS: Record<TimeOfDay, LocaleKey> = {
  night: "good_night",
  morning: "good_morning",
  day: "good_afternoon",
  evening: "good_evening",
};

export const greetingKey = (hour: number): LocaleKey => GREETINGS[timeByClock(hour)];

interface Chip {
  icon: string;
  isWarning?: boolean;
  text: string;
  target?: PopupTarget;
  /** Keeps the chip as wide as this text would be. */
  widest?: string;
  /** Shows a zero and opens nothing. */
  isIdle?: boolean;
}

const activeOf = (hass: HomeAssistant, pick: (room: Room) => string[], home: Home): string[] =>
  home.rooms.flatMap(pick).filter((id) => isActive(hass.states[id]));

/** The title of a view with chips that appear only when they have something to say, except for the lights. */
export class HeaderCard extends FullHouseCard<HeaderCardConfig> {
  static override styles = [
    cardStyles,
    css`
      :host {
        padding: 4px;
      }
      h1 {
        margin: 0;
        font-size: 30px;
        line-height: 1.15;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      .date {
        margin-top: 6px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-height: 40px;
        padding: 0 14px;
        border-radius: 99px;
        font-size: 14px;
        font-weight: 500;
        --mdc-icon-size: 18px;
      }
      /* A finger needs more room than the chip shows. */
      button.chip::before {
        content: "";
        position: absolute;
        inset: -2px 0;
      }
      .chip ha-icon {
        color: var(--fh-accent-text);
      }
      .chip:disabled,
      .chip:disabled ha-icon {
        color: var(--fh-text-soft);
        cursor: default;
      }
      .steady {
        display: inline-grid;
      }
      .steady::after {
        content: attr(data-widest);
        height: 0;
        overflow: hidden;
        visibility: hidden;
      }
      .chip.warning ha-icon {
        color: color-mix(in srgb, rgb(var(--fh-red)), #fff var(--fh-tint-white));
      }
      .summary {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        margin-top: 18px;
        padding: 14px 0;
      }
      .figure {
        padding: 4px 8px 4px 18px;
      }
      .figure + .figure {
        border-inline-start: 1px solid var(--fh-line);
      }
      .figure b {
        display: block;
        font-size: 28px;
        line-height: 1.15;
        font-weight: 600;
        letter-spacing: -0.03em;
      }
      button.figure:disabled {
        cursor: default;
      }
    `,
  ];

  private restoreFrame: () => void = () => undefined;
  private timer: ReturnType<typeof setInterval> | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    this.restoreFrame = adaptFrame(this);
    this.timer = setInterval(() => this.requestUpdate(), 60_000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
    this.restoreFrame();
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
      ${room ? nothing : html`<div class="label date">${date}</div>`}
      ${room || this.look !== "air" ? nothing : this.summary(hass)}
      <div class="chips">${chips.map((chip) => this.chip(chip))}</div>`;
  }

  private chip(chip: Chip): TemplateResult {
    const text = chip.widest
      ? html`<span class="steady" data-widest=${chip.widest}>${chip.text}</span>`
      : chip.text;
    const content = html`<ha-icon .icon=${chip.icon}></ha-icon>${text}`;
    const { target } = chip;
    const className = `chip surface ${chip.isWarning ? "warning" : ""}`;
    return target
      ? html`<button class=${className} ?disabled=${chip.isIdle} @click=${() => this.popup(target)}>
          ${content}
        </button>`
      : html`<span class=${className}>${content}</span>`;
  }

  private lit(hass: HomeAssistant): string[] {
    return activeOf(hass, (room) => room.lights, this.home(hass));
  }

  private opened(hass: HomeAssistant): string[] {
    return activeOf(hass, (room) => room.openings, this.home(hass));
  }

  /** The home in three figures; the style `air` shows them instead of the chips for them. */
  private summary(hass: HomeAssistant): TemplateResult {
    const temperatures = this.home(hass)
      .rooms.map((room) => temperatureOf(hass, room.temperature))
      .filter((value) => value !== undefined);
    const mean = temperatures.reduce((sum, value) => sum + value, 0) / temperatures.length;
    const figure = (
      key: LocaleKey,
      icon: string,
      entities: string[],
      isLights = false,
    ): TemplateResult =>
      html`<button
        class="figure"
        ?disabled=${entities.length === 0}
        @click=${() => this.popup({ title: asTitle(t(hass, key)), icon, entities, allOff: isLights })}
      >
        <b>${entities.length}</b><span class="label">${asTitle(t(hass, key))}</span>
      </button>`;
    const lights = this.lit(hass);
    return html`<div class="summary surface">
      <div class="figure">
        <b>${temperatures.length === 0 ? "–" : formatDegrees(hass, mean)}</b>
        <span class="label">${t(hass, "indoors")}</span>
      </div>
      ${figure(lights.length === 1 ? "light_on" : "lights_on", "mdi:lightbulb-group-outline", lights, true)}
      ${figure("open_now", "mdi:window-open-variant", this.opened(hass))}
    </div>`;
  }

  private homeChips(hass: HomeAssistant): Chip[] {
    const home = this.home(hass);
    const lights = this.lit(hass);
    const openings = this.opened(hass);
    const problems = home.problems.filter((id) => isActive(hass.states[id]));
    const batteries = lowBatteries(hass, home);
    const chips: Chip[] = [];
    const list = (key: LocaleKey, icon: string, entities: string[], isWarning = false): void => {
      if (entities.length === 0) return;
      const text = t(hass, key);
      chips.push({
        icon,
        isWarning,
        text: `${entities.length} ${text}`,
        target: { title: asTitle(text), icon, entities },
      });
    };
    const weather = home.weather ? hass.states[home.weather] : undefined;
    const outside = weather?.attributes.temperature;
    if (weather && typeof outside === "number")
      chips.push({
        icon: WEATHER_ICONS[weather.state] ?? "mdi:weather-partly-cloudy",
        text: `${formatDegrees(hass, outside)} ${hass.formatEntityState?.(weather) ?? ""}`.trim(),
        target: { entityId: weather.entity_id },
      });
    list("problem", "mdi:alert-outline", problems, true);
    if (this.look !== "air") {
      chips.push(...this.lightsChip(hass, lights));
      list("open_now", "mdi:window-open-variant", openings);
    }
    list("battery_low", "mdi:battery-alert-variant-outline", batteries, true);
    if (problems.length + openings.length + batteries.length === 0)
      chips.push({ icon: "mdi:check-circle-outline", text: t(hass, "all_good") });
    return chips;
  }

  /** Stays without a light on and keeps its width, so that switching one never moves the rooms. */
  private lightsChip(hass: HomeAssistant, entities: string[]): Chip[] {
    const total = this.home(hass).rooms.flatMap((room) => room.lights).length;
    if (total === 0) return [];
    const icon = "mdi:lightbulb-group-outline";
    const text = t(hass, entities.length === 1 ? "light_on" : "lights_on");
    return [
      {
        icon,
        text: `${entities.length} ${text}`,
        widest: `${"8".repeat(String(total).length)} ${t(hass, "lights_on")}`,
        isIdle: entities.length === 0,
        target: { title: asTitle(text), icon, entities, allOff: true },
      },
    ];
  }

  private roomChips(hass: HomeAssistant): Chip[] {
    const room = this.home(hass).rooms.find((item) => item.id === this.config?.room);
    if (!room) return [];
    const chips: Chip[] = [];
    const temperature = temperatureOf(hass, room.temperature);
    if (temperature !== undefined && room.temperature)
      chips.push({
        icon: "mdi:thermometer",
        text: formatDegrees(hass, temperature),
        target: { entityId: room.temperature },
      });
    const humidity = temperatureOf(hass, room.humidity);
    if (humidity !== undefined && room.humidity)
      chips.push({
        icon: "mdi:water-outline",
        text: `${Math.round(humidity)} %`,
        target: { entityId: room.humidity },
      });
    const occupied = room.presence.find((id) => isActive(hass.states[id]));
    if (occupied)
      chips.push({
        icon: "mdi:motion-sensor",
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
