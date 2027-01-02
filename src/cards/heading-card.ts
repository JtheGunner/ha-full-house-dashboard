import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { checkOptions, requireOption } from "../core/card-options";
import { fieldTileFor, type FieldTopic } from "../core/discovery/field-topics";
import { t } from "../core/i18n";
import { hasOwnActivity } from "../core/topics/activity";
import { FIELD_TOPICS, maySeeFieldTopic } from "../core/topics/field-pages";
import type { HomeAssistant } from "../core/types";
import { cardStyles, configElement, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";

export interface HeadingCardConfig extends FullHouseCardConfig {
  heading: string;
  icon?: string;
  /** Stands only above tiles that not everybody sees, and hides with them; the list says which. */
  for_field_topics?: boolean | FieldTopic[];
  /** The same for the tile of Activity. */
  for_activity?: boolean;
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
    if (!hass || !(config?.for_field_topics || config?.for_activity)) return;
    const isForMe =
      this.isLookKnown &&
      ((config.for_field_topics && this.hasTile(hass, config.for_field_topics)) ||
        (config.for_activity && hasOwnActivity(hass, this.discovery(hass))));
    setHidden(this, !this.preview && !isForMe);
  }

  /** Without a list, as in a dashboard that was saved before there was one, any tile counts. */
  private hasTile(hass: HomeAssistant, topics: true | FieldTopic[]): boolean {
    const discovery = this.discovery(hass);
    const wanted = topics === true ? FIELD_TOPICS : topics;
    return wanted.some(
      (topic) =>
        maySeeFieldTopic(hass, this.dashboard, topic) &&
        fieldTileFor(discovery, topic) !== undefined,
    );
  }

  protected override render(): TemplateResult {
    const { heading, icon } = this.config ?? {};
    const mark = icon ? html`<ha-icon aria-hidden="true" .icon=${icon}></ha-icon>` : nothing;
    // No space inside the tag: without an icon the title holds its text and nothing else.
    return html`<h2>${mark}${heading}</h2>`;
  }
}
