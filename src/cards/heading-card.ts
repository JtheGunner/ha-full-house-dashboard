import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { checkOptions, requireOption } from "../core/card-options";
import { tileFor } from "../core/discovery/discovery";
import { fieldTileFor, type FieldTopic } from "../core/discovery/field-topics";
import type { Tile } from "../core/discovery/layout";
import { t } from "../core/i18n";
import { hasOwnActivity } from "../core/topics/activity";
import { FIELD_TOPICS, isFieldTopic, maySeeFieldTopic } from "../core/topics/field-pages";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";

type HeadedTopic = Tile["topic"] | FieldTopic | "activity";

export interface HeadingCardConfig extends FullHouseCardConfig {
  heading: string;
  icon?: string;
  /** The topics whose tiles stand below it. It hides while none of them has anything to show. */
  for_topics?: HeadedTopic[];
  /** What dashboards have that were saved before there was `for_topics`; `true` means any of them. */
  for_field_topics?: boolean | FieldTopic[];
  for_activity?: boolean;
}

/** Nothing where the heading always stands, such as one that the user wrote. */
function topicsBelow(config: HeadingCardConfig): HeadedTopic[] | undefined {
  const { for_topics, for_field_topics: fields, for_activity } = config;
  if (for_topics) return for_topics;
  if (!fields && !for_activity) return undefined;
  const ofFields = fields === true ? FIELD_TOPICS : fields || [];
  return [...ofFields, ...(for_activity ? (["activity"] as const) : [])];
}

export const headingStyles = css`
  h2,
  h3 {
    margin: 12px 4px 4px;
    font-size: 18px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
`;

/** The title of a list, one level lower where a section with a heading holds it. Both look the same. */
export const listHeading = (text: string | TemplateResult, isBelow = false): TemplateResult =>
  isBelow ? html`<h3>${text}</h3>` : html`<h2>${text}</h2>`;

/** The title of a group, in the font of the dashboard. */
export class HeadingCard extends FullHouseCard<HeadingCardConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    hiddenStyles,
    css`
      ha-icon {
        display: inline-flex;
        margin-right: 8px;
        vertical-align: -4px;
        --mdc-icon-size: 20px;
      }
    `,
  ];

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;

  static getStubConfig(hass: HomeAssistant): object {
    return { heading: t(hass, "heading") };
  }

  static getConfigElement(): Promise<HTMLElement> {
    return configElement("heading");
  }

  override setConfig(config: HeadingCardConfig): void {
    requireOption(config, "heading");
    checkOptions(config, { heading: "text", icon: "text" });
    super.setConfig(config);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return [];
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const { hass, config } = this;
    if (!hass || !config) return;
    const topics = topicsBelow(config);
    if (!topics) return;
    const isEmpty = !topics.some((topic) => this.hasTile(hass, topic));
    setHidden(this, !this.preview && isEmpty);
  }

  private hasTile(hass: HomeAssistant, topic: HeadedTopic): boolean {
    const isForSome = topic === "activity" || isFieldTopic(topic);
    // Until the saved settings are known, such a tile is hidden as well, and any other is there.
    if (!this.isLookKnown) return !isForSome;
    const discovery = this.discovery(hass);
    if (topic === "activity") return hasOwnActivity(hass, discovery);
    if (!isFieldTopic(topic)) return tileFor(discovery, topic) !== undefined;
    return (
      maySeeFieldTopic(hass, this.dashboard, topic) && fieldTileFor(discovery, topic) !== undefined
    );
  }

  protected override render(): TemplateResult {
    const { heading, icon } = this.config ?? {};
    const mark = icon ? html`<ha-icon aria-hidden="true" .icon=${icon}></ha-icon>` : nothing;
    // No space inside the tag: without an icon the title holds its text and nothing else.
    return html`<h2>${mark}${heading}</h2>`;
  }
}
