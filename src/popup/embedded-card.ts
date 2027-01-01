import { css, html, LitElement, unsafeCSS, type PropertyValues } from "lit";
import { HA_THEME_CSS } from "../core/ha-theme";
import { t } from "../core/i18n";
import type { HomeAssistant, LovelaceCard, LovelaceCardConfig } from "../core/types";

interface CardHelpers {
  createCardElement(config: LovelaceCardConfig): LovelaceCard;
}

declare global {
  interface Window {
    loadCardHelpers?: () => Promise<CardHelpers>;
  }
}

/**
 * The entity whose details a card asks Home Assistant for. Its own dialog would leave the look of
 * the dashboard, so the request ends here and whoever shows the card opens our popup.
 */
export function takeDetailsRequest(event: Event): string | undefined {
  const { detail } = event as CustomEvent<{ entityId?: string | null } | undefined>;
  if (!detail?.entityId) return undefined;
  event.stopPropagation();
  return detail.entityId;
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
      ${unsafeCSS(HA_THEME_CSS)}
    }
    .failed {
      padding: 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      font-size: 14px;
    }
  `;

  declare hass: HomeAssistant | undefined;
  declare config: LovelaceCardConfig | undefined;
  declare card: LovelaceCard | undefined;
  declare failed: string | undefined;

  /** Resolves when the card of the latest config is made or has failed. */
  loaded: Promise<void> = Promise.resolve();

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("config") && !sameConfig(changed.get("config"), this.config))
      this.loaded = this.load();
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
