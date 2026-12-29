import { css, html, nothing } from "lit";
import type { FullHouseConfig } from "../../core/config";
import { t } from "../../core/i18n";
import { nameOnDevice } from "../../core/names";
import { stateText } from "../../core/state";
import type { HomeAssistant } from "../../core/types";
import { partLevels, vacuumPreset, type PartLevel } from "../../core/vacuum-preset";
import { controlStyles, DeviceControls } from "./base-controls";

const ASK_MS = 5000;

/** How long the parts of a vacuum still last. Resetting one asks first, it cannot be undone. */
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
        gap: 6px 14px;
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
        color: rgb(var(--fh-red));
      }
      .due .level span {
        background: rgb(var(--fh-red));
      }
      button {
        min-width: 116px;
        padding: 0 12px;
      }
      .ask {
        color: var(--fh-on-accent);
        background: rgb(var(--fh-red));
      }
    `,
  ];

  declare dashboard: FullHouseConfig | undefined;
  /** The button that waits for the second tap. */
  declare asking: string | undefined;
  /** The parts in the order they had when the popup was opened. */
  private order: string[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopAsking();
  }

  protected override controls(hass: HomeAssistant): unknown[] {
    const preset = vacuumPreset(hass, this.entity, this.dashboard?.hide);
    if (!preset) return [];
    const levels = partLevels(hass, preset);
    // A part that has just been reset stays where it is, so that no other button takes its place.
    const added = levels.map(({ sensor }) => sensor).filter((id) => !this.order.includes(id));
    this.order = [...this.order, ...added];
    return this.order
      .map((id) => levels.find(({ sensor }) => sensor === id))
      .filter((part) => part !== undefined)
      .map((part) => this.level(hass, part));
  }

  private level(hass: HomeAssistant, { sensor, reset, value, isPercent, isDue }: PartLevel) {
    const name = nameOnDevice(hass, sensor);
    const isAsking = reset !== undefined && this.asking === reset;
    const label = t(hass, isAsking ? "part_replaced_confirm" : "part_replaced");
    return html`<div class="part ${isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span>${name}</span><span class="value">${stateText(hass, hass.states[sensor])}</span>
        </div>
        ${
          isPercent
            ? html`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, value))}%"></span>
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
