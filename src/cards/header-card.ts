import { css, html, nothing, type TemplateResult } from "lit";
import { lowBatteries, type Home, type Room } from "../core/home-model";
import { asTitle, languageOf, t, type LocaleKey } from "../core/i18n";
import { formatDegrees, isActive, type KindName, temperatureOf } from "../core/state";
import { accentStyle } from "../core/accent";
import { checkOptions } from "../core/card-options";
import { canSwitchMode, switchMode } from "../core/dark-mode";
import { KINDS, modeOf, styleOf } from "../core/tokens";
import { adaptFrame } from "../core/page";
import { timeByClock, type TimeOfDay } from "../core/time-of-day";
import type { HomeAssistant } from "../core/types";
import type { PopupTarget } from "../popup/controller";
import { openSettings } from "../strategy/settings-dialog";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { notice, noticeStyles } from "./notice";

export const CHIPS = [
  "weather",
  "problems",
  "lights",
  "openings",
  "batteries",
  "temperature",
  "humidity",
  "presence",
  "all_good",
  "dark_mode",
] as const;

export interface HeaderCardConfig extends FullHouseCardConfig {
  /** With a room: its name and climate. Without: the greeting and the state of the home. */
  room?: string;
  /** Replaces the greeting or the name of the room. */
  title?: string;
  hide_date?: boolean;
  hide_chips?: ChipName[];
}

type ChipName = (typeof CHIPS)[number];

const GREETINGS: Record<TimeOfDay, LocaleKey> = {
  night: "good_night",
  morning: "good_morning",
  day: "good_afternoon",
  evening: "good_evening",
};

export const greetingKey = (hour: number): LocaleKey => GREETINGS[timeByClock(hour)];

interface Chip {
  name: ChipName;
  icon: string;
  /** What the chip is about; it gives the icon its colour. */
  kind?: KindName;
  isWarning?: boolean;
  /** Empty for a chip that shows only its icon; its action has the label then. */
  text: string;
  target?: PopupTarget;
  /** What a tap does instead of opening a popup. */
  action?: { label: string; run: () => void };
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
    noticeStyles,
    css`
      :host {
        position: relative;
        padding: 4px;
      }
      .top {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      /* In the middle of the first line, without making it higher. */
      .settings {
        flex: none;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        margin: -5px 0;
        border-radius: 50%;
        color: var(--fh-text-soft);
        --mdc-icon-size: 24px;
      }
      @media (hover: hover) {
        .settings:hover {
          color: var(--fh-text);
        }
      }
      h1 {
        flex: 1;
        min-width: 0;
        margin: 0;
        font-size: 30px;
        line-height: 1.15;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      /* The sun stands beside the first line of the title, which leaves room for it. */
      :host([look="sky"])::before {
        content: "";
        position: absolute;
        top: -24px;
        right: -8px;
        width: 92px;
        height: 92px;
        background: var(--fh-sun);
        pointer-events: none;
      }
      :host([look="sky"]) .top {
        padding-right: 64px;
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
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
    `,
  ];

  private restoreFrame: (() => void) | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;

  static getStubConfig(): object {
    return {};
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("header");
  }

  override setConfig(config: HeaderCardConfig): void {
    checkOptions(config, {
      room: "text",
      title: "text",
      hide_date: "flag",
      hide_chips: { listOf: CHIPS },
    });
    super.setConfig(config);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.adaptWhereOurs();
    this.timer = setInterval(() => this.requestUpdate(), 60_000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
    this.restoreFrame?.();
    this.restoreFrame = undefined;
  }

  protected override updated(): void {
    this.adaptWhereOurs();
  }

  /** A dashboard of another kind keeps its own bar; without an answer this may be one. */
  private adaptWhereOurs(): void {
    if (!this.isConnected || this.restoreFrame) return;
    if (!this.ownDashboard) {
      const { answer } = this;
      if (typeof answer !== "object" || !answer.config) return;
    }
    this.restoreFrame = adaptFrame(this);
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
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const area = config.room ? hass.areas[config.room] : undefined;
    if (config.room && !area) return notice(hass, "room_unknown");
    // None for an area without counted devices or one hidden in the settings.
    const room = this.home(hass).rooms.find((item) => item.id === config.room);
    const now = new Date();
    const greeting = t(hass, greetingKey(now.getHours()));
    const user = hass.user?.name?.split(" ")[0];
    const title =
      config.title || room?.name || area?.name || (user ? `${greeting}, ${user}` : greeting);
    const date = new Intl.DateTimeFormat(languageOf(hass), {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now);
    let chips: Chip[] | undefined;
    if (!area) chips = this.homeChips(hass);
    else if (room) chips = this.roomChips(hass, room);
    return html`<div class="top">
        <h1>${title}</h1>
        ${this.settings(hass)}
      </div>
      ${area || config.hide_date ? nothing : html`<div class="label date">${date}</div>`}
      ${chips ? this.chipRow(hass, chips) : nothing}`;
  }

  /**
   * The way to the settings once Home Assistant has taken control; before, its own menu leads there.
   * While cards are edited, Home Assistant would overwrite what is saved here.
   */
  private settings(hass: HomeAssistant): TemplateResult | typeof nothing {
    if (this.isAutomatic || this.preview || !hass.user?.is_admin) return nothing;
    const { answer } = this;
    if (typeof answer !== "object" || !answer.config || answer.source === "strategy")
      return nothing;
    const { config } = answer;
    return html`<button
      class="settings"
      aria-label=${t(hass, "dashboard_settings")}
      title=${t(hass, "dashboard_settings")}
      @click=${() => openSettings(hass, this.urlPath ?? null, config)}
    >
      <ha-icon icon="mdi:cog-outline"></ha-icon>
    </button>`;
  }

  private chipRow(hass: HomeAssistant, chips: Chip[]): TemplateResult | typeof nothing {
    const hidden = this.config?.hide_chips ?? [];
    const shown = chips.filter((chip) => !hidden.includes(chip.name));
    // A row that was emptied by hand would still keep its distance to the title.
    if (shown.length === 0 && hidden.length > 0) return nothing;
    return html`<div class="chips">${shown.map((chip) => this.chip(hass, chip))}</div>`;
  }

  private chip(hass: HomeAssistant, chip: Chip): TemplateResult {
    const text = chip.widest
      ? html`<span class="steady" data-widest=${chip.widest}>${chip.text}</span>`
      : chip.text;
    const content = html`<ha-icon .icon=${chip.icon}></ha-icon>${text}`;
    const { target, action } = chip;
    const run = action?.run ?? (target && (() => this.popup(target)));
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    const isColored = chip.kind && (style === "lamplight" || style === "rooms");
    const accent = isColored ? accentStyle(KINDS[chip.kind!][mode], style, mode) : "";
    const className = `chip surface ${chip.isWarning ? "warning" : ""}`;
    return run
      ? html`<button
          class=${className}
          style=${accent}
          aria-label=${action?.label ?? nothing}
          title=${action?.label ?? nothing}
          ?disabled=${chip.isIdle}
          @click=${run}
        >
          ${content}
        </button>`
      : html`<span class=${className} style=${accent}>${content}</span>`;
  }

  private lit(hass: HomeAssistant): string[] {
    return activeOf(hass, (room) => room.lights, this.home(hass));
  }

  private opened(hass: HomeAssistant): string[] {
    return activeOf(hass, (room) => room.openings, this.home(hass));
  }

  private homeChips(hass: HomeAssistant): Chip[] {
    const home = this.home(hass);
    const lights = this.lit(hass);
    const openings = this.opened(hass);
    const problems = home.problems.filter((id) => isActive(hass.states[id]));
    const batteries = lowBatteries(hass, home);
    const chips: Chip[] = [];
    const list = (
      name: ChipName,
      key: LocaleKey,
      icon: string,
      entities: string[],
      kind?: KindName,
    ): void => {
      if (entities.length === 0) return;
      const text = t(hass, key);
      chips.push({
        name,
        icon,
        kind,
        isWarning: kind === undefined,
        text: `${entities.length} ${text}`,
        target: { title: asTitle(text), icon, entities, kind },
      });
    };
    const weather = home.weather ? hass.states[home.weather] : undefined;
    const outside = weather?.attributes.temperature;
    if (weather && typeof outside === "number")
      chips.push({
        name: "weather",
        icon: WEATHER_ICONS[weather.state] ?? "mdi:weather-partly-cloudy",
        kind: "media",
        text: `${formatDegrees(hass, outside)} ${hass.formatEntityState?.(weather) ?? ""}`.trim(),
        target: { entityId: weather.entity_id },
      });
    list("problems", "problem", "mdi:alert-outline", problems);
    chips.push(...this.lightsChip(hass, lights));
    list("openings", "open_now", "mdi:window-open-variant", openings, "cover");
    list("batteries", "battery_low", "mdi:battery-alert-variant-outline", batteries);
    if (problems.length + openings.length + batteries.length === 0)
      chips.push({
        name: "all_good",
        icon: "mdi:check-circle-outline",
        kind: "cover",
        text: t(hass, "all_good"),
      });
    if (canSwitchMode(hass))
      chips.push({
        name: "dark_mode",
        icon: "mdi:theme-light-dark",
        text: "",
        action: {
          label: t(hass, modeOf(hass) === "dark" ? "switch_to_light" : "switch_to_dark"),
          run: () => switchMode(this, hass),
        },
      });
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
        name: "lights",
        icon,
        text: `${entities.length} ${text}`,
        widest: `${"8".repeat(String(total).length)} ${t(hass, "lights_on")}`,
        isIdle: entities.length === 0,
        kind: "light",
        target: { title: asTitle(text), icon, entities, kind: "light", allOff: true },
      },
    ];
  }

  private roomChips(hass: HomeAssistant, room: Room): Chip[] {
    const chips: Chip[] = [];
    const temperature = temperatureOf(hass, room.temperature);
    if (temperature !== undefined && room.temperature)
      chips.push({
        name: "temperature",
        icon: "mdi:thermometer",
        kind: "media",
        text: formatDegrees(hass, temperature),
        target: { entityId: room.temperature },
      });
    const humidity = temperatureOf(hass, room.humidity);
    if (humidity !== undefined && room.humidity)
      chips.push({
        name: "humidity",
        icon: "mdi:water-outline",
        kind: "media",
        text: `${Math.round(humidity)} %`,
        target: { entityId: room.humidity },
      });
    const occupied = room.presence.find((id) => isActive(hass.states[id]));
    if (occupied)
      chips.push({
        name: "presence",
        icon: "mdi:motion-sensor",
        kind: "cover",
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
