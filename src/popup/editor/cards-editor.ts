import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { t } from "../../core/i18n";
import type { HomeAssistant, LovelaceCardConfig } from "../../core/types";
import { editorStyles } from "./editor-styles";
import { loadEditorElements, type EditorElements } from "./ha-elements";

/** The minimum of a dashboard that Home Assistant's card editor asks for. */
const LOVELACE = { config: { views: [] }, editMode: true };
const PICKER_LOVELACE = { views: [] };

/** What `fh-cards-changed` tells: all cards as they are now, and whether the code on screen can be read. */
export type CardsChanged = CustomEvent<{ cards: LovelaceCardConfig[]; isValid: boolean }>;

type CardEvent = CustomEvent<{ config?: LovelaceCardConfig; error?: unknown }>;

/** Chooses and changes the cards of one section with Home Assistant's own editor. */
export class CardsEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    cards: { attribute: false },
    elements: { state: true },
    selected: { state: true },
    revision: { state: true },
    isInvalid: { state: true },
  };

  static override styles = [
    editorStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      hui-card-picker {
        display: block;
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare cards: LovelaceCardConfig[];
  declare elements: EditorElements | undefined;
  /** The card being changed; as long as the list, a new one is being chosen. */
  declare selected: number;
  /** Counts the changes of the selection; every one needs a fresh YAML field. */
  declare revision: number;
  /** The code on screen is not valid; it would be lost with another selection. */
  declare isInvalid: boolean;

  private isCodeInvalid = false;

  constructor() {
    super();
    this.cards = [];
    this.selected = 0;
    this.revision = 0;
    this.isInvalid = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void loadEditorElements().then((elements) => (this.elements = elements));
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, elements } = this;
    if (!hass) return nothing;
    if (!elements) return html`<p class="note">${t(hass, "loading")}</p>`;
    const card = this.cards[this.selected];
    return html`${this.cards.length > 0 ? this.list(hass) : nothing}
    ${card ? this.editor(hass, elements, card) : this.picker(hass, elements)}
    ${
      card
        ? html`<fh-embedded-card inert .hass=${hass} .config=${card}></fh-embedded-card>
            <button ?disabled=${this.isInvalid} @click=${() => this.select(this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${t(hass, "add_another_card")}
            </button>`
        : this.isInvalid
          ? html`<button class="abandon" @click=${() => this.removeCard(this.selected)}>
              ${t(hass, "discard")}
            </button>`
          : nothing
    }`;
  }

  private list(hass: HomeAssistant): TemplateResult | TemplateResult[] {
    return this.cards.map(
      (card, index) =>
        html`<div class="row">
          <span class="grow">${card.type}</span>
          ${
            this.cards.length > 1 || this.selected !== index
              ? html`<button
                  class="icon"
                  aria-label="${t(hass, "edit")}: ${card.type}"
                  aria-pressed=${index === this.selected}
                  ?disabled=${this.isInvalid}
                  @click=${() => this.select(index)}
                >
                  <ha-icon icon="mdi:pencil-outline"></ha-icon>
                </button>`
              : nothing
          }
          <button
            class="icon"
            aria-label="${t(hass, "remove")}: ${card.type}"
            ?disabled=${this.isInvalid && index !== this.selected}
            @click=${() => this.removeCard(index)}
          >
            <ha-icon icon="mdi:delete-outline"></ha-icon>
          </button>
        </div>`,
    );
  }

  private picker(hass: HomeAssistant, elements: EditorElements): TemplateResult {
    if (!elements.picker) return this.yaml(hass, elements, { type: "" }, (card) => this.add(card));
    return html`<hui-card-picker
      .hass=${hass}
      .lovelace=${PICKER_LOVELACE}
      @config-changed=${(event: CardEvent) => {
        event.stopPropagation();
        if (event.detail.config) this.add(event.detail.config);
      }}
    ></hui-card-picker>`;
  }

  private editor(
    hass: HomeAssistant,
    elements: EditorElements,
    card: LovelaceCardConfig,
  ): TemplateResult {
    const change = (next: LovelaceCardConfig): void =>
      this.changeCards(this.cards.map((old, index) => (index === this.selected ? next : old)));
    if (!elements.cardEditor) return this.yaml(hass, elements, card, change);
    return html`<hui-card-element-editor
        .hass=${hass}
        .lovelace=${LOVELACE}
        .value=${card}
        @value-changed=${this.codeListener}
        @config-changed=${(event: CardEvent) => {
          event.stopPropagation();
          const { config, error } = event.detail;
          if (isCard(config) && !error) change(config);
          else this.reportInvalid();
        }}
      ></hui-card-element-editor>
      <button class="code" ?disabled=${this.isInvalid} @click=${this.toggleMode}>
        ${t(hass, "toggle_code")}
      </button>`;
  }

  private yaml(
    hass: HomeAssistant,
    elements: EditorElements,
    card: LovelaceCardConfig,
    change: (card: LovelaceCardConfig) => void,
  ): TemplateResult {
    if (!elements.yaml) return html`<p class="note">${t(hass, "no_card_editor")}</p>`;
    // The field reads its value only once, so every selection gets a new one.
    return html`${keyed(
      this.revision,
      html`<ha-yaml-editor
        .hass=${hass}
        .defaultValue=${card}
        @value-changed=${(event: CustomEvent<{ value: unknown; isValid: boolean }>) => {
          event.stopPropagation();
          const { value, isValid } = event.detail;
          if (isValid && isCard(value)) change(value);
          else this.reportInvalid();
        }}
      ></ha-yaml-editor>`,
    )}`;
  }

  /**
   * Home Assistant's editor keeps quiet about code it cannot read; only the code field inside it
   * tells. It stops the event there, so this listens on the way down.
   */
  private readonly codeListener = {
    capture: true,
    handleEvent: (event: CustomEvent<{ isValid?: boolean }>): void => {
      const { isValid } = event.detail;
      if (isValid === undefined) return;
      this.isCodeInvalid = !isValid;
      if (!isValid) this.reportInvalid();
      else if (this.isInvalid) this.changeCards(this.cards);
    },
  };

  private toggleMode(): void {
    this.renderRoot
      .querySelector<HTMLElement & { toggleMode?: () => void }>("hui-card-element-editor")
      ?.toggleMode?.();
  }

  private add(card: LovelaceCardConfig): void {
    this.selected = this.cards.length;
    this.changeCards([...this.cards, card]);
  }

  private removeCard(index: number): void {
    this.select(0);
    this.changeCards(this.cards.filter((_, other) => other !== index));
  }

  private changeCards(cards: LovelaceCardConfig[]): void {
    this.cards = cards;
    // The editor may report the last valid state late, after the code has become invalid.
    this.isInvalid = this.isCodeInvalid;
    this.report();
  }

  private reportInvalid(): void {
    this.isInvalid = true;
    this.report();
  }

  private select(index: number): void {
    this.selected = index;
    this.isCodeInvalid = false;
    this.revision += 1;
  }

  private report(): void {
    this.dispatchEvent(
      new CustomEvent("fh-cards-changed", {
        detail: { cards: this.cards, isValid: !this.isInvalid },
      }),
    );
  }
}

const isCard = (value: unknown): value is LovelaceCardConfig =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string" &&
  value.type !== "";
