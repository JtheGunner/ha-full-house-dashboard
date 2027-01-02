import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { requireOption } from "../core/card-options";
import { fieldTileFor, type FieldTile, type FieldTopic } from "../core/discovery/field-topics";
import type { Note } from "../core/discovery/notes";
import { EveryMinute } from "../core/every-minute";
import { loadedNames } from "../core/integration-names";
import { TOPIC_PATHS } from "../core/navigate";
import { nameOfPage } from "../core/page-names";
import { FIELD_TOPIC_ICONS, FIELD_TOPICS, maySeeFieldTopic } from "../core/topics/field-pages";
import { prefsWatched } from "../core/topics/energy";
import { energyPrefs, onEnergyPrefs, type PrefsState } from "../core/topics/energy-prefs";
import { fieldSummary, watchedOfField } from "../core/topics/field-summary";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";
import { LaterAnswers } from "./later-answers";
import { topicTileStyles } from "./topic-card";
import { valuesText, valueText } from "./value-text";

export interface FieldCardConfig extends FullHouseCardConfig {
  topic: FieldTopic;
}

/**
 * The tile of Energy, of Projects, of Technology or of what is good to know. It hides itself from
 * those who may not see it, because a dashboard that is edited by hand is the same for everybody.
 */
export class FieldCard extends FullHouseCard<FieldCardConfig> {
  static override styles = [cardStyles, topicTileStyles, hiddenStyles];

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;
  private readonly answers = new LaterAnswers(this, [onEnergyPrefs]);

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
    const isVisible = topic && this.isLookKnown && maySeeFieldTopic(hass, this.dashboard, topic);
    return topic && isVisible ? fieldTileFor(this.discovery(hass), topic) : undefined;
  }

  /** Only energy has them; the tile shows the same figures as its page. */
  private prefs(hass: HomeAssistant, { energy }: FieldTile): PrefsState {
    return energy ? this.answers.of(() => energyPrefs(hass, this.dashboard)) : { is: "none" };
  }

  protected override watched(hass: HomeAssistant): string[] {
    const tile = this.tile(hass);
    return tile ? [...watchedOfField(tile).tile, ...prefsWatched(this.prefs(hass, tile))] : [];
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
    const { figure, line, isQuiet } = fieldSummary(named, tile, new Date(), this.prefs(hass, tile));
    const content = html`<span class="name">${nameOfPage(hass, this.dashboard, config.topic)}</span>
      <span class="figure">${valueText(figure)}</span>
      ${line ? html`<span class="label">${valuesText(line)}</span>` : nothing}`;
    const path = TOPIC_PATHS[config.topic];
    const { notes } = tile;
    return html`<div class="surface ${isQuiet ? "quiet" : ""}">
      <span class="icon"><ha-icon .icon=${FIELD_TOPIC_ICONS[config.topic]}></ha-icon></span>
      ${
        notes && !this.hasPage(path)
          ? html`<button class="cover" @click=${() => this.openNotes(hass, notes)}>
              ${content}
            </button>`
          : this.pageButton(path, content)
      }
    </div>`;
  }

  /** Too few for a page: the popup has all about the only one, or what counts of each. */
  private openNotes(hass: HomeAssistant, notes: Note[]): void {
    this.popup({
      title: nameOfPage(hass, this.dashboard, "good_to_know"),
      icon: FIELD_TOPIC_ICONS.good_to_know,
      readings: notes.length === 1 ? notes[0]!.entities : notes.flatMap(({ headline }) => headline),
    });
  }
}
