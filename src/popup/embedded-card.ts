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

interface ActionRequest {
  config?: Record<string, unknown>;
  action?: string;
}

/** The entity of an action that Home Assistant is to run, if it would open its details. */
function detailsOfAction({ config = {}, action }: ActionRequest): unknown {
  // Like Home Assistant, which opens the details where a card names no action.
  const chosen = (config[`${action}_action`] ?? { action: "more-info" }) as Record<string, unknown>;
  if (chosen.action !== "more-info") return undefined;
  return chosen.entity || config.entity || config.camera_image || config.image_entity;
}

/**
 * The entity whose details a card asks Home Assistant for, by `hass-more-info` or as its action by
 * `hass-action`. That dialog would leave the look of the dashboard, so the request ends here and
 * whoever shows the card opens our popup.
 */
export function takeDetailsRequest(event: Event): string | undefined {
  const detail = (event as CustomEvent<Record<string, unknown> | undefined>).detail ?? {};
  const entityId = event.type === "hass-action" ? detailsOfAction(detail) : detail.entityId;
  if (typeof entityId !== "string" || !entityId) return undefined;
  event.stopPropagation();
  return entityId;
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
