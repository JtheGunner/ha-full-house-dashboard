import { css, html, nothing, type PropertyValues } from "lit";
import { entityIdSet, type FullHouseConfig } from "../../core/config";
import { presetOf } from "../../core/device-preset";
import { t } from "../../core/i18n";
import { nameOnDevice } from "../../core/names";
import { isPercentage, partLevels, type DevicePreset, type PartLevel } from "../../core/preset";
import { formatPercent, stateText } from "../../core/state";
import type { HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls } from "./base-controls";

const ASK_MS = 5000;

/** What a line keeps while the popup is open. */
type PartLine = Pick<PartLevel, "sensor" | "reset" | "isPercent">;

/** The parts whose sensor reports nothing right now. */
const withoutLevel = (
  hass: HomeAssistant,
  { parts }: DevicePreset,
  levels: PartLevel[],
): PartLine[] =>
  parts
    .filter(({ sensor }) => !levels.some((level) => level.sensor === sensor))
    .map((part) => ({ ...part, isPercent: isPercentage(hass, part.sensor) }));

function amountOf(hass: HomeAssistant, { sensor, value, isPercent, isUsed }: PartLevel): string {
  const reported = stateText(hass, hass.states[sensor]);
  if (!isUsed) return reported;
  return isPercent
    ? `${formatPercent(hass, value)} ${t(hass, "part_left")}`
    : `${reported} ${t(hass, "part_used")}`;
}

/** How long the parts of a device still last. Resetting one asks first, it cannot be undone. */
export class UpkeepControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    dashboard: { attribute: false },
    asking: { state: true },
  };

  static override styles = [
    controlStyles,
    css`
      .part {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 6px 10px;
      }
      /* What does not fit is cut; a second line would move the others when a level changes. */
      .part .row {
        grid-template-columns: minmax(0, 1fr);
      }
      .part .caption {
        gap: 6px;
      }
      .part .caption span:first-child {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .part .value {
        flex: none;
      }
      .level {
        height: 6px;
        border-radius: 3px;
        background: var(--fh-track);
        overflow: hidden;
      }
      .level span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: var(--fh-text-soft);
      }
      .due .value {
        color: var(--fh-warning);
      }
      .due .level span {
        background: var(--fh-warning);
      }
      button {
        /* Wide enough for both labels in every language, so that it does not grow when it asks. */
        min-width: 128px;
        padding: 0 8px;
      }
      .ask {
        color: var(--fh-on-warning);
        background: var(--fh-warning);
      }
    `,
  ];

  declare dashboard: FullHouseConfig | undefined;
  /** The button that waits for the second tap. */
  declare asking: string | undefined;
  /**
   * The parts as they were when the popup was opened. Each keeps its line and its place, also when
   * it is reset or its sensor drops out, so that no other button comes under the finger.
   */
  private atOpening: PartLine[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopAsking();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity")) this.atOpening = [];
  }

  protected override controls(hass: HomeAssistant): unknown[] {
    const preset = presetOf(hass, this.entity, this.dashboard?.hide);
    if (!preset) return [];
    const levels = partLevels(hass, preset, entityIdSet(this.dashboard?.topics?.used));
    if (this.atOpening.length === 0) {
      const unknown = preset.keepsUnknownParts ? withoutLevel(hass, preset, levels) : [];
      this.atOpening = [...levels, ...unknown];
    }
    return this.atOpening.map((part) =>
      this.level(
        hass,
        part,
        levels.find(({ sensor }) => sensor === part.sensor),
      ),
    );
  }

  private level(hass: HomeAssistant, { sensor, reset, isPercent }: PartLine, now?: PartLevel) {
    const name = nameOnDevice(hass, sensor);
    const isAsking = reset !== undefined && this.asking === reset;
    const label = t(hass, isAsking ? "part_replaced_confirm" : "part_replaced");
    return html`<div class="part ${now?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${name}>${name}</span
          ><span class="value">${now ? amountOf(hass, now) : "–"}</span>
        </div>
        ${
          isPercent
            ? html`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, now?.value ?? 0))}%"></span>
              </div>`
            : nothing
        }
      </div>
      ${
        reset
          ? html`<button
              class=${isAsking ? "ask" : ""}
              aria-label="${label}: ${name}"
              ?disabled=${hass.states[reset]?.state === "unavailable"}
              @click=${() => (isAsking ? this.reset(reset) : this.ask(reset))}
            >
              ${label}
            </button>`
          : nothing
      }
    </div>`;
  }

  private ask(button: string): void {
    clearTimeout(this.timer);
    this.asking = button;
    this.timer = setTimeout(() => this.stopAsking(), ASK_MS);
  }

  private reset(button: string): void {
    this.stopAsking();
    void this.hass?.callService("button", "press", { entity_id: button });
  }

  private stopAsking(): void {
    clearTimeout(this.timer);
    this.asking = undefined;
  }
}
