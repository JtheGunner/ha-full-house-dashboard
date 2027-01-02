import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { ALARM, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { isUnavailable } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";
import { fieldStyles } from "./field-styles";

const MODES = [
  { state: "armed_home", feature: ALARM.ARM_HOME, icon: "mdi:shield-home-outline" },
  { state: "armed_away", feature: ALARM.ARM_AWAY, icon: "mdi:shield-lock-outline" },
  { state: "armed_night", feature: ALARM.ARM_NIGHT, icon: "mdi:shield-moon-outline" },
  { state: "armed_vacation", feature: ALARM.ARM_VACATION, icon: "mdi:shield-airplane-outline" },
  {
    state: "armed_custom_bypass",
    feature: ALARM.ARM_CUSTOM_BYPASS,
    icon: "mdi:shield-half-full",
  },
];
/** From armed to armed would lower the protection without a question, so it takes disarming first. */
const CAN_ARM = ["disarmed", "unknown"];
const CANNOT_DISARM = ["disarmed", "disarming"];
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** How long a code that was typed but not used stays. */
const CODE_MS = 30_000;
/** How long the field for the code waits for the settings of the alarm system. */
const ANSWER_MS = 3000;

interface RegistryAnswer {
  options?: { alarm_control_panel?: { default_code?: string | null } };
}

/**
 * Arms in the modes the alarm system has, and disarms. A code that is typed is the confirmation;
 * without one, disarming asks first. Setting off the alarm is not offered.
 */
export class AlarmControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    hasCode: { state: true },
    hasDefaultCode: { state: true },
  };

  static override styles = [
    controlStyles,
    askStyles,
    fieldStyles,
    css`
      .buttons.with-text {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));
      }
      /* The mode it is in stays legible while it cannot be changed. */
      button.on:disabled {
        opacity: 1;
      }
      .code {
        display: grid;
        gap: 8px;
      }
      .code input {
        text-align: center;
        letter-spacing: 0.3em;
      }
      .pad {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      .pad button {
        font-size: 20px;
      }
    `,
  ];

  /** Whether something is typed. The code itself is only in its field. */
  declare hasCode: boolean;
  /** Whether Home Assistant has a code for this alarm system itself; missing while it is asked. */
  declare hasDefaultCode: boolean | undefined;
  /** The alarm system that has been asked for. */
  private asked: string | undefined;
  private answerTimer: ReturnType<typeof setTimeout> | undefined;
  private codeTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly question = new AskController(this);

  constructor() {
    super();
    this.hasCode = false;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.clearCode();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity") && this.asked !== this.entity) {
      this.question.stop();
      this.clearCode();
      clearTimeout(this.answerTimer);
      this.hasDefaultCode = undefined;
      this.asked = undefined;
    }
    const state = this.hass?.states[this.entity];
    if (isUnavailable(state)) this.clearCode();
    const takesCode = !!state && !isUnavailable(state) && hasCodeField(state);
    if (this.hass && takesCode && this.asked !== this.entity) this.askDefault(this.hass);
    // The popup holds back what follows until it is known whether there is a field for the code.
    this.toggleAttribute("loading", takesCode && this.hasDefaultCode === undefined);
  }

  private askDefault(hass: HomeAssistant): void {
    const { entity } = this;
    this.asked = entity;
    const settle = (hasDefault: boolean): void => {
      if (entity !== this.entity || this.hasDefaultCode !== undefined) return;
      clearTimeout(this.answerTimer);
      this.hasDefaultCode = hasDefault;
    };
    if (!hass.callWS) return settle(false);
    this.answerTimer = setTimeout(() => settle(false), ANSWER_MS);
    hass.callWS<RegistryAnswer>({ type: "config/entity_registry/get", entity_id: entity }).then(
      (answer) => settle(!!answer?.options?.alarm_control_panel?.default_code),
      // An alarm system from YAML may not be in the registry; then it has no such code.
      () => settle(false),
    );
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const needsCode = (isArming: boolean): boolean =>
      this.hasDefaultCode !== true &&
      (isArming ? state.attributes.code_arm_required === true : !!state.attributes.code_format);
    const lacksCode = (isArming: boolean): boolean => needsCode(isArming) && !this.hasCode;
    const canArm = CAN_ARM.includes(state.state);
    const canDisarm = !CANNOT_DISARM.includes(state.state);
    return [
      this.buttons(
        MODES.filter(({ feature }) => supports(state, feature)).map(({ state: mode, icon }) => ({
          key: mode,
          icon,
          label: hass.formatEntityState?.(state, mode) ?? mode,
          on: state.state === mode,
          disabled: !canArm || lacksCode(true),
          action: () => this.send(mode.replace("armed", "alarm_arm"), needsCode(true)),
        })),
        true,
      ),
      this.question.button(
        t(hass, "disarm"),
        () => this.send("alarm_disarm", needsCode(false)),
        needsCode(false) ? undefined : t(hass, "disarm_confirm"),
        { isDisabled: !canDisarm || lacksCode(false) },
      ),
      hasCodeField(state) && this.hasDefaultCode === false
        ? this.codeField(
            hass,
            state.attributes.code_format === "number",
            !((canArm && needsCode(true)) || (canDisarm && needsCode(false))),
          )
        : nothing,
    ];
  }

  /** Stays where no code is needed right now, only faint, so that nothing moves. */
  private codeField(hass: HomeAssistant, isNumber: boolean, isIdle: boolean): TemplateResult {
    const label = t(hass, "code");
    const key = (text: unknown, name: string, press: (code: string) => string): TemplateResult =>
      html`<button
        aria-label=${name}
        ?disabled=${isIdle}
        @click=${() => {
          const field = this.codeInput;
          if (!field) return;
          field.value = press(field.value);
          this.onCode();
        }}
      >
        ${text}
      </button>`;
    const digit = (value: string): TemplateResult => key(value, value, (code) => code + value);
    return html`<div class="code">
      <input
        type="password"
        aria-label=${label}
        placeholder=${label}
        autocomplete="off"
        inputmode=${isNumber ? "none" : "text"}
        ?disabled=${isIdle}
        @input=${(event: Event) => {
          const field = event.target as HTMLInputElement;
          if (isNumber) field.value = field.value.replace(/\D/g, "");
          this.onCode();
        }}
      />
      ${
        isNumber
          ? html`<div class="pad" role="group" aria-label=${label}>
              ${DIGITS.map(digit)}<span></span>${digit("0")}${key(
                html`<ha-icon .icon=${"mdi:backspace-outline"}></ha-icon>`,
                t(hass, "delete_digit"),
                (code) => code.slice(0, -1),
              )}
            </div>`
          : nothing
      }
    </div>`;
  }

  private get codeInput(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(".code input") ?? null;
  }

  private onCode(): void {
    clearTimeout(this.codeTimer);
    this.hasCode = !!this.codeInput?.value;
    if (this.hasCode) this.codeTimer = setTimeout(() => this.clearCode(), CODE_MS);
  }

  private clearCode(): void {
    clearTimeout(this.codeTimer);
    if (this.codeInput) this.codeInput.value = "";
    this.hasCode = false;
  }

  private send(service: string, withCode: boolean): void {
    const code = withCode ? this.codeInput?.value : undefined;
    this.clearCode();
    if (withCode && !code) return;
    this.call(service, code ? { code } : {});
  }
}

/** Whether arming or disarming can ask for a code. */
const hasCodeField = ({ attributes }: HassEntityState): boolean =>
  !!attributes.code_format || attributes.code_arm_required === true;
