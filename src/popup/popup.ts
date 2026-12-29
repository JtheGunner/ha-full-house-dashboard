import { css, html, nothing, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { homeOf, EMPTY_CONFIG } from "../cards/base-card";
import { resolvePopup, type FullHouseConfig, type PopupSection } from "../core/config";
import { deviceEntities } from "../core/home-model";
import { t } from "../core/i18n";
import { friendlyName } from "../core/names";
import { colorOf, domainOf, isActive, lookOf, stateText } from "../core/state";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import type { PopupTarget } from "./controller";

/** Controls that Home Assistant's own tile card provides, per kind of device. */
const TILE_FEATURES: Record<string, LovelaceCardConfig[]> = {
  climate: [{ type: "target-temperature" }, { type: "climate-hvac-modes" }],
  cover: [{ type: "cover-open-close" }, { type: "cover-position" }],
  media_player: [{ type: "media-player-playback" }, { type: "media-player-volume-slider" }],
  vacuum: [{ type: "vacuum-commands", commands: ["start_pause", "stop", "locate", "return_home"] }],
  fan: [{ type: "toggle" }],
  switch: [{ type: "toggle" }],
  lock: [{ type: "lock-commands" }],
};

const MAX_DEVICE_ENTITIES = 12;

/** The one popup of the dashboard. Its frame is the same for every content, also for your own. */
export class FullHousePopup extends LitElement {
  static override properties = { hass: { attribute: false }, stack: { state: true } };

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
    @media (prefers-reduced-motion: reduce) {
      dialog[open] {
        animation: none;
      }
    }
  `;

  declare hass: HomeAssistant | undefined;
  declare stack: PopupTarget[];

  private dashboard: FullHouseConfig = EMPTY_CONFIG;

  constructor() {
    super();
    this.stack = [];
  }

  open(dashboard: FullHouseConfig, target: PopupTarget): void {
    this.dashboard = dashboard;
    this.stack = [...this.stack, target];
  }

  close(): void {
    this.renderRoot.querySelector("dialog")?.close();
  }

  protected override updated(changed: PropertyValues): void {
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog && !dialog.open) dialog.showModal();
    if (!changed.has("stack")) return;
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
      @click=${(event: Event) => {
        if (event.target === event.currentTarget) this.close();
      }}
    >
      ${"entityId" in target ? this.entity(hass, target.entityId) : this.list(hass, target)}
    </dialog>`;
  }

  private onClose(event: Event): void {
    if (event.target !== event.currentTarget) return;
    this.stack = [];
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
        this.stack.length > 1
          ? html`<button
              class="tool"
              aria-label=${t(hass, "back")}
              @click=${() => (this.stack = this.stack.slice(0, -1))}
            >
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
        entityId
          ? html`<button
              class="tool"
              aria-label=${t(hass, "more")}
              title=${t(hass, "more")}
              @click=${() => this.showDetails(entityId)}
            >
              <ha-icon icon="mdi:dots-vertical"></ha-icon>
            </button>`
          : nothing
      }
      <button class="tool" aria-label=${t(hass, "close")} @click=${() => this.close()}>
        <ha-icon icon="mdi:close"></ha-icon>
      </button>
    </header>`;
  }

  /** Home Assistant's own dialog; it opens from the page, because this popup is gone by then. */
  private showDetails(entityId: string): void {
    const root = document.querySelector("home-assistant");
    this.close();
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
      html`<div class="body">
        ${popup.sections.map((section) => this.section(hass, entityId, section))}
      </div>`,
    )}`;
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
      return others.length === 0
        ? nothing
        : this.block(
            t(hass, "also_on_device"),
            this.card({ type: "entities", entities: others, show_header_toggle: false }),
          );
    }
    if (section.type === "cards")
      return this.block(
        section.title,
        section.cards.map((config) => this.card(config)),
      );
    if (section.type === "entities")
      return this.block(section.title, this.entityCards(section.entities, true));
    return this.block(section.title, html`<div class="text">${section.text}</div>`);
  }

  private controls(hass: HomeAssistant, entityId: string): TemplateResult | typeof nothing {
    const domain = domainOf(entityId);
    if (domain === "light")
      return html`<section>
        <fh-light-controls .hass=${hass} .entity=${entityId}></fh-light-controls>
      </section>`;
    if (domain === "weather")
      return this.block(
        undefined,
        this.card({ type: "weather-forecast", entity: entityId, forecast_type: "daily" }),
      );
    const features = TILE_FEATURES[domain];
    if (!features) return nothing;
    return this.block(undefined, this.card({ type: "tile", entity: entityId, features }));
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
