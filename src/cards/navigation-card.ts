import { css, html, nothing, type TemplateResult } from "lit";
import { t } from "../core/i18n";
import { navigate } from "../core/navigate";
import { adaptFrame, keepSpaceBelow } from "../core/page";
import type { HomeAssistant } from "../core/types";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";

/** A page of the dashboard as the bar shows it. */
export interface Page {
  title: string;
  path: string;
  icon?: string;
  /** As in Home Assistant: for nobody, or only for some users. */
  visible?: boolean | { user: string }[];
}

export interface NavigationCardConfig extends FullHouseCardConfig {
  pages: Page[];
  /** The path of the page this card is on; a room belongs to the home page. */
  current: string;
}

const isVisible = ({ visible }: Page, hass: HomeAssistant): boolean =>
  Array.isArray(visible) ? visible.some(({ user }) => user === hass.user?.id) : visible !== false;

/** The bar at the bottom to change between pages. With only one page there is nothing to show. */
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
        scrollbar-width: none;
        pointer-events: auto;
      }
      .page {
        flex: 1 0 auto;
        display: grid;
        justify-items: center;
        gap: 2px;
        min-width: 76px;
        max-width: 140px;
        min-height: 52px;
        padding: 6px 12px;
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
      .page span {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .page[aria-current] {
        background: var(--fh-control);
        color: var(--fh-text);
      }
    `,
  ];

  private restore: (() => void)[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    this.restore = [
      adaptFrame(this),
      keepSpaceBelow(this, "calc(84px + var(--safe-area-inset-bottom, 0px))"),
    ];
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const undo of this.restore) undo();
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  protected override watched(): string[] {
    return [];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    const pages = config.pages.filter((page) => isVisible(page, hass));
    if (pages.length < 2) return nothing;
    return html`<nav aria-label=${t(hass, "pages")}>
      <div class="bar">
        ${pages.map(
          ({ title, path, icon }) =>
            html`<button
              class="page"
              aria-current=${path === config.current ? "page" : nothing}
              @click=${() => navigate(this, path)}
            >
              <ha-icon .icon=${icon ?? "mdi:view-dashboard-outline"}></ha-icon>
              <span>${title}</span>
            </button>`,
        )}
      </div>
    </nav>`;
  }
}
