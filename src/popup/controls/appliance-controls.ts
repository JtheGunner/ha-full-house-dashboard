import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { discoveryFor, EMPTY_CONFIG } from "../../cards/base-card";
import { progressBar, progressStyles } from "../../components/progress";
import type { FullHouseConfig } from "../../core/config";
import type { ProgramParts } from "../../core/discovery/abilities";
import { machineFor } from "../../core/discovery/discovery";
import { EveryMinute } from "../../core/every-minute";
import { asTitle, t } from "../../core/i18n";
import { isUnavailable } from "../../core/state";
import { dueMaintenance, machineOf, type MachineView } from "../../core/topics/machine";
import type { HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls, type IconButton } from "./base-controls";

type Line = "program" | "phase" | "done_at" | "progress" | "actions";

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
  /** What was shown since the popup was opened keeps its place, so that no button moves. */
  private readonly shown = new Set<Line>();

  constructor() {
    super();
    new EveryMinute(this);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("entity")) this.shown.clear();
  }

  protected override controls(hass: HomeAssistant): unknown[] {
    const machine = machineFor(discoveryFor(hass, this.dashboard ?? EMPTY_CONFIG), this.entity);
    if (!machine?.program) return [];
    const view = machineOf(hass, machine, new Date());
    const { name, figure, progress, program, phase, doneAt } = view;
    const buttons = this.actions(hass, machine.program, view.state);
    const tasks = dueMaintenance(hass, machine);
    return [
      this.time(hass, view),
      this.isKept("progress", progress !== undefined) ? progressBar(name, progress) : nothing,
      this.line("program", t(hass, "program"), program),
      this.line("phase", t(hass, "phase"), phase === figure ? undefined : phase),
      this.line("done_at", asTitle(t(hass, "done_at")), doneAt),
      this.isKept("actions", buttons.length > 0)
        ? html`<div class="actions">${this.buttons(buttons, true)}</div>`
        : nothing,
      tasks ? this.maintenance(hass, tasks) : nothing,
    ];
  }

  private isKept(line: Line, isKnown: boolean): boolean {
    if (isKnown) this.shown.add(line);
    return this.shown.has(line);
  }

  private line(line: Line, caption: string, value?: string): TemplateResult | typeof nothing {
    return this.isKept(line, value !== undefined)
      ? this.row(caption, value ?? "–", nothing)
      : nothing;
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

  private maintenance(hass: HomeAssistant, tasks: string[]): TemplateResult {
    return html`<div class="row maintenance">
      <div class="caption">${t(hass, "maintenance_due")}</div>
      ${tasks.length > 0 ? html`<div class="tasks">${tasks.join(" · ")}</div>` : nothing}
    </div>`;
  }
}
