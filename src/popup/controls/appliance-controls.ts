import { css, html, nothing, type TemplateResult } from "lit";
import { discoveryFor, EMPTY_CONFIG } from "../../cards/base-card";
import { progressBar, progressStyles } from "../../components/progress";
import type { FullHouseConfig } from "../../core/config";
import type { ProgramParts } from "../../core/discovery/abilities";
import { machineFor, partsOf } from "../../core/discovery/discovery";
import { EveryMinute } from "../../core/every-minute";
import { asTitle, t } from "../../core/i18n";
import { isUnavailable } from "../../core/state";
import { dueParts } from "../../core/topics/household";
import { dueMaintenance, machineOf, type MachineView } from "../../core/topics/machine";
import type { HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls, type IconButton } from "./base-controls";

/** What a machine is doing, how long it still takes, and what can be done about it. */
export class ApplianceControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    dashboard: { attribute: false },
  };

  static override styles = [
    controlStyles,
    progressStyles,
    css`
      .time {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
      }
      .figure {
        min-width: 0;
        font-size: 30px;
        line-height: 1.2;
        font-weight: var(--fh-weight-title);
        letter-spacing: -0.025em;
        overflow-wrap: anywhere;
      }
      .time .value {
        flex: none;
        font-size: 14px;
      }
      .row .value {
        text-align: end;
      }
      .actions,
      .actions button {
        min-height: 56px;
      }
      .maintenance .caption {
        color: color-mix(in srgb, var(--fh-warning), #fff var(--fh-tint-white));
      }
      .maintenance .tasks {
        font-size: 14px;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }
    `,
  ];

  declare dashboard: FullHouseConfig | undefined;

  constructor() {
    super();
    new EveryMinute(this);
  }

  /** A machine that cannot be reached says so. */
  protected override isUsable(): boolean {
    return true;
  }

  /** The lines follow from what the machine has, not from what it says now, so no button moves. */
  protected override controls(hass: HomeAssistant): unknown[] {
    const discovery = discoveryFor(hass, this.dashboard ?? EMPTY_CONFIG);
    const machine = machineFor(discovery, this.entity);
    if (!machine?.program) return [];
    const has = machine.program;
    const view = machineOf(hass, machine, new Date());
    const hasEnd = has.remaining !== undefined || has.end !== undefined;
    const tasks = dueMaintenance(hass, machine);
    return [
      this.time(hass, view),
      has.progress ? progressBar(view.name, view.progress) : nothing,
      has.program ? this.line(t(hass, "program"), view.program) : nothing,
      // Without a time, the phase is the figure already.
      has.phase && hasEnd ? this.line(t(hass, "phase"), view.phase) : nothing,
      hasEnd ? this.line(asTitle(t(hass, "done_at")), view.doneAt) : nothing,
      has.pause || has.resume || has.unload
        ? html`<div class="actions">
            ${this.buttons(this.actions(hass, has, view.state), true)}
          </div>`
        : nothing,
      tasks ? this.due(t(hass, "maintenance_due"), tasks) : nothing,
      ...dueParts(hass, partsOf(discovery, machine.thing)).map((part) => this.due(part)),
    ];
  }

  private line(caption: string, value = "–"): TemplateResult {
    return this.row(caption, value, nothing);
  }

  private time(hass: HomeAssistant, { state, figure }: MachineView): TemplateResult {
    const word = state === "unreachable" ? figure : t(hass, `program_${state}`);
    return html`<div class="time">
      <span class="figure">${figure}</span>
      ${word === figure ? nothing : html`<span class="value">${word}</span>`}
    </div>`;
  }

  private actions(
    hass: HomeAssistant,
    { pause, resume, unload }: ProgramParts,
    state: MachineView["state"],
  ): IconButton[] {
    const button = (
      entity: string | undefined,
      icon: string,
      label: "pause" | "resume" | "unloaded",
    ): IconButton[] =>
      entity && !isUnavailable(hass.states[entity])
        ? [
            {
              icon,
              label: t(hass, label),
              action: () => void hass.callService("button", "press", { entity_id: entity }),
            },
          ]
        : [];
    return [
      ...(state === "running" ? button(pause, "mdi:pause", "pause") : []),
      ...(state === "paused" ? button(resume, "mdi:play", "resume") : []),
      ...button(unload, "mdi:check", "unloaded"),
    ];
  }

  private due(what: string, tasks: string[] = []): TemplateResult {
    return html`<div class="row maintenance">
      <div class="caption">${what}</div>
      ${tasks.length > 0 ? html`<div class="tasks">${tasks.join(" · ")}</div>` : nothing}
    </div>`;
  }
}
