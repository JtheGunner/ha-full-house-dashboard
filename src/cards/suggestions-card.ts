import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { suggestionsOf, watchedForSuggestions } from "../core/found/suggestions";
import { EveryMinute } from "../core/every-minute";
import { entityIdSet } from "../core/config";
import { t } from "../core/i18n";
import { navigate, TOPIC_PATHS } from "../core/navigate";
import { askForRelations } from "../core/relations/store";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { quietButtonStyles } from "./found-link-card";
import { hiddenStyles, setHidden } from "./hiding";

/** The home view is drawn first; the past of the home can wait. */
const QUIET_MS = 10_000;

/** A quiet line that says how many suggestions are open. Without one, nothing is left of it. */
export class SuggestionsCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [cardStyles, quietButtonStyles, hiddenStyles];

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;

  private count = 0;
  private quietUntil = Infinity;
  private quiet: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    // A value becomes outdated without a new state.
    new EveryMinute(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.quietUntil = Date.now() + QUIET_MS;
    clearTimeout(this.quiet);
    // In a home where nothing changes, there is no new state that could start it.
    this.quiet = setTimeout(() => this.askForPast(), QUIET_MS);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.quiet);
  }

  /** With every new state, and every minute without one. */
  override requestUpdate(name?: PropertyKey, old?: unknown): void {
    super.requestUpdate(name, old);
    if (name === undefined || name === "hass") this.askForPast();
  }

  /**
   * It is on the home view of every dashboard, so it also asks what belongs together. What the user
   * hides and what belongs to a person is not read.
   */
  private askForPast(): void {
    const { hass } = this;
    if (!hass || !this.isConnected || !this.config || this.preview) return;
    if (!this.isLookKnown || Date.now() < this.quietUntil) return;
    const hidden = entityIdSet(this.dashboard.hide);
    const { all } = this.discovery(hass).privateOwners;
    askForRelations(hass, (id) => hidden.has(id) || all.has(hass.entities[id]?.device_id ?? id), [
      this.dashboard.hide,
      all,
    ]);
  }

  override getCardSize(): number {
    return 1;
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(hass: HomeAssistant): string[] {
    return this.canSuggest(hass) ? watchedForSuggestions(this.discovery(hass)) : [];
  }

  /** Until the saved settings are known, they could have left everything out. */
  private canSuggest(hass: HomeAssistant): boolean {
    return hass.user?.is_admin === true && this.isLookKnown;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const { hass } = this;
    if (!hass) return;
    const isWanted = this.canSuggest(hass) && !this.preview && this.hasPage(TOPIC_PATHS.found);
    this.count = isWanted ? suggestionsOf(hass, this.discovery(hass)).length : 0;
    setHidden(this, this.count === 0);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, count } = this;
    if (!hass || count === 0) return nothing;
    const text = t(hass, "count_suggestions", { count });
    return html`<button @click=${() => navigate(this, TOPIC_PATHS.found)}>
      <ha-icon icon="mdi:lightbulb-on-outline" aria-hidden="true"></ha-icon>${text}<ha-icon
        icon="mdi:chevron-right"
        aria-hidden="true"
      ></ha-icon>
    </button>`;
  }
}
