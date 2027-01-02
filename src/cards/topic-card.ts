import { css, html, nothing, type TemplateResult } from "lit";
import { warningStyle } from "../core/accent";
import { requireOption } from "../core/card-options";
import { tileFor } from "../core/discovery/discovery";
import type { Tile } from "../core/discovery/layout";
import { EveryMinute } from "../core/every-minute";
import { TOPIC_PATHS } from "../core/navigate";
import { nameOfPage } from "../core/page-names";
import { modeOf, styleOf } from "../core/tokens";
import { unsureOpenings } from "../core/topics/security";
import { hasHints, watchedForHints } from "../core/topics/hints";
import { dangerTellers } from "../core/topics/security";
import { speaksOfBuilding, summaryOf, TOPIC_LOOKS, type ShownHints } from "../core/topics/summary";
import { watchedIn } from "../core/topics/watched";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { ReportWatch } from "./report-watch";

export interface TopicCardConfig extends FullHouseCardConfig {
  topic: Tile["topic"];
}

/** The look of the tile of a topic, whatever it is about. */
export const topicTileStyles = css`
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
`;

/** A topic in one figure and one line; a tap for its page. */
export class TopicCard extends FullHouseCard<TopicCardConfig> {
  static override styles = [cardStyles, topicTileStyles];

  constructor() {
    super();
    // A finished machine only reminds for a while.
    new EveryMinute(this);
    new ReportWatch(this, (hass) => dangerTellers(this.home(hass), this.discovery(hass)));
  }

  override setConfig(config: TopicCardConfig): void {
    requireOption(config, "topic", Object.keys(TOPIC_LOOKS));
    super.setConfig(config);
  }

  private tile(hass: HomeAssistant): Tile | undefined {
    const topic = this.config?.topic;
    return topic && tileFor(this.discovery(hass), topic);
  }

  private unsure(hass: HomeAssistant, tile: Tile): string[] {
    return speaksOfBuilding(tile) ? unsureOpenings(this.discovery(hass)) : [];
  }

  private shownHints(hass: HomeAssistant, now: Date): ShownHints | undefined {
    if (!this.areHintsShown) return undefined;
    const [home, discovery] = [this.home(hass), this.discovery(hass)];
    return { hasHints: hasHints({ hass, config: this.dashboard, home, discovery, now }) };
  }

  protected override watched(hass: HomeAssistant): string[] {
    const tile = this.tile(hass);
    return tile
      ? [
          ...watchedIn(hass, tile.household),
          ...watchedIn(hass, tile.security),
          ...this.unsure(hass, tile),
          ...(this.areHintsShown
            ? watchedForHints(hass, this.home(hass), this.discovery(hass))
            : []),
        ]
      : [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const tile = hass && this.tile(hass);
    if (!tile) return nothing;
    const { icon } = TOPIC_LOOKS[tile.topic];
    const now = new Date();
    const { figure, line, isWarning, isQuiet } = summaryOf(
      hass,
      this.dashboard,
      tile,
      now,
      this.unsure(hass, tile),
      this.shownHints(hass, now),
    );
    return html`<div
      class="surface ${isQuiet ? "quiet" : ""} ${isWarning ? "warning" : ""}"
      style=${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)}
    >
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      ${this.pageButton(
        TOPIC_PATHS[tile.topic],
        html`<span class="name">${nameOfPage(hass, this.dashboard, tile.topic)}</span>
          <span class="figure">${figure}</span>
          <span class="label">${line}</span>`,
      )}
    </div>`;
  }
}
