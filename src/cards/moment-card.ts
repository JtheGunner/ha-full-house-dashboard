import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import type { MomentContentView } from "../components/moment-content";
import {
  momentHead,
  momentHeadStyles,
  type MomentHead,
  type MomentTitle,
} from "../components/moment-head";
import { MomentLayers, momentLayerStyles, STAGE_PX, type Layer } from "../components/moment-layers";
import { Swipe, type SwipeStep } from "../components/swipe";
import { TapGuard } from "../components/tap-guard";
import type { MomentConfig } from "../core/config";
import { todaySources } from "../core/discovery/layout";
import { t } from "../core/i18n";
import { lastInputAt, watchInput } from "../core/last-input";
import {
  iconOf,
  momentAt,
  reasonOf,
  ruleCalendars,
  type Choice,
  type Moment,
} from "../core/moment/engine";
import {
  contentOf,
  hasContent,
  momentTiles,
  watchedByTiles,
  type TileContext,
} from "../core/moment/tiles";
import { LookTimer } from "../core/moment/look-timer";
import { turnOf, type Turn } from "../core/moment/turn";
import { around } from "../core/page";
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
import { notice, noticeStyles } from "./notice";
import { Subscription } from "./subscription";

type Height = NonNullable<MomentConfig["height"]>;

const HEAD_PX = 44;
/** How long a calendar that could still change the content is waited for. */
const ANSWER_MS = 2000;

const CALM = "(prefers-reduced-motion: reduce)";
/** Where the content of the area is shown or chosen. */
const OWN_PLACES = ["fh-moment-card", "fh-moment-content", "fh-moment-settings"];
/** What the previews show without settings. */
const AUTOMATIC: MomentConfig = {};

/** Whether a card is part of what the area shows, however deep in stacks and other cards. */
const isInOwnContent = ({ parentNode }: Node): boolean =>
  parentNode !== null && OWN_PLACES.some((name) => around(parentNode, name) !== undefined);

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
    noticeStyles,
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
      :host([nested]) {
        height: auto;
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
  });
  private isBrowsing = false;
  /** It would find the rule that shows it and show itself again, without end. */
  private isNested = false;
  /**
   * An input that the page does not hear of: whoever opens a page has just touched something, the
   * taps of a screen reader come without one, and so does the gesture that closes a popup.
   */
  private usedAt = -Infinity;
  private isInView = true;
  /** Nobody has seen the content since it was right: at first, and after nobody could see it. */
  private isFresh = true;
  private undecidedSince: number | undefined;
  /** The part with the focus before it was drawn anew. */
  private focused: Element | null | undefined;
  /** The card itself asks to be drawn, whatever has changed in the home at the same time. */
  private isLookDue = true;
  /** The entities of what is shown and of the rules. */
  private ids: string[] = [];
  private readonly clock = new LookTimer(() => this.requestUpdate());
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
    this.canShowEvents(hass) ? this.calendarsOfToday(hass) : this.events.known && [],
  );
  private readonly swipe = new Swipe(this, (step) => this.browse(step));
  private readonly taps = new TapGuard(this, () => this.layers.openSince);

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
    // Before the subscriptions begin. The place can be another one each time.
    this.isNested = isInOwnContent(this);
    this.toggleAttribute("nested", this.isNested);
    super.connectedCallback();
    this.requestUpdate();
    if (this.isNested) return;
    this.isInView = true;
    this.isFresh = true;
    this.undecidedSince = undefined;
    this.usedAt = Date.now();
    const onPopup = (): void => {
      this.usedAt = Date.now();
      this.requestUpdate();
    };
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
    // Also so that it is noted when the page was last used.
    const onInput = (): void => {
      if (this.clock.isLate) this.requestUpdate();
    };
    const stops = [watchInput(onInput), onPopupToggle(onPopup), this.watchView()];
    this.stopWatching = () => {
      document.removeEventListener("visibilitychange", onVisibility);
      this.calm.removeEventListener("change", onCalm);
      stops.forEach((stop) => stop());
    };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopWatching?.();
    this.stopWatching = undefined;
    this.clock.stop();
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
    if (this.isNested) return undefined;
    const { moment } = this.dashboard;
    if (this.preview) return moment ?? AUTOMATIC;
    return moment?.enabled ? moment : undefined;
  }

  /** Whether it is not known yet if there is an area at all. */
  private get isPending(): boolean {
    return !this.ownDashboard && this.answer === "pending";
  }

  private canShowEvents(hass: HomeAssistant): boolean {
    const { moment } = this;
    if (!moment) return false;
    const otherwise = contentOf({ key: "otherwise" }, this.context(hass));
    const contents = [...(moment.rules ?? []), otherwise];
    return contents.some(({ tiles }) => tiles?.includes("events"));
  }

  /** Also with the topic Today hidden: a rule that names the next event means it. */
  private calendarsOfToday(hass: HomeAssistant): string[] {
    return todaySources(this.discovery(hass).rated, this.dashboard.topics)?.calendars ?? [];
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
    if (name === undefined) this.isLookDue = true;
    super.requestUpdate(name, old);
    if (name !== "hass" || !this.hasUpdated) return;
    for (const layer of this.renderRoot.querySelectorAll<MomentContentView>(".layer:not(.own)"))
      layer.hass = this.hass;
  }

  /** Off the page it would start timers and subscriptions that nobody ends; it draws when it is back. */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    const isDue = this.isLookDue && this.hass !== undefined && this.config !== undefined;
    return this.isConnected && (isDue || super.shouldUpdate(changed));
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.size = this.moment?.height ?? "medium";
    setHidden(this, !this.isNested && !this.moment && !this.isPending);
  }

  /** Not in `willUpdate`, because the subscriptions follow a new home only after that. */
  protected override update(changed: PropertyValues): void {
    this.lookAround();
    this.focused = this.shadowRoot?.activeElement;
    super.update(changed);
  }

  protected override updated(): void {
    this.layers.awaitNext(
      () => this.renderRoot.querySelector<MomentContentView>(".layer.waiting")?.ready,
    );
    const { focused } = this;
    this.focused = undefined;
    // The focus must not go with what leaves.
    if (!focused || (focused.isConnected && !focused.hasAttribute("inert"))) return;
    const [dots, head] = [".dots", ".head"].map((part) =>
      this.renderRoot.querySelector<HTMLElement>(part),
    );
    (dots ?? head)?.focus({ preventScroll: true });
  }

  /** Finds out what applies now, and changes to it if this is the time. */
  private lookAround(): void {
    this.isLookDue = false;
    if (this.clock.isLate) this.isFresh = true;
    this.clock.stop();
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
      ...(this.canShowEvents(hass) ? this.calendarsOfToday(hass) : []),
      ...this.layers.all.flatMap(({ choice }) =>
        watchedByTiles(contentOf(choice, context).tiles ?? [], context),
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
    if (patience > 0) return this.clock.start(patience);
    const { layers } = this;
    if (!this.isSeen) layers.settle();
    // One change at a time; its end looks again.
    else if (layers.isBusy) return this.clock.start();
    if (layers.shown?.choice.key === found.current.key) this.isBrowsing = false;
    const turn = this.turn(found);
    this.isFresh = false;
    if (turn.do === "change" && turn.fade === "slow") layers.prepare(found.current, true, "slow");
    else if (turn.do === "change") {
      this.isBrowsing = false;
      layers.show(found.current);
    }
    this.clock.start(turn.do === "wait" ? turn.ms : undefined);
  }

  /** How much longer to wait for a calendar that could put another rule first. */
  private patience({ isUndecided }: Moment): number {
    if (!isUndecided) {
      this.undecidedSince = undefined;
      return 0;
    }
    // Not the time of day, which can be set back.
    this.undecidedSince ??= performance.now();
    return this.undecidedSince + ANSWER_MS - performance.now();
  }

  private get isSeen(): boolean {
    return !this.isFresh && this.isInView && !document.hidden;
  }

  private turn({ current }: Moment): Turn {
    const now = Date.now();
    return turnOf({
      now,
      // One that lies ahead is from before the clock was set back, and must not hide a later one.
      lastInput: Math.max(...[lastInputAt(), this.usedAt].filter((at) => at <= now)),
      isPopupOpen: isPopupOpen(),
      isSeen: this.isSeen,
      shown: this.layers.shown?.choice.key,
      current: current.key,
      isBrowsing: this.isBrowsing,
    });
  }

  /** Somebody may have come back to the page while the new content was made. */
  private isStillDue({ choice }: Layer): boolean {
    const { found } = this;
    if (found?.current.key !== choice.key || this.turn(found).do !== "change") return false;
    this.isBrowsing = false;
    return true;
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
    this.usedAt = Date.now();
    this.isBrowsing = !isBack;
    if (target.key !== shown.choice.key)
      layers.prepare(isBack ? found.current : target, isBack, "quick");
    this.requestUpdate();
  }

  private readonly openPopup = (target: PopupTarget): void => this.popup(target);

  private showAll(hass: HomeAssistant, choice: Choice): void {
    const [title, icon] = [nameOf(hass, choice), iconOf(choice)];
    this.popup({ title, icon, moment: contentOf(choice, this.context(hass)) });
  }

  private showAllState(): MomentHead["showAll"] {
    const { shown, leaving } = this.layers;
    const [isWanted, wasWanted] = [shown, leaving].map((layer) => layer && this.isCut(layer));
    if (isWanted) return wasWanted === false ? "entering" : "still";
    return wasWanted ? "leaving" : "none";
  }

  private isCut({ height = 0 }: Layer): boolean {
    // A browser may round up what fits exactly.
    return Math.floor(height) > STAGE_PX[this.size];
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, found, layers } = this;
    if (!hass || this.hidden) return nothing;
    if (this.isNested) return notice(hass, "moment_nested");
    const { all, shown, next } = layers;
    const isWhole = all.every((layer) => layer.height !== undefined && !this.isCut(layer));
    const context = this.context(hass);
    return html`<div class="moment ${layers.pace}">
      ${momentHead(hass, {
        titles: all.filter((layer) => layer !== next).map((one) => this.titleOf(hass, one)),
        choices: this.choices().map(({ key }) => ({
          isShown: key === shown?.choice.key,
          isCurrent: key === found?.current.key,
        })),
        showAll: this.showAllState(),
        onShowAll: () => shown && this.showAll(hass, shown.choice),
        onNext: () => this.browse("next"),
        onPointerDown: this.swipe.start,
      })}
      <div
        class="stage ${isWhole ? "whole" : ""}"
        @focusout=${this.onFocusOut}
        @click=${this.taps.onClick}
      >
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
    const { tiles, cards } = contentOf(layer.choice, context);
    // A card of others may have sliders or maps of its own.
    const isOwn = !cards?.length;
    const isAside = layer !== this.layers.shown;
    const isInert = isAside || this.layers.isVeiled;
    return html`<fh-moment-content
      class="layer ${this.layers.lookOf(layer)} ${isOwn ? "own" : ""}"
      ?inert=${isInert}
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
