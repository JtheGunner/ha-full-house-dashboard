import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { warningStyle } from "../core/accent";
import { EveryMinute } from "../core/every-minute";
import { offerHints, type HintsPlace } from "../core/hints-place";
import { languageOf, t } from "../core/i18n";
import { modeOf, styleOf } from "../core/tokens";
import { hintsOf, watchedForHints, type Hint } from "../core/topics/hints";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { headingStyles } from "./heading-card";
import { lineListStyles, piecesOf } from "./line-list";

/** Where Home Assistant itself changes to the layout of a phone. */
const NARROW = "(max-width: 870px)";
const SHOWN_NARROW = 3;
const SHOWN_WIDE = 5;

/** Everything that needs the user, the most urgent first. Without a hint nothing is left of it. */
export class HintsCard extends FullHouseCard<FullHouseCardConfig> implements HintsPlace {
  static override properties = {
    isOpen: { state: true },
  };
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    css`
      :host {
        /* Below the bar of Home Assistant when the chip leads here. */
        scroll-margin-top: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px) + 8px);
      }
      :host([hidden]) {
        display: none;
      }
      h2:focus {
        outline: none;
      }
      h2:focus-visible {
        outline: 2px solid var(--fh-accent-text);
        outline-offset: 2px;
        border-radius: 4px;
      }
      .line .icon {
        color: var(--fh-warning-text);
      }
      .line.danger .label {
        font-weight: 600;
        color: var(--fh-warning-text);
      }
      .value {
        max-width: 8em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
      .more {
        display: block;
        width: 100%;
        min-height: 48px;
        padding: 10px 16px;
        border-radius: var(--fh-radius);
        font-size: 14px;
        color: var(--fh-text-soft);
      }
      .more:focus-visible {
        outline-offset: -5px;
      }
    `,
  ];

  declare isOpen: boolean;

  /** Home Assistant would take a hidden card off the page, and the header could not find it. */
  readonly connectedWhileHidden = true;

  private readonly narrow = window.matchMedia(NARROW);
  private stopOffering: (() => void) | undefined;

  constructor() {
    super();
    this.isOpen = false;
    // A machine that has stopped only reminds for a while.
    new EveryMinute(this);
  }

  static getStubConfig(): object {
    return {};
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("hints");
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.stopOffering = offerHints(this);
    this.narrow.addEventListener("change", this.onWidth);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopOffering?.();
    this.narrow.removeEventListener("change", this.onWidth);
  }

  private readonly onWidth = (): void => this.requestUpdate();

  override getCardSize(): number {
    return 4;
  }

  showHints(): void {
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.scrollIntoView({ behavior: isCalm ? "auto" : "smooth", block: "start" });
    this.renderRoot.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }

  protected override watched(hass: HomeAssistant): string[] {
    return watchedForHints(hass, this.home(hass), this.discovery(hass));
  }

  private hints(hass: HomeAssistant): Hint[] {
    return hintsOf({
      hass,
      config: this.dashboard,
      home: this.home(hass),
      discovery: this.discovery(hass),
      now: new Date(),
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const { hass } = this;
    if (!hass) return;
    // While cards are edited, an empty card has to stay where it can be taken.
    const isHidden = !this.preview && this.hints(hass).length === 0;
    if (isHidden === this.hidden) return;
    this.hidden = isHidden;
    // Home Assistant takes the space of the card and its section away.
    this.dispatchEvent(
      new CustomEvent("card-visibility-changed", {
        detail: { value: !isHidden },
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass || this.hidden) return nothing;
    const hints = this.hints(hass);
    const { length: count } = hints;
    const limit = this.narrow.matches ? SHOWN_NARROW : SHOWN_WIDE;
    const shown = this.isOpen ? hints : hints.slice(0, limit);
    return html`<div class="page" style=${warningStyle(styleOf(this.dashboard), modeOf(hass))}>
      <h2 tabindex="-1">${count} ${t(hass, count === 1 ? "hint" : "hints")}</h2>
      ${
        count === 0
          ? html`<div class="surface empty">${t(hass, "no_hints")}</div>`
          : html`<ul class="surface" role="list" lang=${languageOf(hass)}>
              ${repeat(
                shown,
                ({ key }) => key,
                (hint) => html`<li>${this.line(hint)}</li>`,
              )}
              ${count > limit ? html`<li>${this.toggle(hass, count - limit)}</li>` : nothing}
            </ul>`
      }
    </div>`;
  }

  private line({ entity, name, text, pieces, value, icon, isDanger }: Hint): TemplateResult {
    return html`<button
      class="line ${isDanger ? "danger" : ""}"
      @click=${() => this.popup({ entityId: entity })}
    >
      <span class="icon"><ha-icon .icon=${icon}></ha-icon></span>
      <span>
        <span class="name">${name}</span>
        ${pieces ? piecesOf(pieces) : html`<span class="label">${text}</span>`}
      </span>
      ${value === undefined ? nothing : html`<span class="value">${value}</span>`}
    </button>`;
  }

  private toggle(hass: HomeAssistant, others: number): TemplateResult {
    const { isOpen } = this;
    return html`<button
      class="more"
      aria-expanded=${isOpen}
      @click=${() => (this.isOpen = !isOpen)}
    >
      ${isOpen ? t(hass, "show_less") : t(hass, "and_more").replace("{count}", String(others))}
    </button>`;
  }
}
