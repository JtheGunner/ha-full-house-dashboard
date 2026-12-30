import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { suggestionsOf, watchedForSuggestions } from "../core/found/suggestions";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { navigate, TOPIC_PATHS } from "../core/navigate";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { quietButtonStyles } from "./found-link-card";
import { hiddenStyles, setHidden } from "./hiding";

/** A quiet line that says how many suggestions are open. Without one, nothing is left of it. */
export class SuggestionsCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [cardStyles, quietButtonStyles, hiddenStyles];

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;

  private count = 0;

  constructor() {
    super();
    // A value becomes outdated without a new state.
    new EveryMinute(this);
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
    const text =
      count === 1
        ? t(hass, "one_suggestion")
        : t(hass, "suggestions").replace("{count}", String(count));
    return html`<button @click=${() => navigate(this, TOPIC_PATHS.found)}>
      <ha-icon icon="mdi:lightbulb-on-outline" aria-hidden="true"></ha-icon>${text}<ha-icon
        icon="mdi:chevron-right"
        aria-hidden="true"
      ></ha-icon>
    </button>`;
  }
}
