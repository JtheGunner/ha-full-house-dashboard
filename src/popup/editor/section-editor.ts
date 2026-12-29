import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { entityIdOf, type CustomSection } from "../../core/config";
import { t, type LocaleKey } from "../../core/i18n";
import type { HomeAssistant, LovelaceCardConfig } from "../../core/types";
import { editorStyles } from "./editor-styles";
import { loadEditorElements } from "./ha-elements";

const ENTITIES_SCHEMA = [{ name: "entities", selector: { entity: { multiple: true } } }];

/** Whether a section has nothing to show yet. */
export function isEmptySection(section: CustomSection): boolean {
  if (section.type === "text") return section.text.trim() === "";
  return (section.type === "cards" ? section.cards : section.entities).length === 0;
}

/** Title and content of one section the user has added. */
export class SectionEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    section: { attribute: false },
    hasForm: { state: true },
    entityLines: { state: true },
  };

  static override styles = [
    editorStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare section: CustomSection | undefined;
  /** Whether Home Assistant's entity picker is there; unknown while it loads. */
  declare hasForm: boolean | undefined;
  /** What was typed, line breaks included. */
  declare entityLines: string | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    void loadEditorElements().then(({ form }) => (this.hasForm = form));
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, section } = this;
    if (!hass || !section) return nothing;
    return html`<label>
        ${t(hass, "heading_optional")}
        <input
          .value=${section.title ?? ""}
          @input=${(event: Event) => this.changeTitle((event.target as HTMLInputElement).value)}
        />
      </label>
      ${this.content(hass, section)}`;
  }

  private content(hass: HomeAssistant, section: CustomSection): TemplateResult {
    if (section.type === "text")
      return html`<label>
        ${t(hass, "text")}
        <textarea
          .value=${section.text}
          @input=${(event: Event) =>
            this.change({ ...section, text: (event.target as HTMLTextAreaElement).value })}
        ></textarea>
      </label>`;
    if (section.type === "cards")
      return html`<fh-cards-editor
        .hass=${hass}
        .cards=${section.cards}
        @fh-cards-changed=${(
          event: CustomEvent<{ cards: LovelaceCardConfig[]; isValid: boolean }>,
        ) => this.change({ ...section, cards: event.detail.cards }, event.detail.isValid)}
      ></fh-cards-editor>`;
    if (this.hasForm === undefined) return html`<p class="note">${t(hass, "loading")}</p>`;
    const entities = section.entities.map(entityIdOf);
    if (this.hasForm)
      return html`<ha-form
        .hass=${hass}
        .data=${{ entities }}
        .schema=${ENTITIES_SCHEMA}
        .computeLabel=${(field: { name: LocaleKey }) => t(hass, field.name)}
        @value-changed=${(event: CustomEvent<{ value: { entities?: string[] } }>) => {
          event.stopPropagation();
          this.change({ ...section, entities: event.detail.value.entities ?? [] });
        }}
      ></ha-form>`;
    return html`<label>
      ${t(hass, "entities_by_line")}
      <textarea
        .value=${this.entityLines ?? entities.join("\n")}
        @input=${(event: Event) => {
          this.entityLines = (event.target as HTMLTextAreaElement).value;
          this.change({ ...section, entities: this.entityLines.split(/\s+/).filter(Boolean) });
        }}
      ></textarea>
    </label>`;
  }

  private isValid = true;

  private changeTitle(title: string): void {
    const next = { ...this.section! };
    if (title.trim() === "") delete next.title;
    else next.title = title;
    this.change(next);
  }

  private change(section: CustomSection, isValid = this.isValid): void {
    this.isValid = isValid;
    this.section = section;
    this.dispatchEvent(new CustomEvent("fh-section-changed", { detail: { section, isValid } }));
  }
}
