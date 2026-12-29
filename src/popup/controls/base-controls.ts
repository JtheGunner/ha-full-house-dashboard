import { css, html, LitElement, nothing, type CSSResultGroup, type TemplateResult } from "lit";
import { colorOf, domainOf, isUnavailable } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";

export const controlStyles = css`
  .panel {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 16px;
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
    font-size: 13px;
    font-weight: 600;
  }
  .value {
    font-weight: 400;
    color: var(--fh-text-soft);
  }
  fh-slider {
    --slider-height: 52px;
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
    background: rgba(var(--fh-ink), 0.06);
    cursor: pointer;
    --mdc-icon-size: 22px;
  }
  select {
    width: 100%;
    padding: 0 12px;
  }
  option {
    color: var(--fh-text);
    background: var(--fh-surface);
  }
  button.on {
    background: rgba(var(--color), 0.2);
  }
  button.on ha-icon {
    color: rgb(var(--color));
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  @media (hover: hover) {
    button:not(.on, :disabled):hover {
      background: rgba(var(--fh-ink), 0.12);
    }
  }
  button:focus-visible,
  select:focus-visible {
    outline: 2px solid rgb(var(--fh-blue));
    outline-offset: 2px;
  }
`;

export interface IconButton {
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

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const state = hass?.states[this.entity];
    if (!hass || !state || isUnavailable(state)) return nothing;
    const rows = this.controls(hass, state).filter((row) => row !== nothing);
    if (rows.length === 0) return nothing;
    return html`<div class="panel" style="--color:${colorOf(state)}">${rows}</div>`;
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

  protected buttons(buttons: IconButton[]): TemplateResult | typeof nothing {
    if (buttons.length === 0) return nothing;
    return html`<div class="buttons">
      ${buttons.map(
        ({ icon, label, action, on, disabled }) =>
          html`<button
            class=${on ? "on" : ""}
            aria-label=${label}
            title=${label}
            aria-pressed=${on === undefined ? nothing : on}
            ?disabled=${disabled ?? false}
            @click=${action}
          >
            <ha-icon .icon=${icon}></ha-icon>
          </button>`,
      )}
    </div>`;
  }

  /** A list to choose from, or nothing when there is no choice. */
  protected choice(
    caption: string,
    options: unknown,
    current: unknown,
    text: (option: string) => string,
    pick: (option: string) => void,
  ): TemplateResult | typeof nothing {
    if (!Array.isArray(options) || options.length < 2) return nothing;
    const list = options.map(String);
    const isKnown = list.includes(String(current));
    return this.row(
      caption,
      "",
      html`<select
        aria-label=${caption}
        @change=${(event: Event) => pick((event.target as HTMLSelectElement).value)}
      >
        ${isKnown ? nothing : html`<option value="" disabled selected>–</option>`}
        ${list.map(
          (option) =>
            html`<option value=${option} .selected=${option === String(current)}>
              ${text(option)}
            </option>`,
        )}
      </select>`,
    );
  }

  protected attributeText(state: HassEntityState, attribute: string) {
    return (value: string): string =>
      this.hass?.formatEntityAttributeValue?.(state, attribute, value) ?? value;
  }
}
