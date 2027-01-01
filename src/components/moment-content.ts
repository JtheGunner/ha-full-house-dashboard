import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { cardStyles, EMPTY_CONFIG, homeOf } from "../cards/base-card";
import { accentStyle, deviceColor } from "../core/accent";
import { automaticTap, pairToggle } from "../core/card-actions";
import type { FullHouseConfig } from "../core/config";
import { t } from "../core/i18n";
import { shownState } from "../core/light-pairs";
import type { MomentTile, TileTap } from "../core/moment/tiles";
import { navigate } from "../core/navigate";
import { domainOf } from "../core/state";
import { KINDS, modeOf, styleOf, type StyleName } from "../core/tokens";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import type { PopupTarget } from "../popup/controller";
import { takeDetailsRequest, type EmbeddedCard } from "../popup/embedded-card";

/** A card as the user wrote it; anything else than settings cannot be made into one. */
const isCardConfig = (card: unknown): card is LovelaceCardConfig =>
  typeof card === "object" && card !== null && !Array.isArray(card);

/** By what a tile is told from the others; the same device can be named twice. */
const keyOf = (tiles: MomentTile[]) => {
  const ids = tiles.map(({ id }) => id);
  return ({ id }: MomentTile, index: number): string =>
    ids.indexOf(id) === index ? id : `${id} ${index}`;
};

/**
 * What the moment area shows: tiles or cards of the user, all of them. The stage of the card and
 * the popup only give it a place.
 */
export class MomentContentView extends LitElement {
  static override properties = {
    hass: { attribute: false },
    dashboard: { attribute: false },
    tiles: { attribute: false },
    cards: { attribute: false },
    popup: { attribute: false },
    look: { type: String, reflect: true },
  };

  static override styles = [
    cardStyles,
    css`
      /* The card and the popup that hold it move already. */
      :host {
        animation: none;
      }
      .tiles {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-auto-rows: 60px;
        gap: 8px;
        container-type: inline-size;
      }
      .tile {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        min-width: 0;
        height: 60px;
        padding: 0 10px;
        transition:
          background 0.25s,
          box-shadow 0.25s,
          scale 0.12s;
      }
      .tile:not(.on) {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
      }
      button.tile:active {
        scale: 0.98;
      }
      /* Inside the tile, because the stage cuts what is outside. */
      .tile:focus-visible {
        outline-offset: -5px;
      }
      .circle {
        display: grid;
        place-items: center;
        flex: none;
        width: 40px;
        height: 40px;
        border-radius: var(--fh-radius-icon);
        --mdc-icon-size: 20px;
        color: var(--fh-text-soft);
        background: var(--fh-control);
        transition:
          background 0.2s,
          color 0.2s;
      }
      .surface.on .circle {
        color: var(--fh-on-accent);
        background: var(--fh-icon-on);
      }
      /* Here the whole tile is filled with the accent, so the circle takes the colour of its text. */
      :host(:is([look="focus"], [look="theme"])) .surface.on .circle {
        color: var(--fh-surface-on);
      }
      .text {
        min-width: 0;
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* Two lines, because a tile on a phone is too narrow for our own words on one. */
      .label {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        line-height: 17px;
        white-space: normal;
      }
      /* Tiles below about 164 px: the narrowest phones, and the popup of narrow ones. */
      @container (max-width: 334px) {
        .tile {
          gap: 6px;
          padding: 0 6px;
        }
        .circle {
          width: 28px;
          height: 28px;
          --mdc-icon-size: 18px;
        }
      }
      .cards {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }
      .failed,
      .nothing {
        padding: 16px;
        font-size: 14px;
        overflow-wrap: anywhere;
      }
      .nothing {
        color: var(--fh-text-soft);
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare dashboard: FullHouseConfig | undefined;
  declare tiles: MomentTile[] | undefined;
  declare cards: LovelaceCardConfig[] | undefined;
  /** Opens a popup; handed in, so that the popup can show this element, too. */
  declare popup: (target: PopupTarget) => void;
  /** The style of the dashboard, for the parts that differ in more than their colours. */
  declare look: StyleName | undefined;

  private made: { cards: unknown; ready: Promise<void> } | undefined;
  private height: number | undefined;
  private sizes: ResizeObserver | undefined;

  /** Resolves when every card is made or has failed and never rejects; another promise for other cards. */
  get ready(): Promise<void> {
    if (!this.made || this.made.cards !== this.cards)
      this.made = { cards: this.cards, ready: this.whenMade() };
    return this.made.ready;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== "undefined")
      this.sizes = new ResizeObserver((entries) => this.tellHeight(entries.at(-1)!));
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.sizes?.disconnect();
    this.sizes = undefined;
    this.height = undefined;
  }

  protected override willUpdate(): void {
    this.look = styleOf(this.dashboard ?? {});
  }

  protected override updated(): void {
    // Watching what is watched already changes nothing.
    this.sizes?.observe(this.renderRoot.querySelector(".content")!);
  }

  protected override render(): TemplateResult {
    return html`<div class="content">${this.content()}</div>`;
  }

  private content(): unknown {
    const { hass, tiles = [], cards = [] } = this;
    if (tiles.length === 0 && cards.length === 0)
      return hass ? html`<div class="surface nothing">${t(hass, "moment_nothing")}</div>` : nothing;
    return html`${
      hass && tiles.length > 0
        ? html`<div class="tiles">
            ${repeat(tiles, keyOf(tiles), (tile) => this.tile(hass, tile))}
          </div>`
        : nothing
    }
    ${
      cards.length > 0
        ? html`<div
            class="cards"
            @hass-more-info=${this.onDetailsRequest}
            @hass-action=${this.onDetailsRequest}
          >
            ${cards.map((card) => this.card(card))}
          </div>`
        : nothing
    }`;
  }

  private card(card: unknown): TemplateResult {
    if (!isCardConfig(card))
      return html`<div class="surface failed">
        ${this.hass ? t(this.hass, "card_failed") : ""}: ${String(card)}
      </div>`;
    return html`<fh-embedded-card .hass=${this.hass} .config=${card}></fh-embedded-card>`;
  }

  private onDetailsRequest(event: Event): void {
    const entityId = takeDetailsRequest(event);
    if (entityId) this.popup({ entityId });
  }

  private tile(hass: HomeAssistant, tile: MomentTile): TemplateResult {
    const { tap } = tile;
    const className = `tile surface ${tile.isActive ? "on" : ""}`;
    const accent = this.accent(hass, tile);
    const content = html`<span class="circle"><ha-icon .icon=${tile.icon}></ha-icon></span>
      <span class="text">
        <span class="name">${tile.name}</span> <span class="label">${tile.state}</span>
      </span>`;
    if (!tap) return html`<div class=${className} style=${accent}>${content}</div>`;
    // Only a light is switched on and off by a tap; everything else runs or opens something.
    const isToggle = "automatic" in tap && domainOf(tap.automatic) === "light";
    return html`<button
      type="button"
      class=${className}
      style=${accent}
      aria-pressed=${isToggle ? String(tile.isActive) : nothing}
      @click=${() => this.tap(hass, tap)}
    >
      ${content}
    </button>`;
  }

  /** The colour of its kind while it is active; an open lock is a warning here, too. */
  private accent(hass: HomeAssistant, { id, kind, isActive }: MomentTile): string {
    if (!isActive || !kind) return "";
    const [style, mode] = [styleOf(this.dashboard ?? {}), modeOf(hass)];
    const color =
      domainOf(id) === "lock" ? deviceColor(hass.states[id], style, mode) : KINDS[kind][mode];
    return accentStyle(color, style, mode, { backgrounds: this.dashboard?.backgrounds });
  }

  private tap(hass: HomeAssistant, tap: TileTap): void {
    if ("page" in tap) return navigate(this, tap.page);
    if ("popup" in tap) return this.popup(tap.popup);
    const { automatic: entityId } = tap;
    const home = homeOf(hass, this.dashboard ?? EMPTY_CONFIG);
    const pair = pairToggle(hass, shownState(hass, home, entityId));
    if (pair) return pair.run();
    automaticTap(hass, entityId, () => this.popup({ entityId }));
  }

  private tellHeight({ contentRect: { height } }: ResizeObserverEntry): void {
    if (height === this.height) return;
    this.height = height;
    this.dispatchEvent(new CustomEvent("fh-moment-size", { detail: { height } }));
  }

  private async whenMade(): Promise<void> {
    // What goes wrong shows in its own place; whoever waits only wants to know that it is over.
    await Promise.allSettled([this.updateComplete]);
    const cards = this.renderRoot.querySelectorAll<EmbeddedCard>("fh-embedded-card");
    await Promise.allSettled(
      [...cards].map(async (card) => {
        // Its first update starts to make the card, the one after that shows it.
        await card.updateComplete;
        await card.loaded;
        await card.updateComplete;
      }),
    );
  }
}
