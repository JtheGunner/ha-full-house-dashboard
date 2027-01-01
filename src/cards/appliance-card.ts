import { css, html, nothing, type TemplateResult } from "lit";
import { progressBar, progressStyles } from "../components/progress";
import { accentStyle, machineColor } from "../core/accent";
import { checkOptions, requireOption } from "../core/card-options";
import { machineFor } from "../core/discovery/discovery";
import type { Rated } from "../core/discovery/rating";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { modeOf, styleOf } from "../core/tokens";
import { isBusy, machineOf } from "../core/topics/machine";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { pillStyles } from "./pill";

export interface ApplianceCardConfig extends FullHouseCardConfig {
  /** The sensor for the state of the machine. */
  entity: string;
}

/** What a machine is doing and how long it still takes; a tap for the popup. */
export class ApplianceCard extends FullHouseCard<ApplianceCardConfig> {
  static override properties = {
    ...FullHouseCard.properties,
    pill: { type: Boolean, reflect: true },
  };

  static override styles = [
    cardStyles,
    progressStyles,
    css`
      :host,
      .surface {
        height: 100%;
      }
      /* Like the card of any other device, so that both can stand side by side. */
      .surface {
        display: grid;
        grid-template: minmax(28px, auto) 1fr auto / minmax(0, 1fr);
        align-items: center;
        gap: 12px;
        padding: 16px;
      }
      .surface:not(.on) {
        background: var(--fh-surface-rest);
        box-shadow: var(--fh-shadow-rest);
      }
      .missing {
        opacity: 0.5;
      }
      .icon {
        justify-self: start;
      }
      .text {
        align-self: end;
        min-width: 0;
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* Every line has its place always, so that the card keeps its height whatever it says. */
      .figure {
        display: grid;
        align-items: center;
        height: 36px;
        font-size: 24px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.02em;
        white-space: nowrap;
      }
      /* Words can be long; on two lines they fit where the card is narrow. */
      .figure.word {
        font-size: 15px;
        letter-spacing: -0.01em;
        white-space: normal;
      }
      .figure span {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        overflow-wrap: anywhere;
      }
      .label {
        min-height: 1.35em;
      }
    `,
    pillStyles,
  ];

  /** Set by a list that shows its devices as a row of flat pieces. */
  declare pill: boolean | undefined;

  constructor() {
    super();
    new EveryMinute(this);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: 6, rows: "auto", min_columns: 6 };
  }

  override setConfig(config: ApplianceCardConfig): void {
    requireOption(config, "entity");
    checkOptions(config, { entity: "entity" });
    super.setConfig(config);
  }

  private machine(hass: HomeAssistant): Rated | undefined {
    return this.config && machineFor(this.discovery(hass), this.config.entity);
  }

  protected override watched(hass: HomeAssistant): string[] {
    return this.machine(hass)?.entities ?? [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const machine = hass && this.machine(hass);
    if (!machine) return nothing;
    const now = new Date();
    const view = machineOf(hass, machine, now);
    const { entity, name, figure, isTime, detail, doneAt, progress, state } = view;
    const [style, mode] = [styleOf(this.dashboard), modeOf(hass)];
    const color = machineColor(view, hass.states[entity], style, mode, this.roomOf(hass, entity));
    const isOn = isBusy(hass, machine, now);
    const surface = `surface ${state === "unreachable" ? "missing" : ""} ${isOn ? "on" : ""}`;
    return html`<div
      class=${surface}
      style=${accentStyle(color, style, mode, { backgrounds: this.dashboard.backgrounds })}
    >
      <span class="icon"><ha-icon .icon=${view.icon}></ha-icon></span>
      <button class="text cover" @click=${() => this.popup({ entityId: entity })}>
        <span class="name">${name}</span>
        ${
          this.pill
            ? html`<span class="label">${figure}</span>`
            : html`<span class="figure ${isTime ? "" : "word"}"><span>${figure}</span></span>
                <span class="label">${detail}</span>
                <span class="label">${doneAt && t(hass, "done_at", { time: doneAt })}</span>`
        }
      </button>
      ${machine.program?.progress && !this.pill ? progressBar(name, progress) : nothing}
    </div>`;
  }
}
