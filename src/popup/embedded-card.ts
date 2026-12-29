import { css, html, LitElement, unsafeCSS, type PropertyValues } from "lit";
import { t } from "../core/i18n";
import type { HomeAssistant, LovelaceCard, LovelaceCardConfig } from "../core/types";
import { HA_COLOR_CSS } from "./ha-colors";

interface CardHelpers {
  createCardElement(config: LovelaceCardConfig): LovelaceCard;
}

declare global {
  interface Window {
    loadCardHelpers?: () => Promise<CardHelpers>;
  }
}

/** Shows any dashboard card, built-in or from the community, on the shared surface. */
export class EmbeddedCard extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    card: { state: true },
    failed: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
      min-width: 0;
      --ha-card-background: var(--fh-surface);
      --card-background-color: var(--fh-surface-solid);
      --primary-background-color: var(--fh-popup);
      --ha-font-family-body: var(--fh-font);
      --divider-color: var(--fh-line);
      --ha-card-border-radius: var(--fh-radius);
      --ha-card-border-width: 0;
      --ha-card-box-shadow: var(--fh-shadow);
      --primary-text-color: var(--fh-text);
      --secondary-text-color: var(--fh-text-soft);
      --state-icon-color: var(--fh-text-soft);
      ${unsafeCSS(HA_COLOR_CSS)}
    }
    .failed {
      padding: 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      font-size: 13px;
    }
  `;

  declare hass: HomeAssistant | undefined;
  declare config: LovelaceCardConfig | undefined;
  declare card: LovelaceCard | undefined;
  declare failed: string | undefined;

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("config") && !sameConfig(changed.get("config"), this.config)) void this.load();
    if (this.card && this.hass) this.card.hass = this.hass;
  }

  protected override render() {
    if (this.failed !== undefined)
      return html`<div class="failed">
        ${this.hass ? t(this.hass, "card_failed") : ""}: ${this.failed}
      </div>`;
    return html`${this.card}`;
  }

  private async load(): Promise<void> {
    const { config } = this;
    this.card = undefined;
    this.failed = undefined;
    if (!config) return;
    try {
      if (!window.loadCardHelpers) throw new Error(config.type);
      const helpers = await window.loadCardHelpers();
      if (this.config !== config && !sameConfig(this.config, config)) return;
      const card = helpers.createCardElement(config);
      if (this.hass) card.hass = this.hass;
      this.card = card;
    } catch (error) {
      this.failed = error instanceof Error ? error.message : String(error);
    }
  }
}

function sameConfig(a: unknown, b: unknown): boolean {
  return a === b || JSON.stringify(a) === JSON.stringify(b);
}
