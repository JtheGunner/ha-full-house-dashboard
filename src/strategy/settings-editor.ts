import { css, html, LitElement, nothing, unsafeCSS, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { repeat } from "lit/directives/repeat.js";
import { discoveryFor, homeOf } from "../cards/base-card";
import type { StyleBackground } from "../core/background";
import { existingPages, PAGE_ICON, pagesOf, sortedPages, type Page } from "../core/bar";
import {
  entityIdOf,
  type PageField,
  validateConfig,
  viewPath,
  type FullHouseConfig,
  type MomentConfig,
  type ViewConfig,
} from "../core/config";
import { parseColor } from "../core/color";
import { HA_THEME_CSS } from "../core/ha-theme";
import { POPUP_DOMAINS } from "../core/home-model";
import { t, type LocaleKey } from "../core/i18n";
import { connectLights, keepLightsApart, pairProblem, storedPairs } from "../core/light-pairs-edit";
import { friendlyName } from "../core/names";
import { HOME_PATH, TOPIC_PATHS } from "../core/navigate";
import { moveItem, type EditScope } from "../core/popup-edit";
import {
  addPage,
  changeBackground,
  changePage,
  changePages,
  changePopup,
  changeRoom,
  changeSettings,
  hideEntities,
  leaveOutHints,
  hideInBar,
  isPathTaken,
  orderBar,
  orderRooms,
  popupEntries,
  removePage,
  removePopup,
  resetBarOrder,
  roomEntries,
  withoutEmptyPopups,
  type RoomEntry,
} from "../core/settings-edit";
import { onDashboardAnswer, shownDashboard } from "../core/shown-dashboard";
import { SOLID_SURFACES } from "../core/surfaces";
import { hideWeight, nameField, showToEveryone } from "../core/topics-edit";
import { ACTIVITY_ICON } from "../core/topics/activity";
import { ACCENT, applyLook, STYLE_NAMES, styleOf } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
import type { CardsChanged } from "../popup/editor/cards-editor";
import { editorStyles, listStyles } from "../popup/editor/editor-styles";
import { loadEditorElements } from "../popup/editor/ha-elements";
import { SortController } from "../popup/editor/sort-controller";
import { form, partStyles, row, text, tool, type List, type Values } from "./settings-parts";

type MomentChanged = CustomEvent<{ moment: MomentConfig; isValid: boolean }>;

/** The pages for administrators; what is good to know has its own name and is for everybody. */
const NAMED_PAGES = ["development", "technology"] as const satisfies PageField[];
const PARSERS: Record<string, (value: unknown) => unknown> = {
  title: text,
  name: text,
  icon: text,
  path: (value) => text(value).trim(),
  weather: text,
  color: (value) => fromRgb(value),
  accent_color: (value) => fromRgb(value),
};

/** The changed fields of a form as they are stored. */
const stored = (changed: Values): Values =>
  Object.fromEntries(
    Object.entries(changed).map(([name, value]) => [name, PARSERS[name]?.(value) ?? value]),
  );

/**
 * "90, 160, 110" as the list that Home Assistant's colour field uses, and back.
 * In YAML the colour may also be a list, which the dashboard shows just as well.
 */
const toRgb = (color: string | number[] | undefined): number[] | undefined =>
  color === undefined ? undefined : String(color).split(",").map(Number);
const fromRgb = (value: unknown): string | undefined =>
  Array.isArray(value) ? value.join(", ") : undefined;
const STANDARD_ACCENT = parseColor(ACCENT.base)!.join(", ");

/**
 * The settings of the whole dashboard. Home Assistant shows them in its own dialog, which also
 * saves and offers the code.
 */
export class SettingsEditor extends LitElement {
  static override properties = {
    hass: { attribute: false },
    isTakenOver: { attribute: false },
    isInOwnDialog: { attribute: false },
    config: { state: true },
    opened: { state: true },
    hasForm: { state: true },
    message: { state: true },
    announcement: { state: true },
    draftPair: { state: true },
  };

  static override styles = [
    editorStyles,
    listStyles,
    partStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        color: var(--fh-text);
        font-family: var(--fh-font);
        ${SOLID_SURFACES}
        /* No device is shown here, so there is no colour of a kind either. */
        --fh-accent-foreign: var(--fh-accent-text);
        ${unsafeCSS(HA_THEME_CSS)}
      }
      details {
        border-radius: var(--fh-radius);
        background: var(--fh-popup);
      }
      .found-link {
        display: grid;
        gap: 4px;
      }
      .found {
        color: inherit;
        text-decoration: none;
        background: var(--fh-popup);
      }
      .found:focus-visible {
        outline: 2px solid var(--fh-accent-text);
        outline-offset: 2px;
      }
      summary,
      .found {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 52px;
        padding: 0 16px;
        border-radius: var(--fh-radius);
        font-size: 17px;
        font-weight: 600;
        cursor: pointer;
        list-style: none;
        --mdc-icon-size: 22px;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      .arrow {
        margin-inline-start: auto;
      }
      summary .arrow {
        transition: transform 0.2s;
      }
      details[open] .arrow {
        transform: rotate(180deg);
      }
      .content {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
        padding: 4px 12px 16px;
      }
      .problem {
        position: sticky;
        top: 0;
        z-index: 2;
        margin: 0;
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.5;
        border-radius: var(--fh-radius-control);
        background: color-mix(in srgb, var(--fh-warning) 14%, var(--fh-surface-solid));
      }
      .refused {
        margin: 0;
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.5;
        border-radius: var(--fh-radius-control);
        background: color-mix(in srgb, var(--fh-warning) 14%, var(--fh-surface-solid));
      }
      @media (prefers-reduced-motion: reduce) {
        summary .arrow {
          transition: none;
        }
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  /** Home Assistant has taken control: what only the strategy can do is not offered. */
  declare isTakenOver: boolean;
  /** Our own dialog is around it, which asks before changes are lost. */
  declare isInOwnDialog: boolean;
  /** What is on screen; it may contain something that cannot be saved yet. */
  declare config: FullHouseConfig | undefined;
  /** The row whose details are shown, such as "rooms/kitchen". */
  declare opened: string | undefined;
  /** Whether Home Assistant's form is there; unknown while it loads. */
  declare hasForm: boolean | undefined;
  /** Why the latest change does not count yet. */
  declare message: string;
  declare announcement: string;
  /** Two lights that are being chosen; one alone is nothing to store yet. */
  declare draftPair: { switch?: string; lamp?: string };

  /** What Home Assistant has, as text; it hands every change back. */
  private known = "";
  private isCodeInvalid = false;
  /** The same of the moment area, whose rows open and close apart from the others. */
  private isMomentCodeInvalid = false;
  /** Counts the configurations from outside; the moment area begins anew with each. */
  private revision = 0;
  private stopListening: (() => void) | undefined;
  /** One per page; neither place nor address stays the same while a page is changed. */
  private pageKeys: number[] = [];
  private lastPageKey = 0;
  /** How the bar knows a page while its address is that of another one, by its key. */
  private readonly pathsInBar = new Map<number, string>();
  private readonly sort = new SortController(this, (list, from, to) =>
    list === "rooms"
      ? this.moveRoom(from, to)
      : list === "bar"
        ? this.moveInBar(from, to)
        : this.movePage(from, to),
  );

  constructor() {
    super();
    this.isTakenOver = false;
    this.isInOwnDialog = false;
    this.message = "";
    this.announcement = "";
    this.draftPair = {};
  }

  /** Throws for a configuration that is not valid; Home Assistant then shows its code. */
  setConfig(config: FullHouseConfig): void {
    validateConfig(config, this.hass);
    const known = JSON.stringify(config);
    if (known === this.known) return;
    this.known = known;
    this.config = config;
    this.pageKeys = (config.views ?? []).map(() => this.newPageKey());
    this.pathsInBar.clear();
    this.opened = undefined;
    this.message = "";
    this.draftPair = {};
    this.isCodeInvalid = false;
    this.isMomentCodeInvalid = false;
    this.revision += 1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.stopListening = onDashboardAnswer(() => this.requestUpdate());
    void loadEditorElements().then(({ form }) => (this.hasForm = form));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
  }

  protected override willUpdate(): void {
    // The dashboard behind the dialog sets the look; only one that shows an error does not.
    if (this.hass && this.config && !document.documentElement.dataset.fhStyle)
      applyLook(this.hass, this.config);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    if (!hass || !config) return nothing;
    if (this.hasForm === undefined) return html`<p class="note">${t(hass, "loading")}</p>`;
    const problem = this.message
      ? html`<p class="problem" role="alert">${this.message}</p>`
      : nothing;
    // The colours of a background need no form of Home Assistant.
    if (!this.hasForm)
      return html`${problem}
        <p class="note">${t(hass, "no_form")}</p>
        ${this.background(hass, config)}`;
    return html`${problem}
      ${this.group("general", "mdi:tune-variant", this.general(hass, config), true)}
      ${this.group("style_and_background", "mdi:palette-outline", this.look(hass, config))}
      ${this.group("rooms", "mdi:floor-plan", this.rooms(hass, config))}
      ${this.group("moment", "mdi:clock-star-four-points-outline", this.moment(hass, config))}
      ${this.group("light_pairs", "mdi:light-switch", this.lightPairs(hass, config))}
      ${this.group("hidden_devices", "mdi:eye-off-outline", this.hiddenDevices(hass, config))}
      ${this.group("left_out_hints", "mdi:bell-off-outline", this.leftOutHints(hass, config))}
      ${
        this.isTakenOver
          ? nothing
          : this.group("pages", "mdi:file-document-multiple-outline", this.pages(hass, config))
      }
      ${this.bar(hass, config)} ${this.fieldPages(hass, config)} ${this.activity(hass, config)}
      ${this.group("popups", "mdi:card-text-outline", this.popups(hass, config))}
      ${this.foundLink(hass, config)}
      <div class="announcement" aria-live="polite">${this.announcement}</div>`;
  }

  /**
   * The way to "What was found" and the switch that hides it. Only the page behind the dialog tells
   * which dashboard this is, so the link is missing where that is another one. Both dialogs close
   * for a link.
   */
  private foundLink(hass: HomeAssistant, config: FullHouseConfig): TemplateResult | typeof nothing {
    const shown = shownDashboard(hass);
    const hasPage =
      typeof shown === "object" && shown.canSavePopups && shown.hasPage(TOPIC_PATHS.found);
    // A dashboard that builds itself always has the page, whichever one is behind the dialog.
    if (this.isTakenOver && !hasPage) return nothing;
    const dashboard = window.location.pathname.split("/")[1] ?? "";
    // Our own dialog asks before it drops changes.
    const isLost =
      hasPage && !this.isInOwnDialog && JSON.stringify(shown.config) !== JSON.stringify(config);
    return html`<div class="found-link">
      ${
        hasPage && !config.hide_found
          ? html`<a class="found" href="/${dashboard}/${TOPIC_PATHS.found}">
                <ha-icon icon="mdi:text-search"></ha-icon>${t(hass, "found")}
                <ha-icon class="arrow" icon="mdi:chevron-right"></ha-icon>
              </a>
              <p class="note">${t(hass, isLost ? "found_unsaved" : "found_link_note")}</p>`
          : nothing
      }
      ${form(
        hass,
        [
          {
            name: "hide_found",
            label: "hide_found",
            helper: "hide_found_note",
            selector: { boolean: {} },
          },
        ],
        { hide_found: config.hide_found === true },
        (changed) => this.change(changeSettings(config, changed)),
      )}
    </div>`;
  }

  private list(hass: HomeAssistant): List {
    return { hass, sort: this.sort, opened: this.opened, open: (id) => this.open(id) };
  }

  private group(
    title: LocaleKey,
    icon: string,
    content: TemplateResult,
    isOpen = false,
  ): TemplateResult {
    return html`<details data-group=${title} ?open=${isOpen}>
      <summary>
        <ha-icon .icon=${icon}></ha-icon>${t(this.hass!, title)}
        <ha-icon class="arrow" icon="mdi:chevron-down"></ha-icon>
      </summary>
      <div class="content">${content}</div>
    </details>`;
  }

  private general(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    return form(
      hass,
      [
        { name: "title", label: "title", selector: { text: {} } },
        {
          name: "weather",
          label: "weather",
          selector: { entity: { filter: { domain: "weather" } } },
        },
      ],
      { title: config.title, weather: config.weather },
      (changed) => this.changeFields(config, changed),
    );
  }

  /** The style, its colour and its background. They stay together: the last two depend on the style. */
  private look(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const styles = STYLE_NAMES.map((value) => ({ value, label: t(hass, `style_${value}`) }));
    const accent = {
      name: "accent_color",
      label: "accent_color",
      selector: { color_rgb: {} },
    } as const;
    const themeColor = {
      name: "theme_color",
      label: "theme_color",
      selector: { boolean: {} },
    } as const;
    const isFocus = styleOf(config) === "focus";
    const isLamplight = styleOf(config) === "lamplight";
    return html`${form(
      hass,
      [
        {
          name: "style",
          label: "style",
          selector: { select: { mode: "dropdown", options: styles } },
        },
        ...(isFocus ? [accent] : []),
        ...(isLamplight ? [themeColor] : []),
      ],
      {
        style: styleOf(config),
        ...(isFocus && { accent_color: toRgb(config.accent_color ?? STANDARD_ACCENT) }),
        ...(isLamplight && { theme_color: config.theme_color === true }),
      },
      (changed) => this.changeFields(config, changed),
    )}
    ${
      isFocus && config.accent_color
        ? html`<button
            class="reset-accent"
            @click=${() => this.change(changeSettings(config, { accent_color: undefined }))}
          >
            <ha-icon icon="mdi:restore"></ha-icon>${t(hass, "standard_color")}
          </button>`
        : nothing
    }
    ${this.background(hass, config)}`;
  }

  /** Stores fields of the general settings or of the look. */
  private changeFields(config: FullHouseConfig, changed: Values): void {
    const next = stored(changed);
    // The default is not worth an entry, and neither is the former name for it.
    if ((changed.style ?? styleOf(config)) === styleOf({})) next.style = undefined;
    if (next.accent_color === STANDARD_ACCENT) next.accent_color = undefined;
    this.change(changeSettings(config, next));
  }

  private background(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    return html`<fh-background-settings
      .hass=${hass}
      .config=${config}
      @background-changed=${({ detail }: CustomEvent<{ value: StyleBackground | undefined }>) =>
        this.change(changeBackground(this.config!, styleOf(this.config!), detail.value))}
    ></fh-background-settings>`;
  }

  private rooms(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const { isTakenOver } = this;
    const rooms = roomEntries(hass, config).filter((room) => !(isTakenOver && room.isHidden));
    // Devices without a room are on the home view, so "no rooms yet" would not fit.
    const hasDevices =
      rooms.length > 0 || discoveryFor(hass, config).layout.unassigned.entities.length > 0;
    const note = isTakenOver ? "rooms_note_taken_over" : "rooms_note";
    return html`<p class="note">${t(hass, hasDevices ? note : "no_rooms")}</p>
      <ul data-list="rooms" @keydown=${this.sort.onKey}>
        ${repeat(
          rooms,
          ({ id }) => id,
          (room) => this.room(hass, config, room),
        )}
      </ul>
      ${
        config.room_order && !isTakenOver
          ? html`<button
              class="reset-order"
              @click=${() => this.change(changeSettings(config, { room_order: undefined }))}
            >
              <ha-icon icon="mdi:sort-alphabetical-ascending"></ha-icon>${t(hass, "sort_by_name")}
            </button>`
          : nothing
      }`;
  }

  private room(hass: HomeAssistant, config: FullHouseConfig, room: RoomEntry): TemplateResult {
    const own = config.rooms?.[room.id];
    const values = { name: own?.name, icon: own?.icon, color: toRgb(room.color) };
    return row(this.list(hass), {
      list: "rooms",
      key: room.id,
      label: room.name,
      isHidden: room.isHidden,
      isSortable: !this.isTakenOver,
      head: html`<ha-icon class="room" .icon=${room.icon}></ha-icon>`,
      tools: this.isTakenOver
        ? nothing
        : tool(
            hass,
            room.isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline",
            room.isHidden ? "show" : "hide",
            room.name,
            () => this.change(changeRoom(config, room.id, { hide: !room.isHidden })),
          ),
      details: () =>
        html`${form(
          hass,
          [
            { name: "name", label: "name", selector: { text: {} } },
            { name: "icon", label: "icon", selector: { icon: {} } },
            { name: "color", label: "room_color", selector: { color_rgb: {} } },
          ],
          values,
          (changed) => this.change(changeRoom(config, room.id, stored(changed))),
        )}
        ${
          own?.color
            ? html`<button
                class="reset-color"
                @click=${() => this.change(changeRoom(config, room.id, { color: undefined }))}
              >
                ${t(hass, "automatic_color")}
              </button>`
            : nothing
        }`,
    });
  }

  private moment(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const shown = shownDashboard(hass);
    // As long as nobody knows, the card may well be there.
    const hasCard = typeof shown !== "object" || shown.byHand?.hasMomentCard !== false;
    return html`${keyed(
      this.revision,
      html`<fh-moment-settings
        .hass=${hass}
        .config=${config}
        .isTakenOver=${this.isTakenOver}
        .hasCard=${hasCard}
        @fh-moment-changed=${({ detail }: MomentChanged) => {
          this.isMomentCodeInvalid = !detail.isValid;
          this.change(changeSettings(this.config!, { moment: detail.moment }));
        }}
      ></fh-moment-settings>`,
    )}`;
  }

  private lightPairs(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const { draftPair } = this;
    const { lightPairs } = homeOf(hass, config);
    const nameOf = (id: string): string => friendlyName(hass.states[id], id);
    const refused =
      draftPair.switch && draftPair.lamp
        ? pairProblem(hass, config, draftPair.switch, draftPair.lamp)
        : undefined;
    const lights = { entity: { filter: { domain: "light" } } };
    return html`<p class="note">${t(hass, "light_pairs_note")}</p>
      <ul data-list="light_pairs">
        ${repeat(
          storedPairs(config),
          ([switchId]) => switchId,
          ([switchId, lampId]) =>
            row(this.list(hass), {
              list: "light_pairs",
              key: switchId,
              label: nameOf(lampId),
              note: t(hass, switchId in lightPairs ? "pair_switched_by" : "pair_rests", {
                name: nameOf(switchId),
              }),
              tools: tool(hass, "mdi:link-off", "release", nameOf(lampId), () =>
                this.change(keepLightsApart(config, switchId)),
              ),
            }),
        )}
      </ul>
      ${form(
        hass,
        [
          { name: "switch", label: "pair_switch", selector: lights },
          { name: "lamp", label: "pair_lamp", selector: lights },
        ],
        draftPair,
        (changed) => this.choosePair(hass, config, changed),
      )}
      ${refused ? html`<p class="refused" role="alert">${t(hass, refused)}</p>` : nothing}`;
  }

  /** Connects two lights as soon as both are chosen and fit; else they stay in the fields. */
  private choosePair(hass: HomeAssistant, config: FullHouseConfig, changed: Values): void {
    const draft = { ...this.draftPair, ...changed };
    const { switch: switchId, lamp } = draft;
    this.draftPair = draft;
    if (!switchId || !lamp || pairProblem(hass, config, switchId, lamp)) return;
    this.draftPair = {};
    this.change(connectLights(config, switchId, lamp));
  }

  private hiddenDevices(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    return html`<p class="note">
        ${t(hass, this.isTakenOver ? "hidden_note_taken_over" : "hidden_note")}
      </p>
      ${form(
        hass,
        [{ name: "hide", label: "entities", selector: { entity: { multiple: true } } }],
        { hide: (config.hide ?? []).map(entityIdOf) },
        ({ hide }) => this.change(hideEntities(config, Array.isArray(hide) ? hide : [])),
      )}`;
  }

  private leftOutHints(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    return html`<p class="note">${t(hass, "left_out_hints_note")}</p>
      ${form(
        hass,
        [{ name: "leave_out", label: "entities", selector: { entity: { multiple: true } } }],
        { leave_out: (config.hints?.leave_out ?? []).map(entityIdOf) },
        ({ leave_out }) =>
          this.change(leaveOutHints(config, Array.isArray(leave_out) ? leave_out : [])),
      )}`;
  }

  private pages(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const views = config.views ?? [];
    return html`<p class="note">${t(hass, "pages_note")}</p>
      <ul data-list="pages" @keydown=${this.sort.onKey}>
        ${repeat(
          views,
          (_, index) => this.pageKeys[index],
          (view, index) => this.page(hass, config, view, index),
        )}
      </ul>
      <button class="add-page" @click=${this.addPage}>
        <ha-icon icon="mdi:plus"></ha-icon>${t(hass, "add_page")}
      </button>`;
  }

  private page(
    hass: HomeAssistant,
    config: FullHouseConfig,
    view: ViewConfig,
    index: number,
  ): TemplateResult {
    const key = String(this.pageKeys[index]);
    return row(this.list(hass), {
      list: "pages",
      key,
      label: text(view.title) || t(hass, "new_page"),
      isSortable: true,
      head: view.icon ? html`<ha-icon class="room" .icon=${view.icon}></ha-icon>` : nothing,
      tools: tool(hass, "mdi:delete-outline", "remove", view.title, () =>
        this.removePage(config, index),
      ),
      details: () =>
        html`${form(
          hass,
          [
            { name: "title", label: "title", selector: { text: {} } },
            { name: "icon", label: "icon", selector: { icon: {} } },
            { name: "path", label: "path", selector: { text: {} } },
          ],
          { title: view.title, icon: view.icon, path: viewPath(view, index) },
          (changed) => this.changePage(config, index, stored(changed)),
        )}
        ${
          view.sections
            ? html`<p class="note">${t(hass, "sections_note")}</p>`
            : html`<fh-cards-editor
                .hass=${hass}
                .cards=${view.cards ?? []}
                @fh-cards-changed=${(event: CardsChanged) => {
                  this.isCodeInvalid = !event.detail.isValid;
                  this.change(changePage(this.config!, index, { cards: event.detail.cards }));
                }}
              ></fh-cards-editor>`
        }`,
    });
  }

  /**
   * The pages that the bar can show besides the home page, in their order without a setting; nothing
   * where a dashboard that is edited by hand has no bar.
   */
  private pagesForBar(hass: HomeAssistant, config: FullHouseConfig): Page[] | undefined {
    const listed = (pages: Page[], hasPage: (path: string) => boolean): Page[] => {
      const paths = pages.map(({ path }) => path);
      // Every bar knows the same pages, and an address that is being typed can be another one's.
      return existingPages(
        config,
        pages.filter(({ path }, index) => path !== HOME_PATH && paths.indexOf(path) === index),
        hasPage,
      );
    };
    if (!this.isTakenOver)
      return listed(pagesOf(hass, config, discoveryFor(hass, config).layout), () => true);
    const shown = shownDashboard(hass);
    if (typeof shown !== "object" || !shown.bars?.size) return undefined;
    return listed([...shown.bars.values()].flat(), shown.hasPage);
  }

  private bar(hass: HomeAssistant, config: FullHouseConfig): TemplateResult | typeof nothing {
    const pages = this.pagesForBar(hass, config);
    if (!pages) return nothing;
    return this.group(
      "bar",
      "mdi:dock-bottom",
      html`<p class="note">${t(hass, pages.length > 0 ? "bar_note" : "bar_empty")}</p>
        <ul data-list="bar" @keydown=${this.sort.onKey}>
          ${repeat(
            sortedPages(config, pages),
            ({ path }) => path,
            (page) => this.pageInBar(hass, config, page),
          )}
        </ul>
        ${
          config.bar?.order
            ? html`<button class="reset-bar" @click=${() => this.change(resetBarOrder(config))}>
                <ha-icon icon="mdi:restore"></ha-icon>${t(hass, "default_order")}
              </button>`
            : nothing
        }`,
    );
  }

  /** The names of Projects and Technology, only where the home has something of them or they were changed. */
  private fieldPages(
    hass: HomeAssistant,
    config: FullHouseConfig,
  ): TemplateResult | typeof nothing {
    const { names = {}, show_to_everyone } = config.topics ?? {};
    const isChanged = show_to_everyone === true || NAMED_PAGES.some((name) => name in names);
    const { fields } = discoveryFor(hass, config).fields;
    const isFound = fields.some(({ name }) => (NAMED_PAGES as readonly string[]).includes(name));
    if (!isChanged && !isFound) return nothing;
    return this.group(
      "topic_projects_technology",
      "mdi:server-network",
      html`<p class="note">${t(hass, "field_pages_note")}</p>
        ${form(
          hass,
          [
            ...NAMED_PAGES.map((name) => ({
              name,
              label: `field_${name}` as const,
              selector: { text: {} },
            })),
            {
              name: "show_to_everyone",
              label: "show_to_everyone",
              helper: "show_to_everyone_note",
              selector: { boolean: {} },
            },
          ],
          {
            ...Object.fromEntries(NAMED_PAGES.map((name) => [name, names[name] ?? ""])),
            show_to_everyone: show_to_everyone === true,
          },
          (changed) => {
            let next = config;
            for (const name of NAMED_PAGES)
              if (name in changed) next = nameField(next, name, String(changed[name] ?? ""));
            if ("show_to_everyone" in changed)
              next = showToEveryone(next, changed.show_to_everyone === true);
            this.change(next);
          },
        )}`,
    );
  }

  /** Activity, only where a device tells about somebody or its settings were changed. */
  private activity(hass: HomeAssistant, config: FullHouseConfig): TemplateResult | typeof nothing {
    const { names, hide_weight } = config.topics ?? {};
    const isChanged = hide_weight === true || names?.activity !== undefined;
    if (!isChanged && discoveryFor(hass, config).personal.length === 0) return nothing;
    return this.group(
      "field_activity",
      ACTIVITY_ICON,
      html`<p class="note">${t(hass, "activity_note")}</p>
        ${form(
          hass,
          [
            { name: "name", label: "name", selector: { text: {} } },
            { name: "hide_weight", label: "hide_weight", selector: { boolean: {} } },
          ],
          { name: names?.activity ?? "", hide_weight: hide_weight === true },
          (changed) => {
            let next = config;
            if ("name" in changed) next = nameField(next, "activity", String(changed.name ?? ""));
            if ("hide_weight" in changed) next = hideWeight(next, changed.hide_weight === true);
            this.change(next);
          },
        )}`,
    );
  }

  private pageInBar(hass: HomeAssistant, config: FullHouseConfig, page: Page): TemplateResult {
    const isHidden = config.bar?.hide?.includes(page.path) === true;
    const label = text(page.title) || t(hass, "new_page");
    return row(this.list(hass), {
      list: "bar",
      key: page.path,
      label,
      isHidden,
      isSortable: true,
      head: html`<ha-icon class="room" .icon=${page.icon ?? PAGE_ICON}></ha-icon>`,
      tools: tool(
        hass,
        isHidden ? "mdi:eye-off-outline" : "mdi:eye-outline",
        isHidden ? "show" : "hide",
        label,
        () => this.change(hideInBar(config, page.path, !isHidden)),
      ),
    });
  }

  private popups(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const kinds = POPUP_DOMAINS.filter((kind) => !(kind in (config.popups?.domains ?? {}))).map(
      (value) => ({ value, label: this.kind(hass, value) }),
    );
    const add = (scope: EditScope, id: string): void => {
      if (!id || !this.open(`popups/${scope}/${id}`)) return;
      this.change(changePopup(config, scope, id, {}));
    };
    return html`<p class="note">${t(hass, "popups_note")}</p>
      <ul data-list="popups">
        ${repeat(
          popupEntries(config.popups),
          ({ scope, id }) => `${scope}/${id}`,
          ({ scope, id, popup }) =>
            row(this.list(hass), {
              list: "popups",
              key: `${scope}/${id}`,
              label: scope === "domains" ? this.kind(hass, id) : friendlyName(hass.states[id], id),
              note: t(hass, scope === "domains" ? "all_of_kind" : "only_this_device"),
              tools: tool(
                hass,
                "mdi:delete-outline",
                "reset",
                scope === "domains" ? this.kind(hass, id) : friendlyName(hass.states[id], id),
                () => this.change(removePopup(config, scope, id)),
              ),
              details: () =>
                html`${form(
                  hass,
                  [
                    { name: "title", label: "title", selector: { text: {} } },
                    { name: "icon", label: "icon", selector: { icon: {} } },
                  ],
                  { title: popup.title, icon: popup.icon },
                  (changed) => this.change(changePopup(config, scope, id, stored(changed))),
                )}
                ${
                  popup.sections || popup.add
                    ? html`<button
                        class="reset-content"
                        @click=${() =>
                          this.change(
                            changePopup(config, scope, id, { sections: undefined, add: undefined }),
                          )}
                      >
                        <ha-icon icon="mdi:restore"></ha-icon>${t(hass, "reset_content")}
                      </button>`
                    : nothing
                }`,
            }),
        )}
      </ul>
      ${form(
        hass,
        [
          { name: "entity", label: "add_popup_device", selector: { entity: {} } },
          {
            name: "kind",
            label: "add_popup_kind",
            selector: { select: { mode: "dropdown", options: kinds } },
          },
        ],
        {},
        ({ entity, kind }) => (entity ? add("entities", text(entity)) : add("domains", text(kind))),
      )}`;
  }

  private kind(hass: HomeAssistant, domain: string): string {
    return hass.localize?.(`component.${domain}.entity_component._.name`) || domain;
  }

  private moveRoom(from: number, to: number): void {
    const { hass, config } = this;
    if (!hass || !config) return;
    const rooms = moveItem(roomEntries(hass, config), from, to);
    this.announce(rooms[to]!.name, to, rooms.length);
    this.change(
      orderRooms(
        config,
        rooms.map(({ id }) => id),
      ),
    );
  }

  private moveInBar(from: number, to: number): void {
    const { hass, config } = this;
    const pages = hass && config && this.pagesForBar(hass, config);
    if (!pages) return;
    const sorted = moveItem(sortedPages(config, pages), from, to);
    this.announce(sorted[to]!.title, to, sorted.length);
    const pathsOf = (list: Page[]): string[] => list.map(({ path }) => path);
    this.change(orderBar(config, pathsOf(sorted), pathsOf(pages)));
  }

  /** Changes a page; the bar goes on knowing it, whatever address is typed on the way. */
  private changePage(config: FullHouseConfig, index: number, change: Partial<ViewConfig>): void {
    const key = this.pageKeys[index]!;
    const inBar = this.pathsInBar.get(key) ?? viewPath(config.views![index]!, index);
    if (change.path !== undefined) {
      if (isPathTaken(config, index, change.path)) this.pathsInBar.set(key, inBar);
      else this.pathsInBar.delete(key);
    }
    this.change(changePage(config, index, change, inBar));
  }

  private movePage(from: number, to: number): void {
    const { config } = this;
    if (!config) return;
    this.announce(config.views![from]!.title, to, config.views!.length);
    this.pageKeys = moveItem(this.pageKeys, from, to);
    this.change(changePages(config, (views) => moveItem(views, from, to)));
  }

  private removePage(config: FullHouseConfig, index: number): void {
    // Whatever is wrong with the code of this page goes with it.
    if (this.opened === `pages/${this.pageKeys[index]}`) {
      this.isCodeInvalid = false;
      this.opened = undefined;
    }
    const inBar = this.pathsInBar.get(this.pageKeys[index]!);
    this.pageKeys = this.pageKeys.filter((_, other) => other !== index);
    this.change(removePage(config, index, inBar));
  }

  private readonly addPage = (): void => {
    const { hass, config } = this;
    if (!hass || !config) return;
    const key = this.newPageKey();
    if (!this.open(`pages/${key}`)) return;
    this.pageKeys = [...this.pageKeys, key];
    this.change(addPage(config, t(hass, "new_page")));
  };

  private newPageKey(): number {
    this.lastPageKey += 1;
    return this.lastPageKey;
  }

  private announce(label: string, place: number, count: number): void {
    this.announcement = `${label}: ${place + 1} / ${count}`;
  }

  /** Opens another row, unless code would be lost that is not valid yet. */
  private open(row: string | undefined): boolean {
    if (this.isCodeInvalid) return false;
    this.opened = row;
    return true;
  }

  /** Tells our own dialog, which must not save while a change is held back. */
  private reportCheck(isValid: boolean): void {
    this.dispatchEvent(new CustomEvent("fh-settings-checked", { detail: { isValid } }));
  }

  /** Hands a change to Home Assistant, but only one that the dashboard can show. */
  private change(config: FullHouseConfig): void {
    const { hass } = this;
    if (!hass) return;
    this.config = config;
    const next = withoutEmptyPopups(config);
    try {
      if (this.isCodeInvalid || this.isMomentCodeInvalid) throw new Error(t(hass, "code_invalid"));
      validateConfig(next, hass);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const details = message.replace(/^Full House Dashboard: /, "");
      this.message = t(hass, "not_applied", { details });
      this.reportCheck(false);
      return;
    }
    this.message = "";
    this.reportCheck(true);
    const known = JSON.stringify(next);
    if (known === this.known) return;
    this.known = known;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: next },
        bubbles: true,
        composed: true,
      }),
    );
  }
}
