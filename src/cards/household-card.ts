import { css, html, nothing, type TemplateResult } from "lit";
import { warningStyle } from "../core/accent";
import type { Rated } from "../core/discovery/rating";
import { EveryMinute } from "../core/every-minute";
import { asTitle, t } from "../core/i18n";
import { modeOf, styleOf } from "../core/tokens";
import { householdOf, type Line } from "../core/topics/household";
import { watchedIn } from "../core/topics/watched";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard } from "./base-card";
import { headingStyles, listHeading } from "./heading-card";
import { lineList, lineListStyles, SteadyLines, type TopicPageConfig } from "./line-list";

const DONE_ICON = "mdi:check";

/** What stays of a line whose reason is gone. */
const settled = (line: Line, text: string): Line => ({
  ...line,
  text,
  icon: DONE_ICON,
  level: undefined,
  isWarning: false,
});

/** What needs the user in the household, what cannot be reached, and what is good. */
export class HouseholdCard extends FullHouseCard<TopicPageConfig> {
  static override styles = [
    cardStyles,
    headingStyles,
    lineListStyles,
    css`
      .empty {
        display: grid;
        align-items: center;
        min-height: 64px;
        padding: 10px 16px;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
    `,
  ];

  private needs = new SteadyLines();
  private silent = new SteadyLines();
  private fine = new SteadyLines();

  constructor() {
    super();
    // A finished machine only reminds for a while.
    new EveryMinute(this);
  }

  /** Home Assistant keeps a page that was shown; when it is opened again, its lines are sorted anew. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.needs = new SteadyLines();
    this.silent = new SteadyLines();
    this.fine = new SteadyLines();
    this.requestUpdate();
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  private items(hass: HomeAssistant): Rated[] {
    return this.discovery(hass).items.household;
  }

  protected override watched(hass: HomeAssistant): string[] {
    return watchedIn(hass, this.items(hass));
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    const items = hass && this.items(hass);
    if (!items || items.length === 0) return nothing;
    const { needs, silent, fine } = this.lines(hass, items);
    const heading = (title: string): TemplateResult =>
      listHeading(title, this.config?.below_heading);
    const list = (title: string, lines: Line[]): TemplateResult | typeof nothing =>
      lines.length === 0
        ? nothing
        : html`${heading(title)} ${lineList(hass, lines, (entityId) => this.popup({ entityId }))}`;
    const needsTitle = asTitle(t(hass, "needs_you"));
    const isAllDone = needs.length + silent.length === 0;
    return html`<div class="page" style=${warningStyle(styleOf(this.dashboard), modeOf(hass))}>
      ${
        isAllDone
          ? html`${heading(needsTitle)}
              <div class="surface empty">${t(hass, "all_done")}</div>`
          : list(needsTitle, needs)
      }
      ${list(asTitle(t(hass, "not_reachable")), silent)} ${list(t(hass, "all_good"), fine)}
    </div>`;
  }

  /** Every line keeps its place while the page is open, unless a more urgent list takes it. */
  private lines(hass: HomeAssistant, items: Rated[]): Record<"needs" | "silent" | "fine", Line[]> {
    const view = householdOf(hass, this.dashboard, items, new Date());
    const present = new Set(items.flatMap(({ thing }) => thing.facts.map(({ id }) => id)));
    const taken = new Set<string>();
    const take = (steady: SteadyLines, lines: Line[], done: (line: Line) => Line): Line[] => {
      const isFree = ({ entity }: Line): boolean => present.has(entity) && !taken.has(entity);
      const shown = steady.update(lines.filter(isFree), done).filter(isFree);
      for (const { entity } of shown) taken.add(entity);
      return shown;
    };
    const unreachable = new Map(view.silent.map((line) => [line.entity, line]));
    return {
      needs: take(
        this.needs,
        view.needs,
        (line) => unreachable.get(line.entity) ?? settled(line, t(hass, "done")),
      ),
      silent: take(this.silent, view.silent, (line) => settled(line, t(hass, "reachable_again"))),
      // Only its levels can be missing here; an outdated one must not look current.
      fine: take(this.fine, view.fine, (line) => ({ ...line, text: "–", level: undefined })),
    };
  }
}
