import { css, html, nothing, type PropertyValues } from "lit";
import { discoveryFor, EMPTY_CONFIG } from "../../cards/base-card";
import type { FullHouseConfig } from "../../core/config";
import { t } from "../../core/i18n";
import { nameOnDevice } from "../../core/names";
import { isPercentage, partLevels, type PartLevel } from "../../core/preset";
import { formatPercent, stateText } from "../../core/state";
import type { HomeAssistant } from "../../core/types";
import { upkeepOf, type Upkeep } from "../../core/upkeep";
import { AskController, askStyles } from "./ask-controller";
import { controlStyles, DeviceControls } from "./base-controls";

/** What a line keeps while the popup is open. */
type PartLine = Pick<PartLevel, "sensor" | "reset" | "isPercent">;

/** The parts whose sensor reports nothing right now. */
const withoutLevel = (hass: HomeAssistant, { parts }: Upkeep, levels: PartLevel[]): PartLine[] =>
  parts
    .filter(({ sensor }) => !levels.some((level) => level.sensor === sensor))
    .map((part) => ({ ...part, isPercent: isPercentage(hass, part.sensor) }));

function amountOf(hass: HomeAssistant, { source, value, isPercent, isUsed }: PartLevel): string {
  const reported = stateText(hass, hass.states[source]);
  if (!isUsed) return reported;
  return isPercent
    ? t(hass, "part_left", { amount: formatPercent(hass, value) })
    : t(hass, "part_used", { amount: reported });
}

/** How long the parts of a device still last. Resetting one asks first, it cannot be undone. */
export class UpkeepControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    dashboard: { attribute: false },
  };

  static override styles = [
    controlStyles,
    askStyles,
    css`
      .part {
        /* Holds what only a screen reader finds, else it would lie outside of the list that scrolls. */
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: 6px 10px;
      }
      /* What does not fit is cut; a second line would move the others when a level changes. */
      .part .row {
        grid-template-columns: minmax(0, 1fr);
      }
      /* Without a button, no gap for one either. */
      .part .row:only-child {
        grid-column: 1 / -1;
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
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
      .due .level span {
        background: var(--fh-warning);
      }
      .part button {
        /* The same for every part, whatever the language. */
        min-width: 128px;
        padding: 0 8px;
      }
    `,
  ];

  declare dashboard: FullHouseConfig | undefined;
  /**
   * The parts as they were when the popup was opened. Each keeps its line and its place, also when
   * it is reset or its sensor drops out, so that no other button comes under the finger.
   */
  private atOpening: PartLine[] = [];
  private readonly question = new AskController(this);

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity")) this.atOpening = [];
  }

  protected override controls(hass: HomeAssistant): unknown[] {
    const dashboard = this.dashboard ?? EMPTY_CONFIG;
    const upkeep = upkeepOf(hass, dashboard, discoveryFor(hass, dashboard), this.entity);
    if (!upkeep) return [];
    const levels = partLevels(hass, upkeep);
    if (this.atOpening.length === 0) {
      const unknown = upkeep.keepsUnknownParts ? withoutLevel(hass, upkeep, levels) : [];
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
    const name = nameOnDevice(hass, now?.source ?? sensor);
    // The bar keeps its space, but says nothing where only a time is known.
    const percent = now?.isPercent ? now.value : 0;
    return html`<div class="part ${now?.isDue ? "due" : ""}">
      <div class="row">
        <div class="caption">
          <span title=${name}>${name}</span
          ><span class="value">${now ? amountOf(hass, now) : "–"}</span>
        </div>
        ${
          isPercent
            ? html`<div class="level">
                <span style="width: ${Math.min(100, Math.max(0, percent))}%"></span>
              </div>`
            : nothing
        }
      </div>
      ${
        reset
          ? this.question.button(
              t(hass, "part_replaced"),
              () => void hass.callService("button", "press", { entity_id: reset }),
              t(hass, "part_replaced_confirm"),
              {
                key: reset,
                name,
                isDisabled: hass.states[reset]?.state === "unavailable",
              },
            )
          : nothing
      }
    </div>`;
  }
}
