import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { requireOption } from "../core/card-options";
import { fieldTileFor, type FieldTile, type FieldTopic } from "../core/discovery/field-topics";
import { EveryMinute } from "../core/every-minute";
import { loadedNames } from "../core/integration-names";
import { TOPIC_PATHS } from "../core/navigate";
import { nameOfPage } from "../core/page-names";
import { FIELD_TOPIC_ICONS, FIELD_TOPICS, maySeeFieldTopics } from "../core/topics/field-pages";
import { fieldSummary, watchedOfField } from "../core/topics/field-summary";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";
import { topicTileStyles } from "./topic-card";

export interface FieldCardConfig extends FullHouseCardConfig {
  topic: FieldTopic;
}

/**
 * The tile of Projects or Technology. It hides itself from those who may not see it, because a
 * dashboard that is edited by hand is the same for everybody.
 */
export class FieldCard extends FullHouseCard<FieldCardConfig> {
  static override styles = [cardStyles, topicTileStyles, hiddenStyles];

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;

  constructor() {
    super();
    // "2 hours ago" and "today" change without a new state.
    new EveryMinute(this);
  }

  override setConfig(config: FieldCardConfig): void {
    requireOption(config, "topic", FIELD_TOPICS);
    super.setConfig(config);
  }

  private tile(hass: HomeAssistant): FieldTile | undefined {
    const { topic } = this.config ?? {};
    // Until the saved settings are known, they could show it to everybody or hide it.
    const isVisible = this.isLookKnown && maySeeFieldTopics(hass, this.dashboard);
    return topic && isVisible ? fieldTileFor(this.discovery(hass), topic) : undefined;
  }

  protected override watched(hass: HomeAssistant): string[] {
    const tile = this.tile(hass);
    return tile ? watchedOfField(tile).needs : [];
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.hass) setHidden(this, !this.tile(this.hass) && !this.preview);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    const tile = hass && this.tile(hass);
    if (!tile || !config) return nothing;
    const named = loadedNames(hass, this);
    const { figure, line, isQuiet } = fieldSummary(named, tile, new Date());
    return html`<div class="surface ${isQuiet ? "quiet" : ""}">
      <span class="icon"><ha-icon .icon=${FIELD_TOPIC_ICONS[config.topic]}></ha-icon></span>
      ${this.pageButton(
        TOPIC_PATHS[config.topic],
        html`<span class="name">${nameOfPage(hass, this.dashboard, config.topic)}</span>
          <span class="figure">${figure}</span>
          ${line ? html`<span class="label">${line}</span>` : nothing}`,
      )}
    </div>`;
  }
}
