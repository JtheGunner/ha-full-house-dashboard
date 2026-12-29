import { css, html, nothing, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { homeOf, EMPTY_CONFIG } from "../cards/base-card";
import { entityIdOf, resolvePopup, type FullHouseConfig, type PopupSection } from "../core/config";
import { deviceEntities } from "../core/home-model";
import { t } from "../core/i18n";
import { friendlyName } from "../core/names";
import { colorOf, domainOf, isActive, lookOf, stateText } from "../core/state";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import { currentUrlPath } from "../core/dashboard-store";
import { BackButton } from "./back-button";
import { controlsFor } from "./controls";
import type { PopupTarget } from "./controller";
import type { PopupEditor } from "./editor/popup-editor";

const MAX_DEVICE_ENTITIES = 12;

/** The one popup of the dashboard. Its frame is the same for every content, also for your own. */
export class FullHousePopup extends LitElement {
  static override properties = {
    hass: { attribute: false },
    stack: { state: true },
    isEditing: { state: true },
  };

  static override styles = css`
    dialog {
      width: min(560px, calc(100vw - 32px));
      max-width: none;
      max-height: min(860px, calc(100dvh - 48px));
      padding: 0;
      border: 0;
      border-radius: var(--fh-radius-popup);
      color: var(--fh-text);
      background: var(--fh-background);
      box-shadow: var(--fh-shadow-popup);
      overflow: hidden;
      font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
      animation: appear 0.18s ease-out;
    }
    dialog::backdrop {
      background: var(--fh-backdrop);
    }
    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(16px);
      }
    }
    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 16px 12px;
    }
    .circle {
      display: grid;
      place-items: center;
      flex: none;
      width: 46px;
      height: 46px;
      border-radius: 50%;
      --mdc-icon-size: 23px;
      color: rgba(var(--fh-ink), 0.45);
      background: rgba(var(--fh-ink), 0.06);
    }
    .circle.active {
      color: rgb(var(--color));
      background: rgba(var(--color), 0.2);
    }
    .titles {
      flex: 1;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 18px;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }
    /* Focused by the popup itself when its content changes; it is no control. */
    h2:focus {
      outline: none;
    }
    .label {
      font-size: 13px;
      color: var(--fh-text-soft);
    }
    .tool,
    .wide {
      font: inherit;
      color: inherit;
      border: 0;
      cursor: pointer;
      background: rgba(var(--fh-ink), 0.06);
    }
    .tool {
      display: grid;
      place-items: center;
      flex: none;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      --mdc-icon-size: 20px;
    }
    .wide {
      min-height: 48px;
      border-radius: var(--fh-radius-control);
      font-size: 14px;
      font-weight: 600;
    }
    .edit {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: var(--fh-text-soft);
      background: none;
      --mdc-icon-size: 18px;
    }
    @media (hover: hover) {
      .tool:hover,
      .wide:hover {
        background: rgba(var(--fh-ink), 0.12);
      }
    }
    button:focus-visible {
      outline: 2px solid rgb(var(--fh-blue));
      outline-offset: 2px;
    }
    .body {
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 4px 16px 20px;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 20px;
    }
    section {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
    }
    h3 {
      margin: 0 4px;
      font-size: 14px;
      font-weight: 600;
    }
    .text {
      padding: 14px 16px;
      border-radius: var(--fh-radius);
      background: var(--fh-surface);
      box-shadow: var(--fh-shadow);
      font-size: 14px;
      line-height: 1.5;
      white-space: pre-line;
    }
    @media (max-width: 600px) {
      dialog {
        width: 100vw;
        max-height: calc(100dvh - 24px);
        margin: auto 0 0;
        border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
      }
      .body {
        padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      }
    }
    /* The buttons of the editor stick to the bottom edge and bring their own space. */
    .body.editing {
      padding-bottom: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      dialog[open] {
        animation: none;
      }
    }
  `;

  declare hass: HomeAssistant | undefined;
  declare stack: PopupTarget[];
  declare isEditing: boolean;

  private dashboard: FullHouseConfig = EMPTY_CONFIG;
  private readonly backButton = new BackButton(() => this.goBack());
  private path = "";
  /** Where to save, even if the page behind the popup changes. */
  private urlPath: string | null = null;
  /** Whether the popup closes the dialog itself; any other close is only a request. */
  private isClosing = false;

  constructor() {
    super();
    this.stack = [];
    this.isEditing = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.path = window.location.pathname;
    this.urlPath = currentUrlPath();
    window.addEventListener("location-changed", this.onNavigate);
    void this.backButton.enter();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("location-changed", this.onNavigate);
    void this.backButton.leave();
  }

  open(dashboard: FullHouseConfig, target: PopupTarget): void {
    this.dashboard = dashboard;
    this.stack = [...this.stack, target];
  }

  close(): void {
    this.isClosing = true;
    this.renderRoot.querySelector("dialog")?.close();
  }

  /** A card inside the popup has opened another page. */
  private readonly onNavigate = (): void => {
    if (window.location.pathname === this.path) return;
    if (this.canLeaveEditor()) this.close();
    else this.backButton.mark();
  };

  /** One level up: out of the editor, to the popup before, or out of the popup. */
  private goBack(): void {
    if (!this.canLeaveEditor()) this.backButton.mark();
    else if (this.isEditing || this.stack.length > 1) {
      if (this.isEditing) this.isEditing = false;
      else this.stack = this.stack.slice(0, -1);
      this.backButton.mark();
    } else this.close();
  }

  /** Escape, and on Android the back gesture, which reaches an open dialog this way. */
  private onCancel(event: Event): void {
    if (event.target !== event.currentTarget) return;
    if (!this.isEditing && this.stack.length === 1) return;
    event.preventDefault();
    this.goBack();
  }

  private requestClose(): void {
    if (this.canLeaveEditor()) this.close();
  }

  /** Asks in the editor first when changes would be lost. */
  private canLeaveEditor(): boolean {
    const editor = this.renderRoot.querySelector<PopupEditor>("fh-popup-editor");
    if (!editor?.isDirty) return true;
    editor.isAsking = true;
    return false;
  }

  protected override updated(changed: PropertyValues): void {
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog && !dialog.open) dialog.showModal();
    if (!changed.has("stack") && !changed.has("isEditing")) return;
    this.renderRoot.querySelector(".body")?.scrollTo({ top: 0 });
    this.renderRoot.querySelector("h2")?.focus();
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const target = this.stack[this.stack.length - 1];
    if (!hass || !target) return nothing;
    return html`<dialog
      aria-labelledby="title"
      @close=${this.onClose}
      @cancel=${this.onCancel}
      @click=${(event: Event) => {
        // While editing, a drag may end beside the popup.
        if (event.target === event.currentTarget && !this.isEditing) this.close();
      }}
    >
      ${"entityId" in target ? this.entity(hass, target.entityId) : this.list(hass, target)}
    </dialog>`;
  }

  private onClose(event: Event): void {
    if (event.target !== event.currentTarget) return;
    // The browser lets us prevent a close by Escape or the back gesture only once in a while.
    if (!this.isClosing && (this.isEditing || this.stack.length > 1)) {
      (event.currentTarget as HTMLDialogElement).showModal();
      this.renderRoot.querySelector("h2")?.focus();
      this.goBack();
      return;
    }
    this.stack = [];
    this.isEditing = false;
    this.remove();
  }

  private header(
    hass: HomeAssistant,
    title: string,
    label: string,
    circle: TemplateResult,
    entityId?: string,
  ): TemplateResult {
    return html`<header>
      ${
        this.stack.length > 1 || this.isEditing
          ? html`<button class="tool" aria-label=${t(hass, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>`
          : nothing
      }
      ${circle}
      <div class="titles">
        <h2 id="title" tabindex="-1">${title}</h2>
        <div class="label">${label}</div>
      </div>
      ${
        entityId && !this.isEditing
          ? html`<button
              class="tool"
              aria-label=${t(hass, "more")}
              title=${t(hass, "more")}
              @click=${() => void this.showDetails(entityId)}
            >
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>`
          : nothing
      }
      <button class="tool" aria-label=${t(hass, "close")} @click=${this.requestClose}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    </header>`;
  }

  /** Home Assistant's own dialog; it opens from the page, because this popup is gone by then. */
  private async showDetails(entityId: string): Promise<void> {
    const root = document.querySelector("home-assistant");
    this.close();
    await this.backButton.leave();
    root?.dispatchEvent(
      new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }),
    );
  }

  private list(
    hass: HomeAssistant,
    target: Extract<PopupTarget, { entities: string[] }>,
  ): TemplateResult {
    const circle = html`<span class="circle"><ha-icon .icon=${target.icon}></ha-icon></span>`;
    return html`${this.header(hass, target.title, String(target.entities.length), circle)}
      <div class="body">
        <section>${this.entityCards(target.entities, true)}</section>
        ${
          target.allOff
            ? html`<button
                class="wide"
                @click=${() => {
                  void hass.callService("light", "turn_off", { entity_id: target.entities });
                  this.close();
                }}
              >
                ${t(hass, "all_lights_off")}
              </button>`
            : nothing
        }
      </div>`;
  }

  private entity(hass: HomeAssistant, entityId: string): TemplateResult {
    const state = hass.states[entityId];
    const popup = resolvePopup(entityId, this.dashboard.popups);
    const circle = html`<span
      class="circle ${isActive(state) ? "active" : ""}"
      style="--color:${colorOf(state)}"
    >
      <ha-icon .icon=${popup.icon ?? lookOf(state).icon}></ha-icon>
    </span>`;
    const title = popup.title ?? friendlyName(state, entityId);
    return html`${this.header(hass, title, stateText(hass, state), circle, entityId)}
    ${keyed(
      entityId,
      html`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(entityId) : this.content(hass, entityId, popup.sections)}
      </div>`,
    )}`;
  }

  private content(hass: HomeAssistant, entityId: string, sections: PopupSection[]): TemplateResult {
    return html`${sections.map((section) => this.section(hass, entityId, section))}
    ${
      hass.user?.is_admin
        ? html`<button class="wide edit" @click=${() => (this.isEditing = true)}>
            <ha-icon icon="mdi:tune-variant"></ha-icon>${t(hass, "edit_popup")}
          </button>`
        : nothing
    }`;
  }

  private editor(entityId: string): TemplateResult {
    return html`<fh-popup-editor
      .hass=${this.hass}
      .dashboard=${this.dashboard}
      .entity=${entityId}
      .urlPath=${this.urlPath}
      @fh-editor-close=${(event: CustomEvent<{ dashboard?: FullHouseConfig }>) => {
        this.dashboard = event.detail.dashboard ?? this.dashboard;
        this.isEditing = false;
      }}
    ></fh-popup-editor>`;
  }

  private section(
    hass: HomeAssistant,
    entityId: string,
    section: PopupSection,
  ): TemplateResult | typeof nothing {
    if (section === "controls") return this.controls(hass, entityId);
    if (section === "members") {
      const members = homeOf(hass, this.dashboard).rooms.flatMap(
        (room) => room.lightMembers[entityId] ?? [],
      );
      return members.length === 0
        ? nothing
        : this.block(t(hass, "single_lights"), this.entityCards(members));
    }
    if (section === "history")
      return this.block(
        t(hass, "history"),
        this.card({ type: "history-graph", hours_to_show: 24, entities: [entityId] }),
      );
    if (section === "device") {
      const others = deviceEntities(hass, entityId, this.dashboard.hide).slice(
        0,
        MAX_DEVICE_ENTITIES,
      );
      // Home Assistant's own row would unlock with one tap; our card leads to the popup, which asks.
      const locks = others.filter((id) => domainOf(id) === "lock");
      const rows = others.filter((id) => domainOf(id) !== "lock");
      return others.length === 0
        ? nothing
        : this.block(
            t(hass, "also_on_device"),
            html`${this.entityCards(locks)}
            ${
              rows.length > 0
                ? this.card({ type: "entities", entities: rows, show_header_toggle: false })
                : nothing
            }`,
          );
    }
    if (section.type === "cards")
      return this.block(
        section.title,
        section.cards.map((config) => this.card(config)),
      );
    if (section.type === "entities")
      return this.block(section.title, this.entityCards(section.entities.map(entityIdOf), true));
    return this.block(section.title, html`<div class="text">${section.text}</div>`);
  }

  private controls(hass: HomeAssistant, entityId: string): TemplateResult | typeof nothing {
    if (domainOf(entityId) === "weather")
      return this.block(
        undefined,
        this.card({ type: "weather-forecast", entity: entityId, forecast_type: "daily" }),
      );
    const controls = controlsFor(hass, entityId);
    return controls === nothing ? nothing : this.block(undefined, controls);
  }

  private block(title: string | undefined, content: unknown): TemplateResult {
    return html`<section>${title ? html`<h3>${title}</h3>` : nothing}${content}</section>`;
  }

  private card(config: LovelaceCardConfig): TemplateResult {
    return html`<fh-embedded-card .hass=${this.hass} .config=${config}></fh-embedded-card>`;
  }

  private entityCards(entities: string[], fullName = false): TemplateResult[] {
    return entities.map(
      (entity) =>
        html`<fh-entity-card
          .hass=${this.hass}
          .config=${{ type: "", entity, full_name: fullName, dashboard: this.dashboard }}
        ></fh-entity-card>`,
    );
  }
}
