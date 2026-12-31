import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { type Background, isPicture } from "../core/background";
import { pictureFor } from "../core/background-picture";
import { languageOf, t } from "../core/i18n";
import { previewTokens } from "../core/look-preview";
import type { TimeOfDay } from "../core/time-of-day";
import { declarations, type LookConfig, type Mode, styleOf } from "../core/tokens";
import type { HomeAssistant } from "../core/types";

/**
 * A small page with a heading, a card at rest and one that is on, as the dashboard would show it.
 * Screen readers do not need it: what is chosen is said beside it.
 */
export class BackgroundPreview extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    background: { attribute: false },
    mode: { attribute: false },
    time: { attribute: false },
    isSmall: { type: Boolean, attribute: "small", reflect: true },
  };

  static override styles = css`
    :host {
      display: block;
      --scale: 0.25;
    }
    :host([small]) {
      --scale: 0.15;
    }
    .page {
      position: relative;
      box-sizing: border-box;
      height: calc(100dvh * var(--scale));
      max-height: 260px;
      padding: 10px;
      overflow: hidden;
      border-radius: var(--fh-radius-control);
      color: var(--fh-text);
      font-family: var(--fh-font);
      font-size: 13px;
      line-height: 1.35;
      text-align: start;
    }
    /* As large as the page and made smaller, so that light, disc and picture lie as they will. */
    .ground {
      position: absolute;
      top: 0;
      left: 0;
      width: calc(100% / var(--scale));
      height: 100dvh;
      transform: scale(var(--scale));
      transform-origin: 0 0;
      background: var(--fh-background);
    }
    /* Most pages are nearly as bright as what lies around them. */
    .page::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fh-text) 16%, transparent);
    }
    .content {
      position: relative;
      display: grid;
      gap: 8px;
    }
    .heading {
      font-size: 15px;
      font-weight: var(--fh-weight-title);
    }
    /*
     * Side by side where the longest word for lights, on and off fits in every language, else below
     * each other: on a phone the previews in light and dark share the width.
     */
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(104px, 100%), 1fr));
      gap: 6px;
    }
    .card {
      min-height: 20px;
      padding: 6px 8px;
      overflow: hidden;
      border-radius: 10px;
      background: var(--fh-surface-rest);
      box-shadow: var(--fh-shadow-rest);
    }
    .on {
      color: var(--fh-text-on);
      background: var(--fh-surface-on);
      box-shadow: var(--fh-shadow-on);
    }
    .name,
    .state {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .name {
      font-weight: 600;
    }
    .state {
      color: var(--fh-text-soft);
    }
    .on .state {
      color: var(--fh-text-soft-on);
    }
    /* No room for words: a line stands for the heading. */
    :host([small]) .heading {
      width: 40%;
      height: 5px;
      border-radius: 3px;
      background: var(--fh-text);
    }
    :host([small]) .cards {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    :host([small]) .card {
      min-height: 22px;
      padding: 0;
      border-radius: 6px;
    }
  `;

  declare hass: HomeAssistant | undefined;
  declare config: LookConfig | undefined;
  /** An own background; without one, the built-in one shows. */
  declare background: Background | undefined;
  declare mode: Mode;
  declare time: TimeOfDay;
  declare isSmall: boolean;

  /** What the last picture was made of. */
  private shown: unknown[] = [];

  constructor() {
    super();
    this.mode = "light";
    this.time = "day";
    this.isSmall = false;
  }

  /** One function, because a picture that is loading tells each function once. */
  private readonly onPicture = (): void => this.requestUpdate();

  private get picture(): ReturnType<typeof pictureFor> {
    const { hass, background } = this;
    if (!hass || !background || !isPicture(background)) return undefined;
    return pictureFor(hass, background.image, this.onPicture);
  }

  /** `hass` is new with every change of a state, which hardly ever concerns a preview. */
  protected override shouldUpdate(): boolean {
    const { hass, config } = this;
    if (!hass || !config) return false;
    const next = [
      hass.themes,
      hass.selectedTheme?.primaryColor,
      languageOf(hass),
      hass.localize,
      styleOf(config),
      config.accent_color,
      // By its content, because it can be the same one in a new object.
      JSON.stringify(this.background),
      this.picture,
      this.mode,
      this.time,
      this.isSmall,
    ];
    const isNew = next.some((part, index) => part !== this.shown[index]) || !this.hasUpdated;
    this.shown = next;
    return isNew;
  }

  protected override render(): TemplateResult {
    const { mode, time, background, picture } = this;
    const hass = this.hass!;
    const tokens = previewTokens(hass, this.config!, { mode, time, background, picture });
    return html`<div class="page" aria-hidden="true" style=${declarations(tokens)}>
      <div class="ground"></div>
      <div class="content">
        <div class="heading">${this.isSmall ? nothing : t(hass, "home")}</div>
        <div class="cards">${this.card(hass, "off")} ${this.card(hass, "on")}</div>
      </div>
    </div>`;
  }

  private card(hass: HomeAssistant, state: "on" | "off"): TemplateResult {
    const word = hass.localize?.(`component.light.entity_component._.state.${state}`);
    return html`<div class="card ${state}">
      ${
        this.isSmall
          ? nothing
          : html`<div class="name">${t(hass, "lights")}</div>
              <div class="state">${word}</div>`
      }
    </div>`;
  }
}
