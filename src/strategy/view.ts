import type { FullHouseConfig } from "../core/config";
import { t, type LocaleKey } from "../core/i18n";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";

export interface GeneratedSection {
  type: "grid";
  column_span?: number;
  cards: LovelaceCardConfig[];
}

export interface GeneratedView {
  title: string;
  path: string;
  type: "sections";
  icon?: string;
  subview?: boolean;
  max_columns: number;
  background: string;
  sections: GeneratedSection[];
  /** Beside the sections, or below them where there is only one column. */
  sidebar?: { sections: GeneratedSection[] };
}

export const BACKGROUND = "var(--fh-background)";

export const heading = (dashboard: FullHouseConfig, text: string): LovelaceCardConfig => ({
  type: "custom:fh-heading-card",
  dashboard,
  heading: text,
});

/** One section per kind of device, each a heading with its list. */
export const kindSections = (
  hass: HomeAssistant,
  dashboard: FullHouseConfig,
  groups: [LocaleKey, string[]][],
): GeneratedSection[] =>
  groups.map(([key, entities]) => ({
    type: "grid",
    cards: [
      heading(dashboard, t(hass, key)),
      { type: "custom:fh-devices-card", entities, dashboard },
    ],
  }));

/** A page below the home view: its title in the full width, then its sections side by side. */
export const subview = ({
  config,
  header,
  sections,
  ...view
}: Pick<GeneratedView, "title" | "path" | "icon" | "sections"> & {
  config: FullHouseConfig;
  /** What the header shows, see `HeaderCardConfig`. */
  header: { room: string } | { title: string };
}): GeneratedView => ({
  ...view,
  subview: true,
  type: "sections",
  max_columns: 3,
  background: BACKGROUND,
  sections: [
    {
      type: "grid",
      column_span: 3,
      cards: [
        {
          type: "custom:fh-header-card",
          dashboard: config,
          ...header,
          grid_options: { columns: "full" },
        },
      ],
    },
    ...sections,
  ],
});
