import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { discoveryFor, homeOf } from "../cards/base-card";
import { Subscription } from "../cards/subscription";
import {
  MOMENT_HEIGHTS,
  validateConfig,
  type FullHouseConfig,
  type MomentConfig,
  type MomentContent,
  type MomentRule,
} from "../core/config";
import { t } from "../core/i18n";
import {
  addRule,
  changeKind,
  changeMoment,
  changeOtherwise,
  changeRule,
  changeWhen,
  moveRule,
  removeRule,
  suggestRules,
  withSuggestions,
  type WhenType,
} from "../core/moment/edit";
import { iconOf, momentAt, ruleCalendars } from "../core/moment/engine";
import { LookTimer } from "../core/moment/look-timer";
import { hasContent, isGoneForGood, type TileContext } from "../core/moment/tiles";
import { isHiddenValue } from "../core/discovery/personal";
import { memoryAfter, whenOf, type FormMemory } from "../core/moment/when-fields";
import { joined, whenText } from "../core/moment/when-text";
import { moveItem } from "../core/popup-edit";
import { changeSettings } from "../core/settings-edit";
import { domainOf } from "../core/state";
import { watchEachCalendar, type CalendarsKnown } from "../core/topics/event-store";
import { dayOf } from "../core/topics/events";
import type { HomeAssistant } from "../core/types";
import type { CardsChanged } from "../popup/editor/cards-editor";
import { editorStyles, listStyles } from "../popup/editor/editor-styles";
import { SortController } from "../popup/editor/sort-controller";
import { contentForm, ruleForm, type ContentKind } from "./moment-rule-form";
import { form, partStyles, row, text, tool, type List } from "./settings-parts";

const LIST = "moment";
/** The key of the last row; the others have numbers. */
const OTHERWISE = "otherwise";

/** The day at home. */
const todayAt = (hass: HomeAssistant): string => dayOf(hass, new Date());

/** What is being typed may be incomplete, and then nobody can say when it applies. */
function isValid(rule: MomentRule): boolean {
  try {
    validateConfig({ type: "", moment: { rules: [rule] } });
    return true;
  } catch {
    return false;
  }
}

/** The settings of the moment area. Every change is handed on, also one that is not valid yet. */
export class MomentSettings extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    isTakenOver: { attribute: false },
    hasCard: { attribute: false },
    opened: { state: true },
    announcement: { state: true },
    suggested: { state: true },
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
      }
      .suggested:empty {
        /* Stays in the page, so that a screen reader hears what it says later. */
        margin-top: -12px;
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare config: FullHouseConfig | undefined;
  /** Home Assistant has taken control, so nobody adds the card for the user. */
  declare isTakenOver: boolean;
  /** Whether the dashboard has the card of the area, as far as that is known. */
  declare hasCard: boolean;
  /** The row whose details are shown, such as "moment/2". */
  declare opened: string | undefined;
  declare announcement: string;
  /** What the button for suggestions did. */
  declare suggested: string;

  /** One per rule; its place changes when rules are sorted. */
  private keys: string[] = [];
  private lastKey = 0;
  /** What a row shows, tiles or cards, where the user chose it; an empty list is not stored. */
  private readonly kinds = new Map<string, ContentKind>();
  /** The tiles and cards of a row that are not shown any more, in case the user goes back. */
  private readonly kept = new Map<string, MomentContent>();
  /** Of the form of the open row. */
  private memory: FormMemory = {};
  /** The code of a card in the open row is not valid; it would be lost with another row. */
  private isCodeInvalid = false;
  private readonly clock = new LookTimer(() => this.requestUpdate());
  private readonly calendars = new Subscription<CalendarsKnown>(
    this,
    watchEachCalendar,
    // One that is gone or half chosen has nothing to tell.
    (hass) => ruleCalendars(this.moment).filter((id) => hass.states[id]),
  );
  private readonly sort = new SortController(this, (_, from, to) => this.move(from, to));

  constructor() {
    super();
    this.isTakenOver = false;
    this.hasCard = true;
    this.announcement = "";
    this.suggested = "";
  }

  private get moment(): MomentConfig {
    return this.config?.moment ?? {};
  }

  private get rules(): MomentRule[] {
    return this.moment.rules ?? [];
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.clock.stop();
  }

  /** Off the page it would start a timer and subscriptions that nobody ends. */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    return this.isConnected && super.shouldUpdate(changed);
  }

  protected override willUpdate(): void {
    const { length } = this.rules;
    this.keys = this.keys.slice(0, length);
    while (this.keys.length < length) this.keys.push(this.newKey());
  }

  protected override updated(): void {
    this.clock.start();
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config, moment } = this;
    if (!hass || !config) return nothing;
    const heights = MOMENT_HEIGHTS.map((value) => ({
      value,
      label: t(hass, `moment_height_${value}`),
    }));
    const card = t(hass, "card_moment_name");
    return html`<p class="note">${t(hass, "moment_note")}</p>
      ${
        this.isTakenOver && !this.hasCard
          ? html`<p class="note">${t(hass, "moment_needs_card", { card })}</p>`
          : nothing
      }
      ${form(
        hass,
        [
          { name: "enabled", label: "moment_enabled", selector: { boolean: {} } },
          {
            name: "height",
            label: "moment_height",
            selector: { select: { mode: "dropdown", options: heights } },
            required: true,
          },
        ],
        { enabled: moment.enabled === true, height: moment.height ?? "medium" },
        (changed) => this.change(changeMoment(this.moment, changed)),
      )}
      ${this.list(hass, config)}
      <div class="row">
        ${this.adding(hass, "time")} ${this.adding(hass, "date")}
        ${this.calendarsIn(hass).length > 0 ? this.adding(hass, "calendar") : nothing}
        <button class="suggest" @click=${this.suggest}>
          <ha-icon icon="mdi:auto-fix"></ha-icon>${t(hass, "moment_suggest")}
        </button>
      </div>
      <p class="note suggested" aria-live="polite">${this.suggested}</p>
      <div class="announcement" aria-live="polite">${this.announcement}</div>`;
  }

  private adding(hass: HomeAssistant, type: WhenType): TemplateResult {
    return html`<button class="add-${type}" @click=${() => this.add(type)}>
      <ha-icon icon="mdi:plus"></ha-icon>${t(hass, `moment_add_${type}`)}
    </button>`;
  }

  private list(hass: HomeAssistant, config: FullHouseConfig): TemplateResult {
    const { rules } = this;
    const context: TileContext = {
      hass,
      config,
      home: homeOf(hass, config),
      discovery: discoveryFor(hass, config),
      // Whether a tile is there does not depend on what it says or where it leads.
      events: { state: "loading", events: [] },
      now: new Date(),
      hasPage: () => false,
    };
    const known: CalendarsKnown = this.calendars.known ?? new Map();
    const { current, isUndecided } = momentAt(
      hass,
      this.moment,
      known,
      context.now,
      (rule) => isValid(rule) && hasContent(rule, context),
    );
    // A calendar that has not answered yet could still put another rule first.
    const nowIf = (key: string): string =>
      !isUndecided && current.key === key ? t(hass, "moment_now") : "";
    const isUnreadable = ({ when }: MomentRule): boolean =>
      when.type === "calendar" &&
      (!hass.states[when.calendar] || known.get(when.calendar)?.state === "failed");
    const statusOf = (rule: MomentRule, index: number): string => {
      if (isUnreadable(rule)) return t(hass, "moment_calendar_failed");
      if (!hasContent(rule, context)) return t(hass, "moment_no_content");
      return nowIf(String(index));
    };
    const noteOf = (rule: MomentRule, index: number): string =>
      isValid(rule) ? joined(whenText(hass, rule.when), statusOf(rule, index)) : "";
    const list: List = {
      hass,
      sort: this.sort,
      opened: this.opened,
      open: (id) => this.open(id),
    };
    return html`<ul data-list=${LIST} @keydown=${this.sort.onKey}>
      ${repeat(
        rules,
        (_, index) => this.keys[index],
        (rule, index) => this.rule(list, rule, this.keys[index]!, noteOf(rule, index)),
      )}
      ${row(list, {
        list: LIST,
        key: OTHERWISE,
        label: t(hass, "moment_else"),
        note: joined(
          nowIf(OTHERWISE),
          isGoneForGood(this.moment.otherwise ?? {}, context) && t(hass, "moment_otherwise_gone"),
        ),
        head: html`<ha-icon class="room" .icon=${iconOf({})}></ha-icon>`,
        tools: nothing,
        details: () => this.content(hass, OTHERWISE, this.moment.otherwise ?? {}),
      })}
    </ul>`;
  }

  private rule(list: List, rule: MomentRule, key: string, note: string): TemplateResult {
    const { hass } = list;
    const label = this.nameOf(hass, rule);
    const today = todayAt(hass);
    /** The place may be another one by the time something is typed. */
    const change = (by: (moment: MomentConfig, index: number) => MomentConfig): void =>
      this.change(by(this.moment, this.keys.indexOf(key)));
    return row(list, {
      list: LIST,
      key,
      label,
      note,
      isSortable: true,
      head: html`<ha-icon class="room" .icon=${iconOf({ rule })}></ha-icon>`,
      tools: tool(hass, "mdi:delete-outline", "remove", label, () => this.removeRow(key)),
      details: () =>
        html`${ruleForm(
          hass,
          rule,
          { hasCalendars: this.calendarsIn(hass).length > 0, today, memory: this.memory },
          {
            rule: (changed) => change((moment, index) => changeRule(moment, index, changed)),
            kind: (type) => {
              this.memory = {};
              change((moment, index) =>
                changeKind(moment, index, type, this.calendarsIn(hass)[0], today),
              );
            },
            when: (changed) =>
              change((moment, index) => {
                const when = moment.rules?.[index]?.when;
                if (!when) return moment;
                const { memory } = this;
                this.memory = memoryAfter(when, changed, memory);
                return changeWhen(moment, index, whenOf(when, changed, today, memory));
              }),
          },
        )}
        ${this.content(hass, key, rule)}`,
    });
  }

  private content(hass: HomeAssistant, key: string, content: MomentContent): TemplateResult {
    const kind = this.kindOf(key, content);
    return contentForm(
      hass,
      content,
      { kind, isLocked: this.isCodeInvalid },
      {
        kind: (next) => {
          this.kept.set(key, { ...this.kept.get(key), [kind]: this.contentAt(key)[kind] });
          this.kinds.set(key, next);
          this.changeContent(key, { [next]: this.kept.get(key)?.[next] });
        },
        tiles: (change) =>
          this.changeContent(key, { tiles: change(this.contentAt(key).tiles ?? []) }),
        cards: ({ detail }: CardsChanged) => {
          // The editor may tell of its last state late, when its rule or its place is gone.
          const isGone = key !== OTHERWISE && !this.keys.includes(key);
          if (isGone || this.kinds.get(key) === "tiles") return;
          // That of a closed row has nothing on screen that could be lost.
          if (this.opened === `${LIST}/${key}`) this.isCodeInvalid = !detail.isValid;
          this.kinds.set(key, "cards");
          this.changeContent(key, { cards: detail.cards });
        },
      },
    );
  }

  private kindOf(key: string, { cards }: MomentContent): ContentKind {
    return this.kinds.get(key) ?? (cards ? "cards" : "tiles");
  }

  /** The content of a row as it is now, not as it was drawn last. */
  private contentAt(key: string): MomentContent {
    const content = key === OTHERWISE ? this.moment.otherwise : this.rules[this.keys.indexOf(key)];
    return content ?? {};
  }

  /** Sets the one kind of content and drops the other. */
  private changeContent(key: string, content: MomentContent): void {
    const change: MomentContent = { tiles: undefined, cards: undefined, ...content };
    this.change(
      key === OTHERWISE
        ? changeOtherwise(this.moment, change)
        : changeRule(this.moment, this.keys.indexOf(key), change),
    );
  }

  private nameOf(hass: HomeAssistant, { name }: MomentRule): string {
    return text(name) || t(hass, "moment_new_rule");
  }

  private newKey(): string {
    this.lastKey += 1;
    return String(this.lastKey);
  }

  /** What a new rule can begin with, without what is for somebody else only. */
  private calendarsIn(hass: HomeAssistant): string[] {
    const ids = Object.keys(hass.states).filter(
      (id) => domainOf(id) === "calendar" && !hass.entities[id]?.hidden,
    );
    if (ids.length === 0 || !this.config) return ids;
    const discovery = discoveryFor(hass, this.config);
    return ids.filter((id) => !isHiddenValue(hass, discovery, id));
  }

  private add(type: WhenType): void {
    const { hass } = this;
    if (!hass) return;
    const key = this.newKey();
    if (!this.open(`${LIST}/${key}`)) return;
    const { moment, index } = addRule(
      this.moment,
      type,
      t(hass, "moment_new_rule"),
      this.calendarsIn(hass)[0],
      todayAt(hass),
    );
    this.keys = [...this.keys.slice(0, index), key, ...this.keys.slice(index)];
    this.change(moment);
    void this.updateComplete.then(() => this.showRow(key));
  }

  /** Brings a new row into view and moves the focus there, so that it is announced. */
  private showRow(key: string): void {
    const added = this.renderRoot.querySelector(`li[data-key="${key}"] .row`);
    added?.scrollIntoView({ block: "center" });
    added?.querySelector("button")?.focus({ preventScroll: true });
  }

  private readonly suggest = (): void => {
    const { hass, config } = this;
    if (!hass || !config) return;
    const rules = suggestRules(hass, config, homeOf(hass, config), discoveryFor(hass, config));
    const { moment, added } = withSuggestions(this.moment, rules);
    if (added.length > 0) this.change(moment);
    this.suggested =
      added.length > 0
        ? t(hass, "moment_suggested", { names: added.join(", ") })
        : t(hass, "moment_suggested_none");
  };

  private move(from: number, target: number): void {
    const { hass, rules } = this;
    // Nothing goes below the last row, which is no rule.
    const to = Math.min(target, rules.length - 1);
    if (!hass || from === to) return;
    this.announcement = `${this.nameOf(hass, rules[from]!)}: ${to + 1} / ${rules.length}`;
    this.keys = moveItem(this.keys, from, to);
    this.change(moveRule(this.moment, from, to));
  }

  private removeRow(key: string): void {
    const index = this.keys.indexOf(key);
    // Whatever is wrong with the code of this rule goes with it.
    if (this.opened === `${LIST}/${key}`) {
      this.isCodeInvalid = false;
      this.opened = undefined;
    }
    this.keys = this.keys.filter((other) => other !== key);
    this.kinds.delete(key);
    this.kept.delete(key);
    this.change(removeRule(this.moment, index));
  }

  /** Opens another row, unless code would be lost that is not valid yet. */
  private open(id: string | undefined): boolean {
    if (this.isCodeInvalid) return false;
    this.opened = id;
    this.memory = {};
    return true;
  }

  private change(moment: MomentConfig): void {
    this.suggested = "";
    // At once, because the next change may come before the settings around hand this one back.
    this.config = changeSettings(this.config!, { moment });
    this.dispatchEvent(
      new CustomEvent("fh-moment-changed", { detail: { moment, isValid: !this.isCodeInvalid } }),
    );
  }
}
