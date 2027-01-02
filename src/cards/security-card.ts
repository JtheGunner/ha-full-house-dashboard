import { css, html, nothing, type TemplateResult } from "lit";
import { warningStyle } from "../core/accent";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { modeOf, styleOf } from "../core/tokens";
import type { Line } from "../core/topics/household";
import {
  companionLines,
  everybodyIn,
  shownPersons,
  sourcesToCheck,
  sourcesToWatch,
} from "../core/topics/presence";
import { dangerTellers, securityOf, type SecurityView } from "../core/topics/security";
import { TOPIC_LOOKS } from "../core/topics/summary";
import { watchedIn } from "../core/topics/watched";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard } from "./base-card";
import { listHeading } from "./heading-card";
import { lineList, lineListStyles, type TopicPageConfig } from "./line-list";
import { PresenceCheck } from "./presence-check";
import { ReportWatch } from "./report-watch";

/** Danger, the alarm system, everything that can be open by room, and who is at home. */
export class SecurityCard extends FullHouseCard<TopicPageConfig> {
  static override styles = [
    cardStyles,
    lineListStyles,
    css`
      /* Smaller than the title of a section, below which it can stand. */
      h2,
      h3 {
        margin: 12px 4px 8px;
        font-size: 15px;
        line-height: 1.3;
        font-weight: 600;
      }
      section {
        min-width: 0;
      }
      .groups {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr));
        align-items: start;
        gap: 0 var(--fh-gap);
      }
      .danger {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 14px;
        min-height: 64px;
        padding: 10px 16px;
        font-size: 16px;
        line-height: 1.3;
        font-weight: 600;
      }
      .danger:focus-visible {
        outline-offset: -5px;
      }
      /* Both lines have space at any time, so an alarm moves nothing. */
      .danger .text {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }
      .danger.warning,
      .danger.warning .icon {
        color: var(--fh-warning-text);
      }
    `,
  ];

  private readonly presence = new PresenceCheck(this, (hass) => {
    const discovery = this.discovery(hass);
    return discovery.items.security.length > 0 ? sourcesToCheck(shownPersons(discovery)) : [];
  });

  constructor() {
    super();
    // A position becomes too old without a new state.
    new EveryMinute(this);
    new ReportWatch(this, (hass) => dangerTellers(this.home(hass), this.discovery(hass)));
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(hass: HomeAssistant): string[] {
    const discovery = this.discovery(hass);
    return [
      ...watchedIn(hass, discovery.items.security),
      ...sourcesToWatch(shownPersons(discovery)),
      ...discovery.layout.companions,
    ];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    const discovery = this.discovery(hass);
    const { items } = discovery;
    if (items.security.length === 0) return nothing;
    const everyone = everybodyIn(hass, discovery, this.presence.checks);
    const view = securityOf(hass, this.dashboard, items.security, everyone);
    const { danger, alarm, groups, people } = view;
    const list = (lines: Line[]): TemplateResult =>
      lineList(hass, lines, (entityId) => this.popup({ entityId }));
    const named = [
      ...groups,
      { name: t(hass, "people"), lines: [...people, ...companionLines(hass, discovery)] },
    ];
    return html`<div
      class="page"
      style=${warningStyle(styleOf(this.dashboard), modeOf(hass), this.dashboard.backgrounds)}
    >
      ${danger ? this.danger(hass, danger) : nothing} ${alarm ? list([alarm]) : nothing}
      <div class="groups">
        ${named
          .filter(({ lines }) => lines.length > 0)
          .map(
            ({ name, lines }) =>
              html`<section>
                ${listHeading(name, this.config?.below_heading)} ${list(lines)}
              </section>`,
          )}
      </div>
    </div>`;
  }

  private danger(
    hass: HomeAssistant,
    { text, isWarning, entities }: NonNullable<SecurityView["danger"]>,
  ): TemplateResult {
    const { icon } = TOPIC_LOOKS.security;
    const [first, ...others] = entities;
    const open = (): void =>
      this.popup(
        first !== undefined && others.length === 0
          ? { entityId: first }
          : { title: t(hass, "detectors"), icon, entities },
      );
    return html`<button class="danger surface ${isWarning ? "warning" : ""}" @click=${open}>
      <span class="icon">
        <ha-icon .icon=${isWarning ? "mdi:alert-outline" : icon}></ha-icon>
      </span>
      <span class="text">${text}</span>
    </button>`;
  }
}
