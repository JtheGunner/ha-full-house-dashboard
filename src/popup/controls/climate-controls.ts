import { css, html, nothing, type TemplateResult } from "lit";
import { CLIMATE, stepTemperature, supports, temperatureStep } from "../../core/features";
import { t } from "../../core/i18n";
import { PendingValues } from "../../core/pending";
import { formatDegrees } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

const MODE_ICONS: Record<string, string> = {
  off: "mdi:power",
  heat: "mdi:fire",
  cool: "mdi:snowflake",
  heat_cool: "mdi:sun-snowflake-variant",
  auto: "mdi:thermostat-auto",
  dry: "mdi:water-percent",
  fan_only: "mdi:fan",
};

const RANGE = ["target_temp_low", "target_temp_high"] as const;
type TargetKey = "temperature" | (typeof RANGE)[number];

const isNumber = (value: unknown): value is number => typeof value === "number";

/** Target temperature or range, mode, fan and presets of a thermostat or air conditioner. */
export class ClimateControls extends DeviceControls {
  static override styles = [
    controlStyles,
    css`
      .target {
        display: grid;
        place-items: center;
        font-size: 24px;
        font-weight: 600;
      }
      .dial-row {
        display: grid;
        grid-template-columns: 52px minmax(0, 1fr) 52px;
        align-items: center;
        gap: 8px;
      }
      .dial-row button {
        height: 52px;
      }
      /* Ring and range share one place, so that a change of the mode moves nothing below. */
      .targets {
        display: grid;
        align-items: center;
        min-height: 172px;
      }
      .targets > * {
        grid-area: 1 / 1;
      }
      .range {
        display: grid;
        gap: 18px;
      }
      .spacer {
        visibility: hidden;
      }
      .buttons.with-text {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
      }
    `,
  ];

  private readonly pending = new PendingValues(this);

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const { attributes } = state;
    const current = attributes.current_temperature;
    const now =
      typeof current === "number"
        ? t(hass, "now_degrees", { value: formatDegrees(hass, current) })
        : "";
    const isRange =
      supports(state, CLIMATE.RANGE) &&
      (typeof attributes.target_temp_low === "number" || !supports(state, CLIMATE.TARGET));
    const targets = isRange
      ? [
          this.target(hass, state, "target_temp_low", t(hass, "heat_to"), now),
          this.target(hass, state, "target_temp_high", t(hass, "cool_to"), ""),
        ]
      : [this.target(hass, state, "temperature", t(hass, "target_temperature"), now)];
    const hasTarget =
      typeof attributes.temperature === "number" || supports(state, CLIMATE.TARGET | CLIMATE.RANGE);
    const spacer = html`<div class="dial-row spacer" aria-hidden="true">
      <span></span><fh-dial disabled></fh-dial>
    </div>`;
    return [
      ...(hasTarget
        ? [
            html`<div class="targets">
              ${
                isRange
                  ? html`${spacer}
                      <div class="range">${targets}</div>`
                  : targets
              }
            </div>`,
          ]
        : targets),
      this.modes(hass, state),
      supports(state, CLIMATE.FAN)
        ? this.option(hass, state, "fan_mode", "fan_modes", "fan_speed")
        : nothing,
      supports(state, CLIMATE.PRESET)
        ? this.option(hass, state, "preset_mode", "preset_modes", "preset")
        : nothing,
      supports(state, CLIMATE.SWING)
        ? this.option(hass, state, "swing_mode", "swing_modes", "swing")
        : nothing,
    ];
  }

  /** Stays while the device is off, only faint, so that nothing below it moves. */
  private target(
    hass: HomeAssistant,
    state: HassEntityState,
    key: TargetKey,
    caption: string,
    note: string,
  ): TemplateResult | typeof nothing {
    const { attributes } = state;
    const reported = attributes[key];
    const isKnown = isNumber(reported);
    if (!isKnown && !supports(state, key === "temperature" ? CLIMATE.TARGET : CLIMATE.RANGE))
      return note ? this.row(note, "", nothing) : nothing;
    // A range with an unknown end cannot be sent.
    const isComplete = key === "temperature" || RANGE.every((end) => isNumber(attributes[end]));
    const isIdle = !isKnown || !isComplete || state.state === "off";
    const change = (direction: 1 | -1) => () => {
      if (!isKnown) return;
      const from = this.pending.value(key, reported);
      const next = stepTemperature(state, from, direction);
      if (this.crossesRange(state, key, next)) return;
      this.pending.choose(key, next);
      this.sendTarget(state, key);
    };
    const step = (icon: string, label: string, direction: 1 | -1): TemplateResult =>
      html`<button
        ?disabled=${isIdle}
        aria-label="${caption}: ${label}"
        @click=${change(direction)}
      >
        <ha-icon .icon=${icon}></ha-icon>
      </button>`;
    if (key === "temperature")
      return html`<div class="dial-row">
        ${step("mdi:minus", t(hass, "decrease"), -1)}
        <fh-dial
          .disabled=${isIdle}
          .value=${isKnown ? this.pending.value(key, reported) : 0}
          .min=${Number(state.attributes.min_temp ?? 7)}
          .max=${Number(state.attributes.max_temp ?? 35)}
          .step=${temperatureStep(state)}
          .label=${caption}
          .note=${note}
          .format=${(value: number) => formatDegrees(hass, value)}
          @fh-change=${(event: CustomEvent<{ value: number }>) => {
            this.pending.choose(key, event.detail.value);
            this.sendTarget(state, key);
          }}
        ></fh-dial>
        ${step("mdi:plus", t(hass, "increase"), 1)}
      </div>`;
    return this.row(
      caption,
      note,
      html`<div class="buttons">
        ${step("mdi:minus", t(hass, "decrease"), -1)}
        <output class="target" aria-live="polite"
          >${isKnown && state.state !== "off" ? formatDegrees(hass, this.pending.value(key, reported)) : "–"}</output
        >
        ${step("mdi:plus", t(hass, "increase"), 1)}
      </div>`,
    );
  }

  /** Home Assistant refuses a range whose lower end is above the upper one. */
  private crossesRange(state: HassEntityState, key: TargetKey, next: number): boolean {
    if (key === "temperature") return false;
    const end = (name: TargetKey): number =>
      name === key ? next : this.pending.value(name, Number(state.attributes[name]));
    return end("target_temp_low") > end("target_temp_high");
  }

  /** A range is always sent as a whole; Home Assistant accepts no single end of it. */
  private sendTarget(state: HassEntityState, key: TargetKey): void {
    const value = (name: TargetKey): number =>
      this.pending.value(name, Number(state.attributes[name]));
    this.call(
      "set_temperature",
      key === "temperature"
        ? { temperature: value(key) }
        : {
            target_temp_low: value("target_temp_low"),
            target_temp_high: value("target_temp_high"),
          },
    );
  }

  private modes(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const modes = state.attributes.hvac_modes;
    if (!Array.isArray(modes) || modes.length < 2) return nothing;
    return this.buttons(
      modes.map(String).map((mode) => ({
        key: mode,
        icon: MODE_ICONS[mode] ?? "mdi:thermostat",
        label: hass.formatEntityState?.(state, mode) ?? mode,
        on: mode === state.state,
        action: () => this.call("set_hvac_mode", { hvac_mode: mode }),
      })),
      true,
    );
  }

  private option(
    hass: HomeAssistant,
    state: HassEntityState,
    attribute: "fan_mode" | "preset_mode" | "swing_mode",
    list: string,
    caption: "fan_speed" | "preset" | "swing",
  ): TemplateResult | typeof nothing {
    return this.choice(
      t(hass, caption),
      state.attributes[list],
      state.attributes[attribute],
      this.attributeText(state, attribute),
      (value) => this.call(`set_${attribute}`, { [attribute]: value }),
    );
  }
}
