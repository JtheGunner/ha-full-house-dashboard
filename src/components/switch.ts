import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { canSwitch, isSwitchedOn } from "../core/features";
import { asksToSwitchOn } from "../core/press";
import { switchPair, type ShownState } from "../core/light-pairs";
import { PendingValues } from "../core/pending";
import { domainOf } from "../core/state";
import type { HomeAssistant } from "../core/types";

/**
 * An on/off switch. It moves at once and returns if the device does not follow. Where there is no
 * space for the slide, it is `round`, with the sign for power.
 */
export class FullHouseSwitch extends LitElement {
  static override properties = {
    checked: { type: Boolean },
    label: { type: String },
    device: { attribute: false },
    round: { type: Boolean, reflect: true },
    ends: { type: Boolean },
  };

  static override styles = css`
    :host {
      display: block;
      flex: none;
    }
    button {
      position: relative;
      display: block;
      width: 46px;
      height: 28px;
      padding: 0;
      border: 0;
      border-radius: 14px;
      background: var(--fh-track);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: background 0.2s;
    }
    /* A finger needs more room than the switch shows. */
    button::before {
      content: "";
      position: absolute;
      inset: -8px -4px;
    }
    button::after {
      content: "";
      position: absolute;
      left: 3px;
      top: 3px;
      width: 22px;
      height: 22px;
      border-radius: 11px;
      background: #fff;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
      transition:
        translate 0.25s cubic-bezier(0.3, 1.4, 0.6, 1),
        width 0.15s,
        background 0.2s;
    }
    button:active::after {
      width: 26px;
    }
    button[aria-checked="true"] {
      background: var(--fh-switch-on);
    }
    button[aria-checked="true"]::after {
      translate: 18px 0;
      background: var(--fh-switch-knob);
    }
    button[aria-checked="true"]:active::after {
      translate: 14px 0;
    }
    button:focus-visible {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 2px;
    }
    :host([round]) button {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      color: var(--fh-text);
      background: var(--fh-control);
      --mdc-icon-size: 22px;
      transition:
        background 0.2s,
        color 0.2s,
        scale 0.12s;
    }
    :host([round]) button:active {
      scale: 0.94;
    }
    :host([round]) button[aria-checked="true"] {
      color: var(--fh-switch-knob);
      background: var(--fh-switch-on);
    }
    :host([round]) button::before,
    :host([round]) button::after {
      content: none;
    }
    @media (prefers-reduced-motion: reduce) {
      :host([round]) button,
      button,
      button::after {
        transition: none;
      }
    }
  `;

  declare checked: boolean;
  declare label: string;
  /** Whose switch this is; lists and popups reuse the element for another device. */
  declare device: string | undefined;
  declare round: boolean;
  /** Only switches off. Until the device follows, a second tap must not start it again. */
  declare ends: boolean;

  private readonly pending = new PendingValues(this);

  constructor() {
    super();
    this.checked = false;
    this.label = "";
    this.round = false;
    this.ends = false;
  }

  private get isOn(): boolean {
    return this.pending.value("on", Number(this.checked)) === 1;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("checked") || changed.has("device")) this.pending.forget();
  }

  protected override render(): TemplateResult {
    return html`<button
      role="switch"
      aria-checked=${this.isOn}
      aria-label=${this.label}
      @click=${this.toggle}
    >
      ${this.round ? html`<ha-icon icon="mdi:power"></ha-icon>` : nothing}
    </button>`;
  }

  private toggle(): void {
    const on = !this.isOn;
    if (on && this.ends) return;
    this.pending.choose("on", Number(on));
    this.dispatchEvent(new CustomEvent("fh-toggle", { detail: { on } }));
  }
}

/** The switch of a device, or nothing when it cannot be switched. */
export function deviceSwitch(
  hass: HomeAssistant,
  state: ShownState | undefined,
  label: string,
  isRound = false,
): TemplateResult | typeof nothing {
  if (!state || !canSwitch(state)) return nothing;
  const { entity_id } = state;
  // The popup asks before it starts an engine; here it is only switched off.
  const ends = !state.lamp && asksToSwitchOn(hass, { entity_id, state: "off" });
  if (ends && !isSwitchedOn(state)) return nothing;
  const change = (on: boolean): void => {
    if (state.lamp) switchPair(hass, state, on);
    else void hass.callService(domainOf(entity_id), on ? "turn_on" : "turn_off", { entity_id });
  };
  return html`<fh-switch
    .checked=${isSwitchedOn(state)}
    .label=${label}
    .device=${entity_id}
    .round=${isRound}
    .ends=${ends}
    @fh-toggle=${(event: CustomEvent<{ on: boolean }>) => change(event.detail.on)}
  ></fh-switch>`;
}
