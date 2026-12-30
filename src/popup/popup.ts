import { css, html, nothing, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { accentStyle, deviceColor, machineColor } from "../core/accent";
import { KINDS, modeOf, styleOf } from "../core/tokens";
import { discoveryFor, homeOf, EMPTY_CONFIG } from "../cards/base-card";
import { deviceList, deviceListStyles } from "../cards/device-list";
import { deviceSwitch } from "../components/switch";
import { entityIdOf, resolvePopup, type FullHouseConfig, type PopupSection } from "../core/config";
import { presetOf } from "../core/device-preset";
import { machineFor } from "../core/discovery/discovery";
import type { Rated } from "../core/discovery/rating";
import { deviceEntities, roomOf } from "../core/home-model";
import { t } from "../core/i18n";
import { friendlyName, nameInRoom, nameOfDevice, nameOnDevice } from "../core/names";
import { inUpkeep, partLevels, readingsOf } from "../core/preset";
import { SOLID_SURFACES } from "../core/surfaces";
import { domainOf, isActive, isUnavailable, lookOf, stateText } from "../core/state";
import { iconOfParts } from "../core/topics/household";
import { isBusy, machineOf } from "../core/topics/machine";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import { hasDuePart, partsOnlyOf, upkeepOf, type Upkeep } from "../core/upkeep";
import { currentUrlPath } from "../core/dashboard-store";
import { onDashboardAnswer, shownDashboard } from "../core/shown-dashboard";
import { BackButton } from "./back-button";
import { controlsFor, withNeededControls, withUpkeep } from "./controls";
import type { PopupTarget } from "./controller";
import type { PopupEditor } from "./editor/popup-editor";

const MAX_DEVICE_ENTITIES = 12;
/** A style whose cards are as solid as the popup. */
const SOLID_STYLE = "lamplight";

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
      ${SOLID_SURFACES}
      color: var(--fh-text);
      background: var(--fh-popup);
      box-shadow: var(--fh-shadow-popup);
      overflow: hidden;
      /* The upper edge is fixed: whatever changes below, the switch stays under the finger. */
      margin: max(24px, calc((100dvh - 860px) / 2)) auto auto;
      font-family: var(--fh-font);
      font-variant-numeric: tabular-nums;
      -webkit-font-smoothing: antialiased;
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
      animation: appear 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    dialog::backdrop {
      background: var(--fh-backdrop);
      animation: dim 0.24s ease-out;
    }
    @keyframes appear {
      from {
        opacity: 0;
        transform: translateY(16px) scale(0.97);
      }
    }
    @keyframes slide-in {
      from {
        transform: translateY(100%);
      }
    }
    @keyframes dim {
      from {
        opacity: 0;
      }
    }
    header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 18px 14px;
    }
    .circle {
      display: grid;
      place-items: center;
      flex: none;
      width: 48px;
      height: 48px;
      border-radius: var(--fh-radius-icon);
      --mdc-icon-size: 24px;
      color: var(--fh-text-soft);
      background: var(--fh-control);
      transition: color 0.2s;
    }
    .circle.active {
      color: var(--fh-on-accent);
      background: var(--fh-icon-on);
    }
    .titles {
      flex: 1;
      min-width: 0;
    }
    h2 {
      margin: 0;
      font-size: 19px;
      font-weight: 600;
      letter-spacing: -0.01em;
      line-height: 1.25;
      overflow-wrap: anywhere;
    }
    /* Focused by the popup itself when its content changes; it is no control. */
    h2:focus {
      outline: none;
    }
    .label {
      font-size: 14px;
      text-wrap: balance;
      color: var(--fh-text-soft);
    }
    /* Where a tap switches the device, its state changes and must not add a line. */
    .titles:is(.steady, :has(+ fh-switch)) .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tool,
    .wide {
      font: inherit;
      color: inherit;
      border: 0;
      cursor: pointer;
      background: var(--fh-control);
    }
    .tool {
      display: grid;
      place-items: center;
      flex: none;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      --mdc-icon-size: 20px;
    }
    .wide {
      min-height: 48px;
      border-radius: var(--fh-radius-control);
      font-size: 14px;
      font-weight: 600;
    }
    .foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0 8px;
    }
    .quiet {
      padding: 0 12px;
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
        background: color-mix(in srgb, var(--fh-text) 8%, var(--fh-control));
      }
    }
    button:focus-visible {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 2px;
    }
    .body {
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 2px 18px 24px;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 20px;
    }
    section {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
    section:has(> [hidden]:last-child) {
      display: none;
    }
    /* Its height is not known yet; what follows would jump from under a finger. */
    section:has(> [loading]) ~ * {
      visibility: hidden;
    }
    h3 {
      margin: 0 2px;
      font-size: 17px;
      font-weight: 600;
    }
    .text {
      padding: 16px 18px;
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
        height: calc(100dvh - 24px);
        max-height: none;
        margin: 24px 0 0;
        border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
      }
      dialog[open] {
        animation: slide-in 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .body {
        flex: 1;
        align-content: start;
        padding-bottom: calc(20px + env(safe-area-inset-bottom, 0px));
      }
    }
    /* The buttons of the editor stick to the bottom edge and bring their own space. */
    .body.editing {
      padding-bottom: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        transition: none !important;
      }
      dialog[open],
      dialog::backdrop {
        animation: none;
      }
    }
    ${deviceListStyles}
  `;

  declare hass: HomeAssistant | undefined;
  declare stack: PopupTarget[];
  declare isEditing: boolean;

  private dashboard: FullHouseConfig = EMPTY_CONFIG;
  private readonly backButton = new BackButton(() => this.goBack());
  private path = "";
  /** Where to save, even if the page behind the popup changes. */
  private urlPath: string | null = null;
  private stopListening: (() => void) | undefined;
  /** The readings each device had when it was opened; their rows stay when one drops out. */
  private readonly readings = new Map<string, string[]>();
  /**
   * Whether a part was due when the popup of the device was opened. Then its upkeep is shown whatever
   * sections were saved, and it stays when the part is reset.
   */
  private readonly wasDue = new Map<string, boolean>();
  /** The devices whose upkeep has had lines; its heading stays when their sensors drop out. */
  private readonly withLines = new Set<string>();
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
    this.stopListening = onDashboardAnswer(() => this.requestUpdate());
    window.addEventListener("location-changed", this.onNavigate);
    void this.backButton.enter();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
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
      style=${this.accent(hass, target)}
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

  /** The colour the card of the device has; the popup is solid, so all styles need the same contrast. */
  private accent(hass: HomeAssistant, target: PopupTarget): string {
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    if (style === "focus") return "";
    if (!("entityId" in target))
      return accentStyle(target.kind && KINDS[target.kind][mode], SOLID_STYLE, mode);
    const room = roomOf(hass, homeOf(hass, this.dashboard), target.entityId);
    const state = hass.states[target.entityId];
    const machine = this.machine(hass, target.entityId);
    const color = machine
      ? machineColor(machineOf(hass, machine, new Date()), state, style, mode, room)
      : deviceColor(state, style, mode, room);
    return accentStyle(color, SOLID_STYLE, mode);
  }

  private machine(hass: HomeAssistant, entityId: string): Rated | undefined {
    return machineFor(discoveryFor(hass, this.dashboard), entityId);
  }

  private upkeep(hass: HomeAssistant, entityId: string): Upkeep | undefined {
    return upkeepOf(hass, this.dashboard, discoveryFor(hass, this.dashboard), entityId);
  }

  /** A vacuum of whose parts nothing is known has no lines, so it needs no heading either. */
  private hasUpkeepLines(hass: HomeAssistant, entityId: string): boolean {
    const upkeep = this.upkeep(hass, entityId);
    if (!upkeep) return false;
    if (upkeep.keepsUnknownParts || partLevels(hass, upkeep).length > 0)
      this.withLines.add(entityId);
    return this.withLines.has(entityId);
  }

  private sections(hass: HomeAssistant, entityId: string, saved: PopupSection[]): PopupSection[] {
    const sections = withNeededControls(hass, entityId, this.dashboard, saved);
    const isDue =
      this.wasDue.get(entityId) ??
      hasDuePart(hass, this.dashboard, discoveryFor(hass, this.dashboard), entityId);
    this.wasDue.set(entityId, isDue);
    return isDue ? withUpkeep(sections) : sections;
  }

  /** Whether a switch probably gives a machine its power; its controls ask before they cut it off. */
  private isSocket(hass: HomeAssistant, entityId: string): boolean {
    return discoveryFor(hass, this.dashboard).sockets.has(entityId);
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
    const isSocket = entityId !== undefined && this.isSocket(hass, entityId);
    // Their state changes while the popup is open, and must not move what is below.
    const isSteady = isSocket || (entityId !== undefined && !!this.machine(hass, entityId));
    const toggle =
      entityId && !isSocket && !this.isEditing
        ? deviceSwitch(hass, hass.states[entityId], title)
        : nothing;
    return html`<header>
      ${
        this.stack.length > 1 || this.isEditing
          ? html`<button class="tool" aria-label=${t(hass, "back")} @click=${this.goBack}>
              <ha-icon icon="mdi:arrow-left"></ha-icon>
            </button>`
          : nothing
      }
      ${circle}
      <div class="titles ${isSteady ? "steady" : ""}">
        <h2 id="title" tabindex="-1">${title}</h2>
        <div class="label">${label}</div>
      </div>
      ${toggle}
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
    const isColored = target.kind !== undefined && styleOf(this.dashboard) !== "focus";
    const circle = html`<span class="circle ${isColored ? "active" : ""}">
      <ha-icon .icon=${target.icon}></ha-icon>
    </span>`;
    return html`${this.header(hass, target.title, String(target.entities.length), circle)}
      <div class="body">
        ${
          target.groups
            ? target.groups.map(({ title, entities }) =>
                this.block(title, this.entityCards(entities)),
              )
            : html`<section>${this.entityCards(target.entities, true)}</section>`
        }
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
    const machine = this.machine(hass, entityId);
    const now = new Date();
    const view = machine && machineOf(hass, machine, now);
    const partsOnly = partsOnlyOf(discoveryFor(hass, this.dashboard), entityId);
    const isOn = machine ? isBusy(hass, machine, now) : !partsOnly && isActive(state);
    const icon = partsOnly ? iconOfParts(state) : (view ?? lookOf(state)).icon;
    const circle = html`<span class="circle ${isOn ? "active" : ""}">
      <ha-icon .icon=${popup.icon ?? icon}></ha-icon>
    </span>`;
    const room = roomOf(hass, homeOf(hass, this.dashboard), entityId)?.name;
    const name = partsOnly
      ? nameOfDevice(hass, entityId)
      : (view?.name ?? friendlyName(state, entityId));
    const title = popup.title ?? nameInRoom(name, room);
    // The level of one part says nothing about the device.
    const stateId = partsOnly ? partsOnly.state : entityId;
    const stated = stateId && stateText(hass, hass.states[stateId]);
    const label = [room, stated].filter(Boolean).join(" · ");
    const sections = this.sections(hass, entityId, popup.sections);
    return html`${this.header(hass, title, label, circle, entityId)}
    ${keyed(
      entityId,
      html`<div class="body ${this.isEditing ? "editing" : ""}">
        ${this.isEditing ? this.editor(entityId) : this.content(hass, entityId, sections)}
      </div>`,
    )}`;
  }

  private content(hass: HomeAssistant, entityId: string, sections: PopupSection[]): TemplateResult {
    return html`${sections.map((section) => this.section(hass, entityId, section, sections))}
      <div class="foot">
        ${
          hass.user?.is_admin && this.canSavePopups(hass)
            ? html`<button class="wide quiet edit" @click=${() => (this.isEditing = true)}>
                <ha-icon icon="mdi:tune-variant"></ha-icon>${t(hass, "edit_popup")}
              </button>`
            : nothing
        }
        <button class="wide quiet details" @click=${() => void this.showDetails(entityId)}>
          <ha-icon icon="mdi:information-outline"></ha-icon>${t(hass, "more")}
        </button>
      </div>`;
  }

  /** Offered until the dashboard is known to be one that does not take them. */
  private canSavePopups(hass: HomeAssistant): boolean {
    const shown = shownDashboard(hass, this.urlPath);
    return typeof shown !== "object" || shown.canSavePopups;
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
    all: PopupSection[],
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
    if (section === "upkeep")
      return this.hasUpkeepLines(hass, entityId)
        ? this.block(
            t(hass, "upkeep"),
            html`<fh-upkeep-controls
              .hass=${hass}
              .entity=${entityId}
              .dashboard=${this.dashboard}
            ></fh-upkeep-controls>`,
          )
        : nothing;
    if (section === "history") {
      const isOfPart = partsOnlyOf(discoveryFor(hass, this.dashboard), entityId);
      const title = [t(hass, "history"), isOfPart && nameOnDevice(hass, entityId)];
      return this.block(
        title.filter(Boolean).join(" · "),
        this.card({ type: "history-graph", hours_to_show: 24, entities: [entityId] }),
      );
    }
    if (section === "device") {
      const others = this.others(hass, entityId, all);
      const isKnown = presetOf(hass, entityId, this.dashboard.hide) !== undefined;
      // Home Assistant's own row would unlock, or switch a machine off, with one tap; our card leads
      // to the popup, which asks.
      const asks = (id: string): boolean => domainOf(id) === "lock" || this.isSocket(hass, id);
      const guarded = others.filter(asks);
      const rows = others.filter((id) => !asks(id));
      return others.length === 0
        ? nothing
        : this.block(
            t(hass, "also_on_device"),
            html`${this.entityCards(guarded)}
            ${
              rows.length > 0
                ? this.card({
                    type: "entities",
                    entities: isKnown
                      ? rows.map((entity) => ({ entity, name: nameOnDevice(hass, entity) }))
                      : rows,
                    show_header_toggle: false,
                  })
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

  /** What else the device offers: the readings that matter if they are known, else the first ones. */
  private others(hass: HomeAssistant, entityId: string, sections: PopupSection[]): string[] {
    const { hide } = this.dashboard;
    const preset = presetOf(hass, entityId, hide);
    const upkeep = this.upkeep(hass, entityId);
    const hasControls = sections.includes("controls");
    const hasUpkeep = sections.includes("upkeep");
    const readings = hasControls && hasUpkeep ? readingsOf(preset) : undefined;
    if (readings) {
      const known =
        this.readings.get(entityId) ?? readings.filter((id) => !isUnavailable(hass.states[id]));
      this.readings.set(entityId, known);
      return known;
    }
    const machine = this.machine(hass, entityId);
    const shown = [
      ...(hasControls ? (preset?.controls ?? machine?.entities ?? []) : []),
      ...(hasUpkeep && upkeep ? inUpkeep(upkeep) : []),
    ];
    return deviceEntities(hass, entityId, hide)
      .filter((id) => !shown.includes(id))
      .slice(0, MAX_DEVICE_ENTITIES);
  }

  private controls(hass: HomeAssistant, entityId: string): TemplateResult | typeof nothing {
    if (domainOf(entityId) === "weather")
      return this.block(
        undefined,
        this.card({ type: "weather-forecast", entity: entityId, forecast_type: "daily" }),
      );
    const controls = controlsFor(hass, entityId, this.dashboard);
    return controls === nothing ? nothing : this.block(undefined, controls);
  }

  private block(title: string | undefined, content: unknown): TemplateResult {
    return html`<section>${title ? html`<h3>${title}</h3>` : nothing}${content}</section>`;
  }

  private card(config: LovelaceCardConfig): TemplateResult {
    return html`<fh-embedded-card .hass=${this.hass} .config=${config}></fh-embedded-card>`;
  }

  private entityCards(entities: string[], fullName = false): TemplateResult | typeof nothing {
    if (!this.hass || entities.length === 0) return nothing;
    return deviceList(this.hass, this.dashboard, entities, fullName);
  }
}
