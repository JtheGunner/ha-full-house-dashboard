import { css, html, nothing, type TemplateResult } from "lit";
import { stepTemperature, supports, temperatureStep, WATER_HEATER } from "../../core/features";
import { t } from "../../core/i18n";
import { PendingValues } from "../../core/pending";
import { formatDegrees } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

/** Whether a switch or another mode than "off" turns the device on. */
function canWake(state: HassEntityState): boolean {
  const { operation_list: modes } = state.attributes;
  const hasMode = Array.isArray(modes) && modes.some((mode) => mode !== "off");
  return supports(state, WATER_HEATER.TURN_ON) || (supports(state, WATER_HEATER.MODE) && hasMode);
}

/** Target temperature, mode and away mode of a water heater; its switch is in the header. */
export class WaterHeaterControls extends DeviceControls {
  static override styles = [
    controlStyles,
    css`
      .dial-row {
        display: grid;
        grid-template-columns: 52px minmax(0, 1fr) 52px;
        align-items: center;
        gap: 8px;
      }
      .dial-row button {
        height: 52px;
      }
    `,
  ];

  private readonly pending = new PendingValues(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { current_temperature, operation_list, operation_mode, away_mode } = state.attributes;
    const now =
      typeof current_temperature === "number"
        ? t(hass, "now_degrees", { value: formatDegrees(hass, current_temperature) })
        : "";
    const canSetTarget = supports(state, WATER_HEATER.TARGET);
    return [
      canSetTarget ? this.target(hass, state, now) : nothing,
      this.fixedTarget(hass, state, canSetTarget),
      !canSetTarget && now ? this.row(now, "", nothing) : nothing,
      supports(state, WATER_HEATER.MODE)
        ? this.modes(hass, state, operation_list, operation_mode ?? state.state)
        : nothing,
      supports(state, WATER_HEATER.AWAY)
        ? this.buttons(
            [
              {
                key: "away",
                icon: "mdi:home-export-outline",
                label: t(hass, "away_mode"),
                on: away_mode === "on",
                action: () => this.call("set_away_mode", { away_mode: away_mode !== "on" }),
              },
            ],
            true,
          )
        : nothing,
    ];
  }

  /** A list to choose from; a single mode that is not active is a button, for it may turn it on. */
  private modes(
    hass: HomeAssistant,
    state: HassEntityState,
    modes: unknown,
    current: unknown,
  ): TemplateResult | typeof nothing {
    const text = this.attributeText(state, "operation_mode");
    const pick = (mode: string): void => this.call("set_operation_mode", { operation_mode: mode });
    if (!Array.isArray(modes) || modes.length !== 1)
      return this.choice(t(hass, "mode"), modes, current, text, pick);
    const only = String(modes[0]);
    if (only === String(current)) return nothing;
    const button = { key: only, icon: "mdi:power", label: text(only), action: () => pick(only) };
    return this.buttons([button], true);
  }

  /**
   * Stays while the device is off or reports no target, only faint, so that nothing below moves.
   * Where neither a switch nor a mode turns the device on, a new target is the only way to do so.
   */
  private target(hass: HomeAssistant, state: HassEntityState, note: string): TemplateResult {
    const { temperature: reported, min_temp: min, max_temp: max } = state.attributes;
    const hasLimits = typeof min === "number" && typeof max === "number" && min < max;
    const value =
      typeof reported === "number" ? this.pending.value("temperature", reported) : undefined;
    const isIdle = value === undefined || !hasLimits || (state.state === "off" && canWake(state));
    const caption = t(hass, "target_temperature");
    const send = (temperature: number): void => {
      this.pending.choose("temperature", temperature);
      this.call("set_temperature", { temperature });
    };
    const step = (icon: string, label: string, direction: 1 | -1): TemplateResult =>
      html`<button
        ?disabled=${isIdle}
        aria-label="${caption}: ${label}"
        @click=${() => {
          if (typeof reported !== "number") return;
          // Quick taps add up, also before the view has caught up with the last one.
          const from = this.pending.value("temperature", reported);
          send(stepTemperature(state, from, direction));
        }}
      >
        <ha-icon .icon=${icon}></ha-icon>
      </button>`;
    return html`<div class="dial-row">
      ${step("mdi:minus", t(hass, "decrease"), -1)}
      <fh-dial
        .disabled=${isIdle}
        .value=${value ?? 0}
        .min=${hasLimits ? min : 0}
        .max=${hasLimits ? max : 100}
        .step=${temperatureStep(state)}
        .label=${caption}
        .note=${note}
        .format=${(degrees: number) => formatDegrees(hass, degrees)}
        @fh-change=${(event: CustomEvent<{ value: number }>) => send(event.detail.value)}
      ></fh-dial>
      ${step("mdi:plus", t(hass, "increase"), 1)}
    </div>`;
  }

  /** What the device heats to where nobody can set it. Home Assistant never lets a range be set. */
  private fixedTarget(
    hass: HomeAssistant,
    state: HassEntityState,
    canSetTarget: boolean,
  ): TemplateResult | typeof nothing {
    const { temperature, target_temp_low: low, target_temp_high: high } = state.attributes;
    const caption = t(hass, "target_temperature");
    if (typeof temperature === "number")
      return canSetTarget ? nothing : this.row(caption, formatDegrees(hass, temperature), nothing);
    if (typeof low !== "number" || typeof high !== "number") return nothing;
    const range = { start: formatDegrees(hass, low), end: formatDegrees(hass, high) };
    return this.row(caption, t(hass, "from_to", range), nothing);
  }
}
