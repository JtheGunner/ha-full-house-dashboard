import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { checkOptions, requireOption } from "../core/card-options";
import { tileFor } from "../core/discovery/discovery";
import { fieldTileFor, type FieldTopic } from "../core/discovery/field-topics";
import type { Tile } from "../core/discovery/layout";
import { t } from "../core/i18n";
import { hasOwnActivity } from "../core/topics/activity";
import { isFieldTopic, maySeeFieldTopics } from "../core/topics/field-pages";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";

export interface HeadingCardConfig extends FullHouseCardConfig {
  heading: string;
  icon?: string;
  /** The topics whose tiles stand below it. It hides while none of them has anything to show. */
  for_topics?: (Tile["topic"] | FieldTopic | "activity")[];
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
export const listHeading = (text: string, isBelow = false): TemplateResult =>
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
    if (!hass || !config?.for_topics) return;
    const isEmpty = !config.for_topics.some((topic) => this.hasTile(hass, topic));
    setHidden(this, !this.preview && isEmpty);
  }

  private hasTile(hass: HomeAssistant, topic: Tile["topic"] | FieldTopic | "activity"): boolean {
    const isForSome = topic === "activity" || isFieldTopic(topic);
    // Until the saved settings are known, such a tile is hidden as well, and any other is there.
    if (!this.isLookKnown) return !isForSome;
    const discovery = this.discovery(hass);
    if (topic === "activity") return hasOwnActivity(hass, discovery);
    if (!isFieldTopic(topic)) return tileFor(discovery, topic) !== undefined;
    return maySeeFieldTopics(hass, this.dashboard) && fieldTileFor(discovery, topic) !== undefined;
  }

  protected override render(): TemplateResult {
    const { heading, icon } = this.config ?? {};
    const mark = icon ? html`<ha-icon aria-hidden="true" .icon=${icon}></ha-icon>` : nothing;
    // No space inside the tag: without an icon the title holds its text and nothing else.
    return html`<h2>${mark}${heading}</h2>`;
  }
}
