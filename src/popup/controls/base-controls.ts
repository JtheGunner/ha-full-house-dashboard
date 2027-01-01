import { css, html, LitElement, nothing, type CSSResultGroup, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { repeat } from "lit/directives/repeat.js";
import { domainOf, isUnavailable } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";

export const controlStyles = css`
  .panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    padding: 18px;
    border-radius: var(--fh-radius);
    background: var(--fh-surface);
    box-shadow: var(--fh-shadow);
  }
  .row {
    display: grid;
    gap: 6px;
  }
  .caption {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 15px;
    font-weight: 600;
  }
  .value {
    font-weight: 500;
    color: var(--fh-text-soft);
  }
  fh-slider {
    --slider-size: var(--fh-size-bar);
    --slider-radius: var(--fh-radius-bar);
  }
  fh-slider:is([kind="temperature"], [kind="hue"]) {
    --slider-size: var(--fh-size-scale);
  }
  .buttons {
    display: flex;
    gap: 8px;
  }
  .buttons > * {
    flex: 1;
    min-width: 0;
  }
  button,
  select {
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    min-height: 48px;
    border: 0;
    border-radius: var(--fh-radius-control);
    color: var(--fh-text);
    background: var(--fh-control);
    cursor: pointer;
    --mdc-icon-size: 22px;
    transition:
      background 0.2s,
      color 0.2s,
      scale 0.12s;
  }
  .select {
    display: grid;
    align-items: center;
  }
  .select > * {
    grid-area: 1 / 1;
  }
  /* The browser would draw its own arrow at the very edge, whatever the padding. */
  select {
    appearance: none;
    width: 100%;
    padding-block: 0;
    padding-inline: 12px 32px;
    text-overflow: ellipsis;
  }
  /* 5 px on each side of the icon are empty, so what is seen of it ends 12 px before the edge. */
  .select ha-icon {
    --mdc-icon-size: 20px;
    justify-self: end;
    margin-inline-end: 7px;
    pointer-events: none;
  }
  option {
    color: var(--fh-text);
    background: var(--fh-surface-solid);
  }
  button:not(:disabled):active {
    scale: 0.96;
  }
  button.on {
    color: var(--fh-on-accent);
    background: var(--fh-accent);
    box-shadow: var(--fh-shadow-accent);
  }
  .with-text button {
    display: grid;
    justify-items: center;
    gap: 2px;
    padding: 8px 6px;
    font-size: 13px;
    line-height: 1.2;
    overflow-wrap: anywhere;
    hyphens: auto;
    hyphenate-limit-chars: 10 4 4;
  }
  button:disabled,
  select:disabled,
  select:disabled + ha-icon {
    opacity: 0.4;
    cursor: default;
  }
  @media (hover: hover) {
    /* No heavier than a plain "button", so that buttons with a colour of their own keep it. */
    button:where(:not(.on, :disabled):hover) {
      background: color-mix(in srgb, var(--fh-text) 8%, var(--fh-control));
    }
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    button,
    select {
      transition: none;
    }
  }
`;

export interface IconButton {
  /** What it does, as long as it is the same button: play and pause are one. */
  key: string;
  icon: string;
  label: string;
  action: () => void;
  on?: boolean;
  disabled?: boolean;
}

/** The controls of one kind of device in the popup. They show only what the device supports. */
export abstract class DeviceControls extends LitElement {
  static override properties = { hass: { attribute: false }, entity: { type: String } };
  static override styles: CSSResultGroup = controlStyles;

  declare hass: HomeAssistant | undefined;
  declare entity: string;

  protected abstract controls(hass: HomeAssistant, state: HassEntityState): unknown[];

  /** Whether there is anything to control or to say in this state. */
  protected isUsable(state: HassEntityState): boolean {
    return !isUnavailable(state);
  }

  protected stateOf(hass: HomeAssistant): HassEntityState | undefined {
    return hass.states[this.entity];
  }

  private rows(): unknown[] {
    const { hass } = this;
    const state = hass && this.stateOf(hass);
    if (!hass || !state || !this.isUsable(state)) return [];
    return this.controls(hass, state).filter((row) => row !== nothing);
  }

  protected override render(): TemplateResult | typeof nothing {
    const rows = this.rows();
    // Without controls there must be no gap either.
    this.toggleAttribute("hidden", rows.length === 0);
    return rows.length === 0 ? nothing : html`<div class="panel">${rows}</div>`;
  }

  protected call(service: string, data: Record<string, unknown> = {}): void {
    void this.hass?.callService(domainOf(this.entity), service, {
      entity_id: this.entity,
      ...data,
    });
  }

  protected row(caption: string, value: string, control: unknown): TemplateResult {
    return html`<div class="row">
      <div class="caption"><span>${caption}</span><span class="value">${value}</span></div>
      ${control}
    </div>`;
  }

  protected buttons(buttons: IconButton[], withText = false): TemplateResult | typeof nothing {
    if (buttons.length === 0) return nothing;
    return html`<div class="buttons ${withText ? "with-text" : ""}">
      ${repeat(
        buttons,
        ({ key }) => key,
        ({ icon, label, action, on, disabled }) =>
          html`<button
            class=${on ? "on" : ""}
            aria-label=${label}
            title=${label}
            aria-pressed=${on === undefined ? nothing : on}
            ?disabled=${disabled ?? false}
            @click=${action}
          >
            <ha-icon .icon=${icon}></ha-icon
            >${withText ? html`<span>${label.replaceAll("/", "/\u200b")}</span>` : nothing}
          </button>`,
      )}
    </div>`;
  }

  /** A list with the arrow of the dashboard instead of that of the browser. */
  protected list(
    name: string,
    options: unknown,
    disabled: boolean,
    pick?: (option: string) => void,
  ): TemplateResult {
    return html`<div class="select">
      ${keyed(
        name,
        html`<select
          aria-label=${name}
          ?disabled=${disabled}
          @change=${(event: Event) => pick?.((event.target as HTMLSelectElement).value)}
        >
          ${options}
        </select>`,
      )}
      <ha-icon .icon=${"mdi:chevron-down"} aria-hidden="true"></ha-icon>
    </div>`;
  }

  /** A list to choose from, or nothing when there is no choice. */
  protected choice(
    caption: string,
    options: unknown,
    current: unknown,
    text: (option: string) => string,
    pick: (option: string) => void,
    disabled = false,
  ): TemplateResult | typeof nothing {
    if (!Array.isArray(options) || options.length < 2) return nothing;
    const list = options.map(String);
    const isKnown = list.includes(String(current));
    return this.row(
      caption,
      "",
      this.list(
        caption,
        html`${isKnown ? nothing : html`<option value="" disabled selected>–</option>`}
        ${list.map(
          (option) =>
            html`<option value=${option} .selected=${option === String(current)}>
              ${text(option)}
            </option>`,
        )}`,
        disabled,
        pick,
      ),
    );
  }

  protected attributeText(state: HassEntityState, attribute: string) {
    return (value: string): string =>
      this.hass?.formatEntityAttributeValue?.(state, attribute, value) ?? value;
  }
}
