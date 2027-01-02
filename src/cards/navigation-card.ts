import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { fieldTopicAt, PAGE_ICON, pagesInBar, topicAt, type Page } from "../core/bar";
import { viewPath } from "../core/config";
import { tileFor } from "../core/discovery/discovery";
import { fieldTileFor, type FieldTile } from "../core/discovery/field-topics";
import type { Tile } from "../core/discovery/layout";
import { EveryMinute } from "../core/every-minute";
import { t } from "../core/i18n";
import { navigate } from "../core/navigate";
import { adaptCards, adaptFrame, keepSpaceBelow } from "../core/page";
import { fieldNeeds, watchedOfField } from "../core/topics/field-summary";
import { dangerTellers } from "../core/topics/security";
import { countOf } from "../core/topics/summary";
import { watchedIn } from "../core/topics/watched";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { ReportWatch } from "./report-watch";

export interface NavigationCardConfig extends FullHouseCardConfig {
  pages: Page[];
  /** The path of the page this card is on; what has no place in the bar belongs to the home page. */
  current: string;
}

/** So many pages fit on a phone; with more, the bar scrolls. */
const FITTING = 5;

/** Scrolls the bar alone; `scrollIntoView` could move the page as well. */
function showCurrent(bar: HTMLElement): void {
  const page = bar.querySelector("[aria-current]");
  if (!page) return;
  const middleOf = (element: Element): number => {
    const { left, width } = element.getBoundingClientRect();
    return left + width / 2;
  };
  bar.scrollLeft += middleOf(page) - middleOf(bar);
}

/**
 * The bar at the bottom to change between pages. With only one page there is nothing to show; on the
 * pages of the user the card also gives the other cards the look of the dashboard.
 */
export class NavigationCard extends FullHouseCard<NavigationCardConfig> {
  static override styles = [
    cardStyles,
    css`
      :host {
        animation: none;
      }
      nav {
        position: fixed;
        z-index: 3;
        inset-inline: var(--ha-sidebar-width, 0px) 0;
        bottom: calc(14px + var(--safe-area-inset-bottom, 0px));
        display: flex;
        justify-content: center;
        padding: 0 14px;
        pointer-events: none;
      }
      .bar {
        display: flex;
        gap: 4px;
        max-width: 100%;
        box-sizing: border-box;
        padding: 6px;
        border-radius: var(--fh-radius);
        background: var(--fh-surface-solid);
        box-shadow: var(--fh-shadow-popup);
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        pointer-events: auto;
      }
      .page {
        position: relative;
        flex: 1 1 auto;
        display: grid;
        justify-items: center;
        gap: 2px;
        min-width: 62px;
        max-width: 140px;
        min-height: 52px;
        padding: 6px 2px;
        box-sizing: border-box;
        border-radius: calc(var(--fh-radius) - 6px);
        color: var(--fh-text-soft);
        font-size: 13px;
        font-weight: 600;
        transition:
          background 0.25s,
          color 0.25s;
        --mdc-icon-size: 22px;
      }
      /* Five pages share the width of a phone; a long name is cut. */
      .full .page {
        min-width: 44px;
      }
      .scrolls .page {
        flex-shrink: 0;
      }
      @media (min-width: 600px) {
        .bar .page {
          min-width: 76px;
          padding-inline: 12px;
        }
      }
      .title {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .page[aria-current] {
        background: var(--fh-control);
        color: var(--fh-text);
      }
      /* At the icon and out of the flow, so that the page keeps its size with every number. */
      .count {
        position: absolute;
        top: 2px;
        inset-inline-start: calc(50% + 5px);
        min-width: 18px;
        height: 18px;
        padding: 0 4px;
        border-radius: 9px;
        line-height: 18px;
        text-align: center;
        color: var(--fh-surface-solid);
        background: var(--fh-text);
      }
      .count.warning {
        color: var(--fh-on-warning);
        background: var(--fh-warning);
      }
    `,
  ];

  private restore: (() => void)[] = [];
  private releaseSpace: (() => void) | undefined;
  /** Whether the current page still has to be brought into view. */
  private isNew = true;

  constructor() {
    super();
    // A finished machine only reminds for a while.
    new EveryMinute(this);
    new ReportWatch(this, (hass) => dangerTellers(this.home(hass), this.discovery(hass)));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.adaptPage();
    this.isNew = true;
    this.requestUpdate(); // for the space, when Home Assistant puts the page back
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.leavePage();
    this.leaveSpace();
  }

  private adaptPage(): void {
    const { current } = this.config ?? {};
    const own = this.dashboard.views?.find((view, index) => viewPath(view, index) === current);
    const isPinned = own?.background === undefined;
    this.restore = [adaptFrame(this, { isEdited: this.preview, isPinned })];
    if (own) this.restore.push(adaptCards(this));
  }

  private leavePage(): void {
    for (const undo of this.restore) undo();
    this.restore = [];
  }

  private leaveSpace(): void {
    this.releaseSpace?.();
    this.releaseSpace = undefined;
  }

  protected override updated(changed: PropertyValues): void {
    if (!this.isConnected) return;
    if (changed.has("preview")) {
      this.leavePage();
      this.adaptPage();
    }
    const bar = this.renderRoot.querySelector<HTMLElement>(".bar");
    if (!bar) return this.leaveSpace();
    this.releaseSpace ??= keepSpaceBelow(this, "calc(84px + var(--safe-area-inset-bottom, 0px))");
    if (this.isNew) showCurrent(bar);
    this.isNew = false;
  }

  /** What the bar shows; nothing when the user has only one page. */
  private pages(hass: HomeAssistant): Page[] {
    const { pages = [] } = this.config ?? {};
    return pagesInBar(
      hass,
      this.dashboard,
      pages,
      (path) => this.hasPage(path),
      this.discovery(hass),
    );
  }

  /** What the page of a topic speaks of. */
  private tile(hass: HomeAssistant, { path }: Page): Tile | undefined {
    const topic = topicAt(path);
    return topic && tileFor(this.discovery(hass), topic);
  }

  private fieldTile(hass: HomeAssistant, { path }: Page): FieldTile | undefined {
    const topic = fieldTopicAt(path);
    return topic && fieldTileFor(this.discovery(hass), topic);
  }

  /** Takes no space in a view of columns. */
  override getCardSize(): number {
    return 0;
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(hass: HomeAssistant): string[] {
    return this.pages(hass).flatMap((page) => {
      const fieldTile = this.fieldTile(hass, page);
      if (fieldTile) return watchedOfField(fieldTile).needs;
      const tile = this.tile(hass, page);
      return tile ? [...watchedIn(hass, tile.household), ...watchedIn(hass, tile.security)] : [];
    });
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const pages = this.pages(hass);
    if (pages.length === 0) return nothing;
    const size = pages.length > FITTING ? "scrolls" : pages.length === FITTING ? "full" : "";
    return html`<nav aria-label=${t(hass, "pages")}>
      <div class="bar ${size}">
        ${repeat(
          pages,
          ({ path }) => path,
          (page) =>
            html`<button
              class="page"
              aria-current=${page.path === config.current ? "page" : nothing}
              @click=${() => navigate(this, page.path)}
            >
              <ha-icon .icon=${page.icon ?? PAGE_ICON}></ha-icon>
              <span class="title">${page.title}</span> ${this.count(hass, page)}
            </button>`,
        )}
      </div>
    </nav>`;
  }

  /** What is open or needs the user there. */
  private count(hass: HomeAssistant, page: Page): TemplateResult | typeof nothing {
    const { count, isWarning } = this.countAt(hass, page);
    if (count === 0) return nothing;
    return html`<span class="count ${isWarning ? "warning" : ""}">${count}</span>`;
  }

  private countAt(hass: HomeAssistant, page: Page): { count: number; isWarning: boolean } {
    const now = new Date();
    const fieldTile = this.fieldTile(hass, page);
    if (fieldTile) return { count: fieldNeeds(hass, fieldTile).length, isWarning: false };
    const tile = this.tile(hass, page);
    return tile ? countOf(hass, this.dashboard, tile, now) : { count: 0, isWarning: false };
  }
}
