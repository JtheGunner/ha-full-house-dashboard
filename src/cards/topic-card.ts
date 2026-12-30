import { css, html, nothing, type TemplateResult } from "lit";
import { warningStyle } from "../core/accent";
import { tileFor } from "../core/discovery/discovery";
import type { Tile } from "../core/discovery/layout";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { TOPIC_PATHS } from "../core/navigate";
import { modeOf, styleOf } from "../core/tokens";
import { unsureOpenings } from "../core/topics/security";
import { summaryOf, TOPIC_LOOKS } from "../core/topics/summary";
import { watchedIn } from "../core/topics/watched";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

export interface TopicCardConfig extends FullHouseCardConfig {
  topic: Tile["topic"];
}

/** A topic in one figure and one line; a tap for its page. */
export class TopicCard extends FullHouseCard<TopicCardConfig> {
  static override styles = [
    cardStyles,
    css`
      .surface {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 14px;
        padding: 16px;
      }
      .surface.quiet {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
      }
      /* One line each, so that the tile keeps its height whatever it says. */
      .name,
      .figure {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .figure {
        margin: 2px 0;
        font-size: 24px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.02em;
      }
      .label {
        min-height: 1.35em;
      }
      .warning .icon,
      .warning .figure {
        color: var(--fh-warning-text);
      }
    `,
  ];

  constructor() {
    super();
    // A finished machine only reminds for a while.
    new EveryMinute(this);
  }

  override setConfig(config: TopicCardConfig): void {
    if (!Object.hasOwn(TOPIC_LOOKS, config.topic ?? ""))
      throw new Error("Full House: a topic is required");
    super.setConfig(config);
  }

  private tile(hass: HomeAssistant): Tile | undefined {
    const topic = this.config?.topic;
    return topic && tileFor(this.discovery(hass), topic);
  }

  private unsure(hass: HomeAssistant, { topic }: Tile): string[] {
    return topic === "household" ? [] : unsureOpenings(this.home(hass), this.discovery(hass));
  }

  protected override watched(hass: HomeAssistant): string[] {
    const tile = this.tile(hass);
    return tile
      ? [
          ...watchedIn(hass, tile.household),
          ...watchedIn(hass, tile.security),
          ...this.unsure(hass, tile),
        ]
      : [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const tile = hass && this.tile(hass);
    if (!tile) return nothing;
    const { name, icon } = TOPIC_LOOKS[tile.topic];
    const { figure, line, isWarning, isQuiet } = summaryOf(
      hass,
      this.dashboard,
      tile,
      new Date(),
      this.unsure(hass, tile),
    );
    return html`<div
      class="surface ${isQuiet ? "quiet" : ""} ${isWarning ? "warning" : ""}"
      style=${warningStyle(styleOf(this.dashboard), modeOf(hass))}
    >
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      ${this.pageButton(
        TOPIC_PATHS[tile.topic],
        html`<span class="name">${t(hass, name)}</span>
          <span class="figure">${figure}</span>
          <span class="label">${line}</span>`,
      )}
    </div>`;
  }
}
