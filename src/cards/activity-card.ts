import { html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { hasPageValues, type PersonalDevice } from "../core/discovery/personal";
import { EveryMinute } from "../core/every-minute";
import { TOPIC_PATHS } from "../core/navigate";
import {
  ACTIVITY_ICON,
  activityOf,
  myDevices,
  watchedOfActivity,
  withPast,
} from "../core/topics/activity";
import { activitySummary } from "../core/topics/activity-text";
import { nameOfPageField } from "../core/topics/field-pages";
import type { HomeAssistant } from "../core/types";
import { ActivityPast } from "./activity-past";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";
import { topicTileStyles } from "./topic-card";

/**
 * The tile of Activity: the steps of today. It hides itself from everybody whom the values are not
 * about, because a dashboard can be the same for all.
 */
export class ActivityCard extends FullHouseCard<FullHouseCardConfig> {
  static override styles = [cardStyles, topicTileStyles, hiddenStyles];

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;

  private readonly past = new ActivityPast(this, (hass) => withPast(this.devices(hass)));

  constructor() {
    super();
    // At midnight, the steps are those of yesterday without a new state.
    new EveryMinute(this);
  }

  /** Until the saved settings are known, they could have left everything out. */
  private devices(hass: HomeAssistant): PersonalDevice[] {
    return this.isLookKnown ? myDevices(hass, this.discovery(hass)).filter(hasPageValues) : [];
  }

  protected override watched(hass: HomeAssistant): string[] {
    return watchedOfActivity(this.devices(hass));
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.hass) setHidden(this, this.devices(this.hass).length === 0 && !this.preview);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const devices = hass ? this.devices(hass) : [];
    if (!hass || devices.length === 0) return nothing;
    const now = new Date();
    const hasWeight = !this.dashboard.topics?.hide_weight;
    const activity = activityOf(hass, devices, this.past.of(hass, now), now, { hasWeight });
    const { figure, line } = activitySummary(hass, activity, now);
    return html`<div class="surface quiet">
      <span class="icon"><ha-icon .icon=${ACTIVITY_ICON}></ha-icon></span>
      ${this.pageButton(
        TOPIC_PATHS.activity,
        html`<span class="name">${nameOfPageField(hass, this.dashboard, "activity")}</span>
          ${figure ? html`<span class="figure">${figure}</span>` : nothing}
          <span class="label">${line}</span>`,
      )}
    </div>`;
  }
}
