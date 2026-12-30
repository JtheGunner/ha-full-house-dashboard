import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { MomentContentView } from "../components/moment-content";
import { momentHead, momentHeadStyles, type MomentTitle } from "../components/moment-head";
import { MomentLayers, momentLayerStyles, STAGE_PX, type Layer } from "../components/moment-layers";
import { Swipe, type SwipeStep } from "../components/swipe";
import type { MomentConfig, MomentContent, MomentRule } from "../core/config";
import { todaySources } from "../core/discovery/layout";
import { t } from "../core/i18n";
import { lastInputAt, watchInput } from "../core/last-input";
import { momentAt, reasonOf, ruleCalendars, type Choice, type Moment } from "../core/moment/engine";
import {
  contentOf,
  hasContent,
  momentTiles,
  watchedByTiles,
  type TileContext,
} from "../core/moment/tiles";
import { turnOf, type Turn } from "../core/moment/turn";
import {
  watchEachCalendar,
  watchEvents,
  type CalendarsKnown,
  type Events,
} from "../core/topics/event-store";
import type { HomeAssistant } from "../core/types";
import { isPopupOpen, onPopupToggle } from "../popup/back-button";
import type { PopupTarget } from "../popup/controller";
import { cardStyles, FullHouseCard, type FullHouseCardConfig } from "./base-card";
import { hiddenStyles, setHidden } from "./hiding";
import { Subscription } from "./subscription";

type Height = NonNullable<MomentConfig["height"]>;

const HEAD_PX = 44;
/** How long a calendar that could still change the content is waited for. */
const ANSWER_MS = 2000;
const MINUTE = 60_000;

const CALM = "(prefers-reduced-motion: reduce)";
/** What the previews show without settings. */
const AUTOMATIC: MomentConfig = {};

const KIND_ICONS: Record<MomentRule["when"]["type"], string> = {
  time: "mdi:clock-outline",
  date: "mdi:calendar-star",
  calendar: "mdi:calendar-search",
};
const iconOf = ({ rule }: Choice): string =>
  rule ? (rule.icon ?? KIND_ICONS[rule.when.type]) : "mdi:home-outline";

const nameOf = (hass: HomeAssistant, { rule }: Choice): string =>
  rule?.name ?? t(hass, "moment_otherwise");

/**
 * Shows what matters now, by the rules of the settings, in a place that never changes its size
 * and only when nobody is using the page.
 */
export class MomentCard extends FullHouseCard<FullHouseCardConfig> {
  static override properties = {
    size: { type: String, reflect: true },
  };

  static override styles = [
    cardStyles,
    momentHeadStyles,
    momentLayerStyles,
    css`
      :host {
        height: ${HEAD_PX + STAGE_PX.medium}px;
      }
      :host([size="small"]) {
        height: ${HEAD_PX + STAGE_PX.small}px;
      }
      :host([size="large"]) {
        height: ${HEAD_PX + STAGE_PX.large}px;
      }
    `,
    hiddenStyles,
  ];

  declare size: Height;

  /** Home Assistant would take a hidden card off the page, and it could not come back. */
  readonly connectedWhileHidden = true;

  /** What applies, as it was last looked at. */
  private found: Moment | undefined;
  private settings: MomentConfig | undefined;
  private readonly layers = new MomentLayers({
    requestUpdate: () => this.requestUpdate(),
    isCalm: () => this.calm.matches,
    isStillDue: (next) => this.isStillDue(next),
    onLeave: () => this.noteFocus(),
  });
  private isBrowsing = false;
  /** Not every tap comes with an input that the page hears of, such as that of a screen reader. */
  private browsedAt = -Infinity;
  private isInView = true;
  /** Nobody has seen the content since it was right: at first, and after nobody could see it. */
  private isFresh = true;
  private undecidedSince: number | undefined;
  private isFocusLeaving = false;
  /** The entities of what is shown and of the rules. */
  private ids: string[] = [];
  /** For the next look at the clock. */
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly calm = window.matchMedia(CALM);
  private stopWatching: (() => void) | undefined;

  private readonly calendars: Subscription<CalendarsKnown> = new Subscription(
    this,
    watchEachCalendar,
    () => {
      const { moment } = this;
      // Without any before, there is nothing to end either.
      return moment ? ruleCalendars(moment) : this.calendars.known && [];
    },
  );
  /** For the tile with the next event. */
  private readonly events: Subscription<Events> = new Subscription(this, watchEvents, (hass) =>
    this.canShowEvents ? this.calendarsOfToday(hass) : this.events.known && [],
  );
  private readonly swipe = new Swipe(this, (step) => this.browse(step));

  constructor() {
    super();
    this.size = "medium";
  }

  static getStubConfig(): object {
    return {};
  }

  override getCardSize(): number {
    return Math.ceil((HEAD_PX + STAGE_PX[this.moment?.height ?? "medium"]) / 50);
  }

  override getGridOptions(): Record<string, unknown> {
    return { columns: "full", rows: "auto" };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.isInView = true;
    this.isFresh = true;
    this.undecidedSince = undefined;
    const update = (): void => this.requestUpdate();
    const onVisibility = (): void => {
      if (!document.hidden) this.isFresh = true;
      this.requestUpdate();
    };
    const onCalm = (): void => {
      if (this.calm.matches && this.layers.leaving) this.layers.settle();
      this.requestUpdate();
    };
    document.addEventListener("visibilitychange", onVisibility);
    this.calm.addEventListener("change", onCalm);
    // Only while somebody listens is it noted when the page was last used.
    const stops = [watchInput(() => undefined), onPopupToggle(update), this.watchView()];
    this.stopWatching = () => {
      document.removeEventListener("visibilitychange", onVisibility);
      this.calm.removeEventListener("change", onCalm);
      stops.forEach((stop) => stop());
    };
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopWatching?.();
    clearTimeout(this.timer);
    this.layers.settle();
  }

  private watchView(): () => void {
    if (typeof IntersectionObserver === "undefined") return () => undefined;
    const observer = new IntersectionObserver((entries) => {
      const { isIntersecting } = entries.at(-1)!;
      if (isIntersecting === this.isInView) return;
      this.isInView = isIntersecting;
      if (isIntersecting) this.isFresh = true;
      this.requestUpdate();
    });
    observer.observe(this);
    return () => observer.disconnect();
  }

  /** The settings of the area where it is to be seen. */
  private get moment(): MomentConfig | undefined {
    const { moment } = this.dashboard;
    if (this.preview) return moment ?? AUTOMATIC;
    return moment?.enabled ? moment : undefined;
  }

  /** Whether it is not known yet if there is an area at all. */
  private get isPending(): boolean {
    return !this.ownDashboard && this.answer === "pending";
  }

  private get canShowEvents(): boolean {
    const { moment } = this;
    if (!moment) return false;
    const contents = [...(moment.rules ?? []), this.contentOf({ key: "otherwise" })];
    return contents.some(({ tiles }) => tiles?.includes("events"));
  }

  /** Also with the topic Today hidden: a rule that names the next event means it. */
  private calendarsOfToday(hass: HomeAssistant): string[] {
    return todaySources(this.discovery(hass).rated, this.dashboard.topics)?.calendars ?? [];
  }

  private contentOf(choice: Choice): MomentContent {
    return contentOf(choice, this.dashboard);
  }

  private context(hass: HomeAssistant): TileContext {
    return {
      hass,
      config: this.dashboard,
      home: this.home(hass),
      discovery: this.discovery(hass),
      events: this.events.known ?? { state: "loading", events: [] },
      now: new Date(),
      hasPage: (path) => this.hasPage(path),
    };
  }

  protected override watched(): string[] {
    return this.ids;
  }

  /** Cards of others get every change of the home, also those that this card has no use for. */
  override requestUpdate(name?: PropertyKey, old?: unknown): void {
    super.requestUpdate(name, old);
    if (name !== "hass" || !this.hasUpdated) return;
    for (const layer of this.renderRoot.querySelectorAll<MomentContentView>(".layer:not(.own)"))
      layer.hass = this.hass;
  }

  /** Off the page it would start timers and subscriptions that nobody ends; it draws when it is back. */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    return this.isConnected && super.shouldUpdate(changed);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.size = this.moment?.height ?? "medium";
    setHidden(this, !this.moment && !this.isPending);
  }

  /** Not in `willUpdate`, because the subscriptions follow a new home only after that. */
  protected override update(changed: PropertyValues): void {
    this.lookAround();
    super.update(changed);
  }

  protected override updated(): void {
    this.layers.awaitNext(
      () => this.renderRoot.querySelector<MomentContentView>(".layer.waiting")?.ready,
    );
    if (!this.isFocusLeaving) return;
    this.isFocusLeaving = false;
    const active = this.shadowRoot?.activeElement;
    if (active && !active.hasAttribute("inert")) return;
    const [dots, head] = [".dots", ".head"].map((part) =>
      this.renderRoot.querySelector<HTMLElement>(part),
    );
    (dots ?? head)?.focus({ preventScroll: true });
  }

  /** Finds out what applies now, and changes to it if this is the time. */
  private lookAround(): void {
    clearTimeout(this.timer);
    const { hass, moment } = this;
    this.takeSettings(moment);
    if (!hass || !moment) {
      this.layers.clear();
      this.found = this.undecidedSince = undefined;
      this.ids = [];
      return;
    }
    const context = this.context(hass);
    const known = this.calendars.known ?? new Map();
    const found = momentAt(hass, moment, known, context.now, (rule) => hasContent(rule, context));
    this.found = found;
    this.layers.refresh(found);
    this.act(found);
    this.ids = [
      ...ruleCalendars(moment),
      ...(this.canShowEvents ? this.calendarsOfToday(hass) : []),
      ...this.layers.all.flatMap(({ choice }) =>
        watchedByTiles(this.contentOf(choice).tiles ?? [], context),
      ),
    ];
  }

  private takeSettings(moment: MomentConfig | undefined): void {
    const { settings } = this;
    this.settings = moment;
    if (settings === moment || JSON.stringify(settings) === JSON.stringify(moment)) return;
    this.layers.outdate();
    this.isBrowsing = false;
    this.isFresh = true;
    this.undecidedSince = undefined;
  }

  private act(found: Moment): void {
    if (this.preview) {
      this.layers.settle();
      this.layers.show(found.current);
      return;
    }
    const patience = this.patience(found);
    if (patience > 0) return this.lookAgain(patience);
    const { layers } = this;
    if (!this.isSeen) layers.settle();
    // One change at a time; its end looks again.
    else if (layers.isBusy) return;
    if (layers.shown?.choice.key === found.current.key) this.isBrowsing = false;
    const turn = this.turn(found);
    this.isFresh = false;
    if (turn.do === "change" && turn.fade === "slow") layers.prepare(found.current, true, "slow");
    else if (turn.do === "change") {
      this.isBrowsing = false;
      layers.show(found.current);
    }
    this.lookAgain(turn.do === "wait" ? turn.ms : MINUTE);
  }

  /** How much longer to wait for a calendar that could put another rule first. */
  private patience({ isUndecided }: Moment): number {
    if (!isUndecided) {
      this.undecidedSince = undefined;
      return 0;
    }
    this.undecidedSince ??= Date.now();
    return this.undecidedSince + ANSWER_MS - Date.now();
  }

  private get isSeen(): boolean {
    return !this.isFresh && this.isInView && !document.hidden;
  }

  private turn({ current }: Moment): Turn {
    return turnOf({
      now: Date.now(),
      lastInput: Math.max(lastInputAt(), this.browsedAt),
      isPopupOpen: isPopupOpen(),
      isSeen: this.isSeen,
      shown: this.layers.shown?.choice.key,
      current: current.key,
      isBrowsing: this.isBrowsing,
    });
  }

  /** After `ms`, but at the next full minute at the latest, when another rule can begin. */
  private lookAgain(ms: number): void {
    const wait = Math.min(ms, MINUTE - (Date.now() % MINUTE));
    this.timer = setTimeout(() => this.requestUpdate(), wait);
  }

  /** Somebody may have come back to the page while the new content was made. */
  private isStillDue({ choice }: Layer): boolean {
    const { found } = this;
    if (found?.current.key !== choice.key || this.turn(found).do !== "change") return false;
    this.isBrowsing = false;
    return true;
  }

  /** Before the content goes: the focus must not go with it. */
  private noteFocus(): void {
    if (this.shadowRoot?.activeElement?.matches(".layer, .all")) this.isFocusLeaving = true;
  }

  /** What one can browse; what is shown keeps its place at the end when it is not of the day. */
  private choices(): Choice[] {
    const { found } = this;
    const { shown } = this.layers;
    if (!found || !shown) return [];
    const { day } = found;
    return day.some(({ key }) => key === shown.choice.key) ? day : [...day, shown.choice];
  }

  private browse(step: SwipeStep): void {
    const { found, layers } = this;
    const { shown } = layers;
    const choices = this.choices();
    if (this.preview || !found || !shown || choices.length < 2) return;
    // Tapped again before the content is there: from that one on.
    const from = layers.next && layers.pace === "quick" ? layers.next : shown;
    const place = choices.findIndex(({ key }) => key === from.choice.key);
    const { length: count } = choices;
    const target = choices[(place + (step === "next" ? 1 : count - 1)) % count]!;
    const isBack = target.key === found.current.key;
    layers.settle();
    this.browsedAt = Date.now();
    this.isBrowsing = !isBack;
    if (target.key !== shown.choice.key)
      layers.prepare(isBack ? found.current : target, isBack, "quick");
    this.requestUpdate();
  }

  private readonly openPopup = (target: PopupTarget): void => this.popup(target);

  private showAll(hass: HomeAssistant, choice: Choice): void {
    const [title, icon] = [nameOf(hass, choice), iconOf(choice)];
    this.popup({ title, icon, moment: this.contentOf(choice) });
  }

  private isCut({ height = 0 }: Layer): boolean {
    // A browser may round up what fits exactly.
    return Math.floor(height) > STAGE_PX[this.size];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, found, layers } = this;
    if (!hass || this.hidden) return nothing;
    const { all, shown, leaving, next } = layers;
    const isWhole = all.every((layer) => layer.height !== undefined && !this.isCut(layer));
    const isNewlyCut = leaving !== undefined && !this.isCut(leaving);
    const context = this.context(hass);
    return html`<div class="moment ${layers.pace}">
      ${momentHead(hass, {
        titles: all.filter((layer) => layer !== next).map((one) => this.titleOf(hass, one)),
        choices: this.choices().map(({ key }) => ({
          isShown: key === shown?.choice.key,
          isCurrent: key === found?.current.key,
        })),
        showAll: !shown || !this.isCut(shown) ? "none" : isNewlyCut ? "entering" : "still",
        onShowAll: () => shown && this.showAll(hass, shown.choice),
        onNext: () => this.browse("next"),
        onPointerDown: this.swipe.start,
      })}
      <div class="stage ${isWhole ? "whole" : ""}" @focusout=${this.onFocusOut}>
        ${repeat(
          all,
          ({ id }) => id,
          (layer) => this.drawLayer(context, layer),
        )}
      </div>
    </div>`;
  }

  private titleOf(hass: HomeAssistant, layer: Layer): MomentTitle {
    const { id, choice, isCurrent } = layer;
    return {
      id,
      icon: iconOf(choice),
      name: nameOf(hass, choice),
      reason: reasonOf(hass, choice, isCurrent),
      look: this.layers.lookOf(layer),
    };
  }

  private drawLayer(context: TileContext, layer: Layer): TemplateResult {
    const { tiles, cards } = this.contentOf(layer.choice);
    // A card of others may have sliders or maps of its own.
    const isOwn = !cards?.length;
    const isAside = layer !== this.layers.shown;
    return html`<fh-moment-content
      class="layer ${this.layers.lookOf(layer)} ${isOwn ? "own" : ""}"
      ?inert=${isAside}
      aria-hidden=${isAside ? "true" : nothing}
      .hass=${context.hass}
      .dashboard=${this.dashboard}
      .tiles=${tiles && momentTiles(tiles, context)}
      .cards=${cards}
      .popup=${this.openPopup}
      @fh-moment-size=${({ detail }: CustomEvent<{ height: number }>) => {
        layer.height = detail.height;
        this.requestUpdate();
      }}
      @pointerdown=${isOwn ? this.swipe.start : nothing}
    ></fh-moment-content>`;
  }

  /** The browser scrolls what is cut into view for the keyboard; afterwards it goes back. */
  private onFocusOut({ currentTarget }: FocusEvent): void {
    (currentTarget as Element).scrollTop = 0;
  }
}
