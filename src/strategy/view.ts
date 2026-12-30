import { HOME_CHIPS, type HeaderCardConfig } from "../cards/header-card";
import type { FullHouseConfig } from "../core/config";
import { t } from "../core/i18n";
import { BACKGROUND } from "../core/page";
import type { DeviceGroup } from "../core/room-groups";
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
  sidebar?: { sections: GeneratedSection[]; visibility?: Condition[] };
}

type Condition = Record<string, unknown>;

/**
 * When Home Assistant has only one column for a page and puts the sidebar below the sections, and
 * when it has several. It decides by the width of the page, not of the screen, so no query for the
 * screen would always agree with it.
 */
export const IN_ONE_COLUMN: Condition[] = [{ condition: "view_columns", max: 1 }];
export const IN_COLUMNS: Condition[] = [{ condition: "view_columns", min: 2 }];

export const heading = (dashboard: FullHouseConfig, text: string): LovelaceCardConfig => ({
  type: "custom:fh-heading-card",
  dashboard,
  heading: text,
});

/** One section per kind of device, each a heading with its list. */
export const kindSections = (
  hass: HomeAssistant,
  dashboard: FullHouseConfig,
  groups: DeviceGroup[],
): GeneratedSection[] =>
  groups.map(({ title, entities }) => ({
    type: "grid",
    cards: [
      heading(dashboard, t(hass, title)),
      { type: "custom:fh-devices-card", entities, dashboard },
    ],
  }));

/** The header of a page that is about neither the home nor a room: its title and nothing else. */
export const titleOnly = (title: string): Partial<HeaderCardConfig> => ({
  title,
  hide_date: true,
  hide_chips: [...HOME_CHIPS],
});

/**
 * A page below the home view: its title in the full width, with a note below it where there is one,
 * then its sections side by side.
 */
export const subview = ({
  config,
  header,
  note,
  sections,
  ...view
}: Pick<GeneratedView, "title" | "path" | "icon" | "sections"> & {
  config: FullHouseConfig;
  /** What the header shows, see `HeaderCardConfig`. */
  header: Pick<HeaderCardConfig, "room" | "title" | "hide_date" | "hide_chips">;
  note?: LovelaceCardConfig;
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
        ...(note ? [note] : []),
      ],
    },
    ...sections,
  ],
});
