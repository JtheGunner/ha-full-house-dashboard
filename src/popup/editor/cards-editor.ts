import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { t } from "../../core/i18n";
import type { HomeAssistant, LovelaceCardConfig } from "../../core/types";
import { editorStyles } from "./editor-styles";
import { loadEditorElements, type EditorElements } from "./ha-elements";

/** The minimum of a dashboard that Home Assistant's card editor asks for. */
const LOVELACE = { config: { views: [] }, editMode: true };
const PICKER_LOVELACE = { views: [] };

type CardEvent = CustomEvent<{ config?: LovelaceCardConfig; error?: unknown }>;

/** Chooses and changes the cards of one section with Home Assistant's own editor. */
export class CardsEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    cards: { attribute: false },
    elements: { state: true },
    selected: { state: true },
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

  constructor() {
    super();
    this.cards = [];
    this.selected = 0;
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
        ? html`<fh-embedded-card .hass=${hass} .config=${card}></fh-embedded-card>
            <button @click=${() => (this.selected = this.cards.length)}>
              <ha-icon icon="mdi:plus"></ha-icon>${t(hass, "add_another_card")}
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
                  @click=${() => (this.selected = index)}
                >
                  <ha-icon icon="mdi:pencil"></ha-icon>
                </button>`
              : nothing
          }
          <button
            class="icon"
            aria-label="${t(hass, "remove")}: ${card.type}"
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
        @config-changed=${(event: CardEvent) => {
          event.stopPropagation();
          const { config, error } = event.detail;
          if (config && !error) change(config);
        }}
      ></hui-card-element-editor>
      <button @click=${this.toggleMode}>${t(hass, "toggle_code")}</button>`;
  }

  private yaml(
    hass: HomeAssistant,
    elements: EditorElements,
    card: LovelaceCardConfig,
    change: (card: LovelaceCardConfig) => void,
  ): TemplateResult {
    if (!elements.yaml) return html`<p class="note">${t(hass, "no_card_editor")}</p>`;
    // The field reads its value only once, so every card gets a field of its own.
    return html`${keyed(
      this.selected,
      html`<ha-yaml-editor
        .hass=${hass}
        .defaultValue=${card}
        @value-changed=${(event: CustomEvent<{ value: unknown; isValid: boolean }>) => {
          event.stopPropagation();
          const { value, isValid } = event.detail;
          if (isValid && isCard(value)) change(value);
        }}
      ></ha-yaml-editor>`,
    )}`;
  }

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
    this.selected = 0;
    this.changeCards(this.cards.filter((_, other) => other !== index));
  }

  private changeCards(cards: LovelaceCardConfig[]): void {
    this.cards = cards;
    this.dispatchEvent(new CustomEvent("fh-cards-changed", { detail: { cards } }));
  }
}

const isCard = (value: unknown): value is LovelaceCardConfig =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string" &&
  value.type !== "";
