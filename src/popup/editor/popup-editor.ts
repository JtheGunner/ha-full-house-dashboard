import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { CustomSection, FullHouseConfig, PopupsConfig, PopupSection } from "../../core/config";
import { SaveError, savePopups } from "../../core/dashboard-store";
import { t, type LocaleKey } from "../../core/i18n";
import {
  applySections,
  availableSections,
  currentSections,
  draftOf,
  inheritedSections,
  moveItem,
  otherOwnPopups,
  visibleSections,
  type DraftItem,
  type EditScope,
} from "../../core/popup-edit";
import { domainOf } from "../../core/state";
import type { HomeAssistant } from "../../core/types";
import { toYaml } from "../../core/yaml";
import { hasControls } from "../controls";
import { editorStyles } from "./editor-styles";
import { isEmptySection } from "./section-editor";

const BUILT_IN_LABELS = {
  controls: "controls",
  members: "single_lights",
  history: "history",
  device: "also_on_device",
} as const satisfies Record<string, LocaleKey>;

const NEW_SECTIONS: { section: CustomSection; icon: string }[] = [
  { section: { type: "text", text: "" }, icon: "mdi:text" },
  { section: { type: "entities", entities: [] }, icon: "mdi:format-list-bulleted" },
  { section: { type: "cards", cards: [] }, icon: "mdi:card-outline" },
];

/** Arranges the content of a popup and saves it in the dashboard, for one device or its kind. */
export class PopupEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    dashboard: { attribute: false },
    entity: { type: String },
    urlPath: { attribute: false },
    scope: { state: true },
    items: { state: true },
    opened: { state: true },
    isDirty: { state: true },
    isAsking: { state: true },
    isSaving: { state: true },
    message: { state: true },
    yaml: { state: true },
    announcement: { state: true },
    draggedKey: { state: true },
  };

  static override styles = [
    editorStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
      }
      fieldset {
        margin: 0;
        padding: 0;
        border: 0;
        display: grid;
        gap: 4px;
      }
      legend {
        padding: 0 0 4px;
        font-size: 14px;
        font-weight: 600;
      }
      fieldset label {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
        font-size: 14px;
        font-weight: 400;
      }
      input[type="radio"] {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0;
        accent-color: var(--fh-accent);
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }
      li {
        padding: 6px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      li.dragged {
        box-shadow: var(--fh-shadow-popup);
      }
      li .row {
        flex-wrap: nowrap;
      }
      .grow {
        font-size: 14px;
        font-weight: 600;
      }
      .hidden .grow {
        font-weight: 400;
        color: var(--fh-text-soft);
      }
      .handle {
        cursor: grab;
        touch-action: none;
      }
      li button {
        background: none;
      }
      fh-section-editor {
        /* Home Assistant's elements inside must not rise above the footer. */
        isolation: isolate;
        padding: 12px 8px 8px;
      }
      .add button {
        flex: 1;
      }
      .footer {
        position: sticky;
        bottom: 0;
        z-index: 1;
        margin: 0 -16px;
        padding: 12px 16px calc(20px + env(safe-area-inset-bottom, 0px));
        background: var(--fh-popup);
        display: grid;
        gap: 10px;
      }
      .footer .row button {
        flex: 1;
      }
      .problem {
        margin: 0;
        font-size: 14px;
        line-height: 1.5;
      }
      pre {
        margin: 0;
        padding: 12px;
        max-height: 220px;
        overflow: auto;
        user-select: all;
        font-size: 13px;
        border-radius: var(--fh-radius-control);
        background: var(--fh-surface);
      }
      .announcement {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare dashboard: FullHouseConfig;
  declare entity: string;
  /** The dashboard to save to; `null` is Home Assistant's default one. */
  declare urlPath: string | null;
  declare scope: EditScope;
  declare items: DraftItem[];
  /** The key of the section whose content is being changed. */
  declare opened: number | undefined;
  declare isDirty: boolean;
  /** Someone wants to leave although there are changes. */
  declare isAsking: boolean;
  declare isSaving: boolean;
  declare message: string;
  declare yaml: string;
  declare announcement: string;
  declare draggedKey: number | undefined;

  constructor() {
    super();
    this.urlPath = null;
    this.scope = "entities";
    this.items = [];
    this.isDirty = false;
    this.isAsking = false;
    this.isSaving = false;
    this.message = "";
    this.yaml = "";
    this.announcement = "";
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopDragging();
    window.removeEventListener("beforeunload", this.onUnload);
  }

  /** Lets the browser ask before a reload or a closed tab drops the changes. */
  private readonly onUnload = (event: Event): void => event.preventDefault();

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity")) this.load();
    if (changed.has("isDirty")) {
      if (this.isDirty) window.addEventListener("beforeunload", this.onUnload);
      else window.removeEventListener("beforeunload", this.onUnload);
    }
    // A change made while saving would be lost when the editor closes.
    if (changed.has("isSaving")) this.inert = this.isSaving;
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    return html`${this.scopes(hass)}
      <ul @keydown=${this.onKey}>
        ${repeat(
          this.items,
          ({ key }) => key,
          (item) => this.item(hass, item),
        )}
      </ul>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
      <div class="row add">
        ${NEW_SECTIONS.map(
          ({ section, icon }) =>
            html`<button data-type=${section.type} @click=${() => this.add(section)}>
              <ha-icon .icon=${icon}></ha-icon>${t(hass, `add_${section.type}`)}
            </button>`,
        )}
      </div>
      <button class="reset" ?disabled=${this.isAutomatic()} @click=${this.reset}>
        <ha-icon icon="mdi:restore"></ha-icon>${t(hass, "reset")}
      </button>
      ${this.footer(hass)}`;
  }

  private scopes(hass: HomeAssistant): TemplateResult {
    const domain = domainOf(this.entity);
    const kind = hass.localize?.(`component.${domain}.entity_component._.name`) || domain;
    const option = (scope: EditScope, label: string): TemplateResult =>
      html`<label>
        <input
          type="radio"
          name="scope"
          .checked=${this.scope === scope}
          @change=${() => this.changeScope(scope)}
        />
        ${label}
      </label>`;
    const others = otherOwnPopups(this.entity, this.dashboard.popups);
    return html`<fieldset>
      <legend>${t(hass, "applies_to")}</legend>
      ${option("entities", t(hass, "only_this_device"))}
      ${option("domains", `${t(hass, "all_of_kind")}: ${kind}`)}
      ${
        this.scope === "domains" && others > 0
          ? html`<p class="note">${t(hass, "others_keep_own")}: ${others}</p>`
          : nothing
      }
    </fieldset>`;
  }

  private item(hass: HomeAssistant, item: DraftItem): TemplateResult {
    const { key, section, isVisible } = item;
    const label = this.label(section);
    const isOpen = this.opened === key;
    const tool = (icon: string, text: LocaleKey, action: () => void, pressed?: boolean) =>
      html`<button
        class="icon"
        aria-label="${t(hass, text)}: ${label}"
        title=${t(hass, text)}
        aria-expanded=${pressed === undefined ? nothing : pressed}
        @click=${action}
      >
        <ha-icon .icon=${icon}></ha-icon>
      </button>`;
    return html`<li
      data-key=${key}
      class="${isVisible ? "" : "hidden"} ${this.draggedKey === key ? "dragged" : ""}"
    >
      <div class="row">
        <button
          class="icon handle"
          aria-label="${t(hass, "move")}: ${label}"
          title=${t(hass, "move")}
          @pointerdown=${(event: PointerEvent) => this.startDragging(event, key)}
        >
          <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
        </button>
        <span class="grow">${label}</span>
        ${
          typeof section === "string"
            ? tool(
                isVisible ? "mdi:eye-outline" : "mdi:eye-off-outline",
                isVisible ? "hide" : "show",
                () => this.change(key, { isVisible: !isVisible }),
              )
            : html`${tool(
                isOpen ? "mdi:chevron-up" : "mdi:pencil-outline",
                "edit",
                () => this.open(isOpen ? undefined : key),
                isOpen,
              )}
              ${tool("mdi:delete-outline", "remove", () => this.removeItem(key))}`
        }
      </div>
      ${
        isOpen && typeof section !== "string"
          ? html`<fh-section-editor
              .hass=${hass}
              .section=${section}
              @fh-section-changed=${(
                event: CustomEvent<{ section: CustomSection; isValid?: boolean }>,
              ) =>
                this.change(key, {
                  section: event.detail.section,
                  isInvalid: event.detail.isValid === false,
                })}
            ></fh-section-editor>`
          : nothing
      }
    </li>`;
  }

  private footer(hass: HomeAssistant): TemplateResult {
    if (this.isAsking)
      return html`<div class="footer" role="alert">
        <p class="problem">${t(hass, "discard_question")}</p>
        <div class="row">
          <button @click=${() => (this.isAsking = false)}>${t(hass, "keep_editing")}</button>
          <button class="discard" @click=${() => this.finish()}>${t(hass, "discard")}</button>
        </div>
      </div>`;
    return html`<div class="footer">
      ${this.message ? html`<p class="problem" role="alert">${this.message}</p>` : nothing}
      ${this.yaml ? html`<pre tabindex="0">${this.yaml}</pre>` : nothing}
      <div class="row">
        <button class="cancel" @click=${this.cancel}>${t(hass, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.isDirty || this.isSaving}
          @click=${() => void this.save()}
        >
          ${t(hass, "save")}
        </button>
      </div>
    </div>`;
  }

  private label(section: PopupSection): string {
    const { hass } = this;
    if (!hass) return "";
    if (typeof section === "string") return t(hass, BUILT_IN_LABELS[section]);
    if (section.title) return section.title;
    if (section.type === "text") return section.text.trim().split("\n")[0] || t(hass, "text");
    if (section.type === "entities") return t(hass, "entities");
    return [t(hass, "cards"), ...section.cards.map(({ type }) => type)].join(" · ");
  }

  private available() {
    return availableSections(this.entity, hasControls(this.entity));
  }

  private load(): void {
    const { popups } = this.dashboard;
    this.items = draftOf(currentSections(this.entity, popups, this.scope), this.available());
    this.opened = undefined;
  }

  /** Before the first change the list shows what applies to the scope; after it, it is kept. */
  private changeScope(scope: EditScope): void {
    this.scope = scope;
    this.message = "";
    this.yaml = "";
    if (!this.isDirty) this.load();
  }

  private setItems(items: DraftItem[]): void {
    this.items = items;
    this.isDirty = true;
    this.message = "";
    this.yaml = "";
  }

  private change(key: number, change: Partial<DraftItem>): void {
    this.setItems(this.items.map((item) => (item.key === key ? { ...item, ...change } : item)));
  }

  /** Opens another section, unless code would be lost that is not valid yet. */
  private open(key: number | undefined): boolean {
    const isBlocked = this.items.some((item) => item.key === this.opened && item.isInvalid);
    if (isBlocked) this.message = this.hass ? t(this.hass, "code_invalid") : "";
    else this.opened = key;
    return !isBlocked;
  }

  private add(section: CustomSection): void {
    const key = Math.max(-1, ...this.items.map((item) => item.key)) + 1;
    if (!this.open(key)) return;
    this.setItems([...this.items, { key, section, isVisible: true }]);
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector(`[data-key="${key}"]`)?.scrollIntoView?.({ block: "nearest" }),
    );
  }

  private removeItem(key: number): void {
    this.setItems(this.items.filter((item) => item.key !== key));
  }

  private automatic(): DraftItem[] {
    return draftOf(
      inheritedSections(this.entity, this.dashboard.popups, this.scope),
      this.available(),
    );
  }

  private isAutomatic(): boolean {
    const sections = (items: DraftItem[]): string => JSON.stringify(visibleSections(items));
    return sections(this.items) === sections(this.automatic());
  }

  private reset(): void {
    this.setItems(this.automatic());
    this.opened = undefined;
  }

  private move(key: number, to: number): void {
    const from = this.items.findIndex((item) => item.key === key);
    const target = Math.min(this.items.length - 1, Math.max(0, to));
    if (from === target) return;
    this.setItems(moveItem(this.items, from, target));
    this.announcement = `${this.label(this.items[target]!.section)}: ${target + 1} / ${this.items.length}`;
  }

  private onKey(event: KeyboardEvent): void {
    const handle = event.target as HTMLElement;
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (step === undefined || !handle.classList.contains("handle")) return;
    event.preventDefault();
    const key = Number(handle.closest("li")?.dataset.key);
    this.move(key, this.items.findIndex((item) => item.key === key) + step);
    void this.updateComplete.then(() => handle.focus());
  }

  private startDragging(event: PointerEvent, key: number): void {
    if (event.button !== 0) return;
    this.draggedKey = key;
    window.addEventListener("pointermove", this.onDrag);
    window.addEventListener("pointerup", this.stopDragging);
    window.addEventListener("pointercancel", this.stopDragging);
  }

  /** On the window, because the dragged row changes its place in the page on the way. */
  private readonly onDrag = (event: PointerEvent): void => {
    if (this.draggedKey === undefined) return;
    const others = [...this.renderRoot.querySelectorAll<HTMLElement>("li")].filter(
      (row) => Number(row.dataset.key) !== this.draggedKey,
    );
    const above = others.filter((row) => {
      const { top, height } = row.getBoundingClientRect();
      return top + height / 2 < event.clientY;
    });
    this.move(this.draggedKey, above.length);
  };

  private readonly stopDragging = (): void => {
    this.draggedKey = undefined;
    window.removeEventListener("pointermove", this.onDrag);
    window.removeEventListener("pointerup", this.stopDragging);
    window.removeEventListener("pointercancel", this.stopDragging);
  };

  private async save(): Promise<void> {
    const { hass } = this;
    if (!hass || this.isSaving) return;
    if (!this.open(this.opened)) return;
    const empty = this.items.find(
      ({ section }) => typeof section !== "string" && isEmptySection(section),
    );
    if (empty) {
      this.opened = empty.key;
      this.message = t(hass, "section_empty");
      return;
    }
    const sections = visibleSections(this.items);
    const change = (popups: PopupsConfig | undefined): PopupsConfig | undefined =>
      applySections(popups, this.entity, this.scope, sections, this.available());
    this.isSaving = true;
    try {
      this.finish(await savePopups(hass, this.urlPath, change));
    } catch (error) {
      const isYaml = error instanceof SaveError && error.reason === "yaml";
      const details = error instanceof Error ? error.message : String(error);
      this.message = isYaml ? t(hass, "yaml_dashboard") : `${t(hass, "save_failed")}: ${details}`;
      if (isYaml) this.yaml = toYaml({ popups: change(this.dashboard.popups) ?? {} });
    } finally {
      this.isSaving = false;
    }
  }

  private cancel(): void {
    if (this.isDirty) this.isAsking = true;
    else this.finish();
  }

  private finish(dashboard?: FullHouseConfig): void {
    this.isDirty = false;
    this.isAsking = false;
    this.dispatchEvent(new CustomEvent("fh-editor-close", { detail: { dashboard } }));
  }
}
