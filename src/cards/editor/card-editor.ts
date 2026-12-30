import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { isRecord, type FullHouseConfig } from "../../core/config";
import type { Home } from "../../core/home-model";
import { t, type LocaleKey } from "../../core/i18n";
import { configFor, onDashboardAnswer, shownDashboard } from "../../core/shown-dashboard";
import { styleOf, type StyleName } from "../../core/tokens";
import type { HomeAssistant } from "../../core/types";
import { editorStyles } from "../../popup/editor/editor-styles";
import { loadEditorElements } from "../../popup/editor/ha-elements";
import { EMPTY_CONFIG, homeOf } from "../base-card";
import { cleanConfig, type Values } from "./clean";

export interface CardField {
  name: string;
  label: LocaleKey;
  /** What an empty field does, where the label does not say it. */
  helper?: LocaleKey;
  selector: object;
  required?: boolean;
  /** For a selector that depends on another field, such as `{ filter_entity: "value_entity" }`. */
  context?: Record<string, string>;
}

export interface EditorAction {
  label: LocaleKey;
  icon: string;
  change: Values;
}

/** What the editor has to know about a card. */
export interface CardDescription {
  /** In place of the fields, for a card that has none. */
  note?: LocaleKey;
  /** `dashboard` is the configuration that applies to the card. */
  fields(hass: HomeAssistant, config: Values, home: Home, dashboard: FullHouseConfig): CardField[];
  /** The configuration as the fields can show it. */
  toForm?(hass: HomeAssistant, config: Values, home: Home, style: StyleName): Values;
  /** The changed fields as they are stored; `config` is what they replace. */
  fromForm?(hass: HomeAssistant, changed: Values, config: Values): Values;
  actions?(hass: HomeAssistant, config: Values, home: Home): EditorAction[];
}

/** The visual editor of all cards, shown by Home Assistant in its own dialog. */
export class CardEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    description: { attribute: false },
    draft: { state: true },
    hasForm: { state: true },
  };

  static override styles = [
    editorStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 24px;
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare description: CardDescription | undefined;
  /** As it was typed, with what cleaning takes away. */
  declare draft: Values | undefined;
  /** Whether Home Assistant's form is there; unknown while it loads. */
  declare hasForm: boolean | undefined;

  /** What Home Assistant has, as text; it hands every change back. */
  private known = "";
  private stopListening: (() => void) | undefined;

  /** Never throws: an unfinished card is what the editor is there for. */
  setConfig(config: Values): void {
    const known = JSON.stringify(config);
    if (known === this.known) return;
    this.known = known;
    this.draft = config;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.stopListening = onDashboardAnswer(() => this.requestUpdate());
    void loadEditorElements().then(({ form }) => (this.hasForm = form));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, draft, description } = this;
    if (!hass || !draft || !description) return nothing;
    if (description.note) return html`<p class="note">${t(hass, description.note)}</p>`;
    if (this.hasForm === undefined) return html`<p class="note">${t(hass, "loading")}</p>`;
    if (!this.hasForm) return html`<p class="note">${t(hass, "no_form")}</p>`;
    const home = this.home(hass, draft);
    const dashboard = this.dashboard(hass, draft);
    const style = styleOf(dashboard);
    const data = description.toForm?.(hass, draft, home, style) ?? draft;
    const actions = description.actions?.(hass, draft, home) ?? [];
    return html`${this.form(hass, description, description.fields(hass, draft, home, dashboard), data)}
    ${actions.map(
      ({ label, icon, change }) =>
        html`<button @click=${() => this.change(change)}>
          <ha-icon .icon=${icon}></ha-icon>${t(hass, label)}
        </button>`,
    )}`;
  }

  private dashboard(hass: HomeAssistant, { dashboard }: Values): FullHouseConfig {
    const own = isRecord(dashboard) ? (dashboard as unknown as FullHouseConfig) : undefined;
    return configFor(own, shownDashboard(hass)) ?? EMPTY_CONFIG;
  }

  /** The rooms as the card itself finds them. */
  private home(hass: HomeAssistant, config: Values): Home {
    return homeOf(hass, this.dashboard(hass, config));
  }

  /** Only the fields that differ are handed on: the others may show a value in another spelling. */
  private form(
    hass: HomeAssistant,
    description: CardDescription,
    fields: CardField[],
    data: Values,
  ): TemplateResult {
    const text = (name: string, kind: "label" | "helper"): string | undefined => {
      const key = fields.find((field) => field.name === name)?.[kind];
      return key && t(hass, key);
    };
    return html`<ha-form
      .hass=${hass}
      .data=${data}
      .schema=${fields.map(({ name, selector, required, context }) => ({
        name,
        selector,
        required,
        context,
      }))}
      .computeLabel=${({ name }: CardField) => text(name, "label") ?? name}
      .computeHelper=${({ name }: CardField) => text(name, "helper")}
      @value-changed=${(event: CustomEvent<{ value: Values }>) => {
        event.stopPropagation();
        const { value } = event.detail;
        const changed = fields
          .map(({ name }) => name)
          .filter((name) => JSON.stringify(value[name]) !== JSON.stringify(data[name]))
          .map((name) => [name, value[name]]);
        if (changed.length === 0) return;
        const values: Values = Object.fromEntries(changed);
        this.change(description.fromForm?.(hass, values, this.draft!) ?? values);
      }}
    ></ha-form>`;
  }

  private change(values: Values): void {
    const { hass, description } = this;
    if (!hass || !description) return;
    const draft = { ...this.draft, ...values };
    this.draft = draft;
    const config = cleanConfig(draft);
    const [home, dashboard] = [this.home(hass, draft), this.dashboard(hass, draft)];
    for (const { name, required } of description.fields(hass, draft, home, dashboard)) {
      // A card refuses to do without a required list, but shows an empty one.
      if (required && Array.isArray(draft[name])) config[name] ??= [];
    }
    const known = JSON.stringify(config);
    if (known === this.known) return;
    this.known = known;
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }),
    );
  }
}

export function cardEditor(description: CardDescription): CardEditor {
  const element = document.createElement("fh-card-editor") as CardEditor;
  element.description = description;
  return element;
}
