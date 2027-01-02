import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { SIREN, supports } from "../../core/features";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

interface Tone {
  /** What Home Assistant wants to hear: the key where the tones have names of their own. */
  id: string | number;
  name: string;
}

function tonesOf({ attributes }: HassEntityState): Map<string, Tone> {
  const { available_tones: tones } = attributes;
  if (Array.isArray(tones))
    return new Map(
      tones
        .filter((tone) => typeof tone === "string" || typeof tone === "number")
        .map((tone) => [String(tone), { id: tone, name: String(tone) }]),
    );
  if (typeof tones !== "object" || tones === null) return new Map();
  return new Map(Object.entries(tones).map(([id, name]) => [id, { id, name: String(name) }]));
}

/**
 * Sets off a siren, which asks first, with the chosen tone and volume. A siren reports neither, so
 * both stay with the device until they are chosen. The switch in the header silences it.
 */
export class SirenControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    tone: { state: true },
    volume: { state: true },
  };
  static override styles = [controlStyles, askStyles];

  declare tone: string | undefined;
  /** In percent. */
  declare volume: number | undefined;

  private readonly question = new AskController(this);

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity")) {
      this.tone = undefined;
      this.volume = undefined;
      this.question.stop();
    }
    // Set off elsewhere, the first press must not count for the next time it is silent.
    const state = this.hass?.states[this.entity]?.state;
    if (state === undefined || state === "on" || state === "unavailable") this.question.stop();
  }

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    const canSetOff = supports(state, SIREN.TURN_ON);
    const isSounding = state.state === "on";
    return [
      canSetOff && supports(state, SIREN.TONES) ? this.tones(hass, state, isSounding) : nothing,
      canSetOff && supports(state, SIREN.VOLUME) ? this.loudness(hass, isSounding) : nothing,
      canSetOff
        ? this.question.button(
            t(hass, "turn_on"),
            () => this.setOff(state),
            t(hass, "turn_on_confirm"),
            { key: "on", isDisabled: isSounding },
          )
        : nothing,
      // The switch in the header is there only for a siren that says it is on.
      state.state === "unknown" && supports(state, SIREN.TURN_OFF)
        ? this.question.button(t(hass, "turn_off"), () => this.call("turn_off"), undefined, {
            key: "off",
          })
        : nothing,
    ];
  }

  private setOff(state: HassEntityState): void {
    const tone = supports(state, SIREN.TONES) ? tonesOf(state).get(this.tone ?? "") : undefined;
    const hasVolume = this.volume !== undefined && supports(state, SIREN.VOLUME);
    this.call("turn_on", {
      ...(tone && { tone: tone.id }),
      ...(hasVolume && { volume_level: this.volume! / 100 }),
    });
  }

  private tones(
    hass: HomeAssistant,
    state: HassEntityState,
    isSounding: boolean,
  ): TemplateResult | typeof nothing {
    const tones = tonesOf(state);
    return this.choice(
      t(hass, "tone"),
      [...tones.keys()],
      this.tone,
      (id) => tones.get(id)?.name ?? id,
      (id) => (this.tone = id),
      isSounding,
    );
  }

  private loudness(hass: HomeAssistant, isSounding: boolean): TemplateResult {
    const caption = t(hass, "volume");
    return this.row(
      caption,
      this.volume === undefined ? "–" : `${this.volume} %`,
      html`<fh-slider
        label=${caption}
        unit=" %"
        .disabled=${isSounding}
        .value=${this.volume ?? 0}
        @fh-change=${(event: CustomEvent<{ value: number }>) => (this.volume = event.detail.value)}
      ></fh-slider>`,
    );
  }
}
