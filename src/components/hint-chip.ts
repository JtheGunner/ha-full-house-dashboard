import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { t } from "../core/i18n";
import type { Hint } from "../core/topics/hints";
import type { HomeAssistant } from "../core/types";
import { isPopupOpen, onPopupToggle } from "../popup/back-button";

const TURN_MS = 6000;
/** How long a text that is too long rests before and after it runs. */
const REST_MS = 2000;
/** The same for a hint that stays: its text runs again, but only now and then. */
const LONG_REST_MS = 30_000;
const PX_PER_SECOND = 40;
/** After a finger has left. */
const RESUME_MS = 4000;
const FADE_MS = 420;
/** The space beside the text, in which it fades out at the edges. */
const START_PX = 6;
const END_PX = 14;

const CALM = "(prefers-reduced-motion: reduce)";

const ring = (shape: TemplateResult<2>): TemplateResult =>
  html`<svg viewBox="0 0 34 34">${shape}</svg>`;
const CIRCLE = ring(svg`<circle cx="17" cy="17" r="15.75"></circle>`);
const LEFT_HALF = ring(svg`<path d="M17 1.25a15.75 15.75 0 0 0 0 31.5"></path>`);
const RIGHT_HALF = ring(svg`<path d="M17 1.25a15.75 15.75 0 0 1 0 31.5"></path>`);
/** Makes an end of the line round. */
const END = ring(svg`<circle cx="17" cy="1.25" r="1.25"></circle>`);

/** What keeps the chip as it is right now. */
type Hold = "mouse" | "finger" | "focus" | "page" | "place" | "popup";

/** One appearance of a hint, or of the text that there is none. */
interface Turn {
  id: number;
  hint?: Hint;
}

/**
 * Shows the hints one after the other. Everything that moves is a transform or an opacity, and one
 * timer per turn leads to the next; while nobody can see the chip, both rest.
 */
export class HintChip extends LitElement {
  static override properties = {
    hass: { attribute: false },
    hints: { attribute: false },
    isPending: { attribute: false },
    turn: { state: true },
    leaving: { state: true },
  };

  static override styles = css`
    :host {
      display: block;
      width: 340px;
      max-width: 100%;
    }
    button {
      display: flex;
      align-items: center;
      gap: 6px;
      box-sizing: border-box;
      width: 100%;
      height: 44px;
      padding: 0 16px 0 5px;
      border: 0;
      border-radius: 22px;
      font: inherit;
      font-size: 14px;
      line-height: 20px;
      text-align: start;
      color: var(--fh-text);
      background: var(--fh-surface);
      box-shadow: var(--fh-shadow);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background 0.4s,
        color 0.4s,
        scale 0.12s;
    }
    button:active {
      scale: 0.985;
    }
    button:focus-visible {
      outline: 2px solid var(--fh-accent-text);
      outline-offset: 2px;
    }
    .ring {
      position: relative;
      flex: none;
      width: 34px;
      height: 34px;
      color: var(--fh-warning-text);
      transition: color 0.4s;
      --mdc-icon-size: 18px;
    }
    .ring > * {
      position: absolute;
      inset: 0;
    }
    .ring svg {
      display: block;
      width: 34px;
      height: 34px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2.5;
    }
    .track {
      color: color-mix(in srgb, var(--fh-text) 12%, transparent);
    }
    .full,
    .progress {
      opacity: 0;
    }
    /* Each side shows one half of the ring, which turns out from behind the other side. */
    .side {
      position: absolute;
      inset: 0 0 0 50%;
      overflow: hidden;
    }
    .side + .side {
      inset: 0 50% 0 0;
    }
    .half {
      position: absolute;
      left: -17px;
    }
    .side + .side .half {
      left: 0;
    }
    .end {
      position: absolute;
      inset: 0;
    }
    .end circle {
      fill: currentColor;
      stroke: none;
    }
    .icon {
      display: grid;
      place-items: center;
    }
    .texts {
      position: relative;
      flex: 1;
      min-width: 0;
      height: 24px;
      overflow: hidden;
    }
    .texts.long {
      mask-image: linear-gradient(
        90deg,
        transparent,
        #000 ${START_PX}px calc(100% - ${END_PX}px),
        transparent
      );
    }
    .text {
      position: absolute;
      inset: 2px 0;
    }
    .run {
      position: absolute;
      left: ${START_PX}px;
      white-space: nowrap;
      color: var(--fh-text-soft);
      transition: color 0.4s;
    }
    b {
      font-weight: 600;
      color: var(--fh-text);
      transition: color 0.4s;
    }
    .count {
      flex: none;
      text-align: end;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
      color: var(--fh-text-soft);
    }
    .leaving {
      animation: leave ${FADE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    .text.entering {
      animation: rise ${FADE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    .icon.entering {
      animation: pop ${FADE_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    @keyframes leave {
      to {
        opacity: 0;
        transform: translateY(-18px);
      }
    }
    .icon.leaving {
      animation-name: vanish;
    }
    @keyframes vanish {
      to {
        opacity: 0;
        transform: scale(0.6);
      }
    }
    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(18px);
      }
    }
    @keyframes pop {
      from {
        opacity: 0;
        transform: scale(0.4);
      }
    }
    .calm {
      background: var(--fh-surface-rest);
      box-shadow: var(--fh-shadow-rest);
    }
    .calm .ring {
      color: var(--fh-text-soft);
    }
    .danger {
      background: var(--fh-warning);
    }
    .danger :is(.ring, .run, b, .count) {
      color: var(--fh-on-warning);
    }
    .danger .full {
      opacity: 1;
    }
    /* As wide as the page of a phone. */
    @media (max-width: 600px) {
      :host {
        width: 100%;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        transition: none !important;
        animation: none !important;
      }
      .leaving {
        display: none;
      }
      .run {
        max-width: calc(100% - ${START_PX}px);
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  `;

  declare hass: HomeAssistant | undefined;
  /** The most urgent first. */
  declare hints: Hint[];
  /** Whether the settings are not known yet: then there may be more hints than these. */
  declare isPending: boolean;
  declare turn: Turn | undefined;
  /** What was shown before, while it slides out. */
  declare leaving: Turn | undefined;

  /** The place of the hint that is shown; when it is gone, the one after it is there. */
  private index = 0;
  private lastId = 0;
  private isAgain = false;
  private isTurnOver = false;
  /** What the running turn was started for; it starts anew when one of these changes. */
  private started = "";
  private timer: ReturnType<typeof setTimeout> | undefined;
  private left = 0;
  private since = 0;
  private motions: Animation[] = [];
  private readonly holds = new Set<Hold>();
  private resumeTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly calm = window.matchMedia(CALM);
  private readonly sizes = new ResizeObserver(() => this.start());
  private readonly sight = new IntersectionObserver((entries) =>
    this.hold("place", !entries.at(-1)!.isIntersecting),
  );
  private stopListening: (() => void) | undefined;

  constructor() {
    super();
    this.hints = [];
    this.isPending = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const onVisibility = (): void => this.hold("page", document.hidden);
    const onPopup = (): void => this.hold("popup", isPopupOpen());
    const onCalm = (): void => this.start();
    document.addEventListener("visibilitychange", onVisibility);
    this.calm.addEventListener("change", onCalm);
    const stopPopup = onPopupToggle(onPopup);
    this.stopListening = () => {
      document.removeEventListener("visibilitychange", onVisibility);
      this.calm.removeEventListener("change", onCalm);
      stopPopup();
    };
    this.sight.observe(this);
    onVisibility();
    onPopup();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
    this.sight.disconnect();
    this.sizes.disconnect();
    clearTimeout(this.resumeTimer);
    this.stop();
    this.started = "";
    this.holds.clear();
  }

  private get isRotating(): boolean {
    return this.hints.length > 1 && !this.turn?.hint?.isDanger;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("hints") || !this.turn) this.follow();
  }

  /** Keeps the hint that is shown as long as it is there, unless there is a danger. */
  private follow(): void {
    const { hints, turn } = this;
    const same = hints.find(({ key }) => key === turn?.hint?.key);
    const danger = hints.find(({ isDanger }) => isDanger);
    const stays = same && (same.isDanger || !danger);
    const next = stays ? same : (danger ?? hints[this.index] ?? hints[0]);
    this.index = next ? hints.indexOf(next) : 0;
    if (turn && turn.hint?.key === next?.key) this.turn = { ...turn, hint: next };
    else this.show(next);
  }

  private show(hint: Hint | undefined): void {
    this.isAgain = this.turn !== undefined && this.turn.hint?.key === hint?.key;
    this.leaving = this.turn;
    this.turn = { id: ++this.lastId, hint };
  }

  private next(): void {
    this.isTurnOver = this.isRotating;
    if (this.isRotating) this.index = (this.index + 1) % this.hints.length;
    this.show(this.hints[this.index]);
  }

  protected override updated(): void {
    if (!this.isConnected) return;
    this.start();
    this.sizes.disconnect();
    for (const element of this.renderRoot.querySelectorAll(".texts, .text:not(.leaving) .run"))
      this.sizes.observe(element);
  }

  /** By how much the text is too long. */
  private measure(): number {
    const width = this.renderRoot.querySelector(".texts")?.clientWidth ?? 0;
    const text = this.renderRoot.querySelector(".text:not(.leaving) .run")?.scrollWidth ?? 0;
    return this.calm.matches || width === 0 || START_PX + text <= width
      ? 0
      : START_PX + text + END_PX - width;
  }

  /** Lets the turn begin, or begin anew when its text or its size is another one. */
  private start(): void {
    const { turn, isRotating } = this;
    if (!turn || !this.isConnected) return;
    const isCalm = this.calm.matches;
    const distance = this.measure();
    const wanted = [turn.id, isRotating, distance, isCalm].join();
    if (wanted === this.started) return;
    this.started = wanted;
    this.stop();
    this.renderRoot.querySelector(".texts")!.classList.toggle("long", distance > 0);
    const run = (distance / PX_PER_SECOND) * 1000;
    const rest = this.isAgain ? LONG_REST_MS : REST_MS;
    const total = distance > 0 ? Math.max(TURN_MS, rest + run + REST_MS) : TURN_MS;
    if (distance > 0)
      this.slide(".text:not(.leaving) .run", ["none", `translateX(${-distance}px)`], run, rest);
    if (isRotating && !isCalm) this.fillRing(total);
    this.isTurnOver = false;
    if (!isRotating && distance === 0) return;
    this.left = total;
    if (this.holds.size > 0) this.pauseMotions();
    else this.run();
  }

  private fillRing(total: number): void {
    const half = ["none", "rotate(180deg)"];
    this.play(".progress", [{ opacity: 1 }, { opacity: 1 }], { duration: total });
    this.slide(".side .half", half, total / 2);
    this.slide(".side + .side .half", half, total / 2, total / 2);
    // Its edge would shine through at the bottom before.
    this.play(".side + .side", { opacity: [0, 1] }, { duration: 1, delay: total / 2 });
    this.slide(".progress > .end:last-child", ["none", "rotate(360deg)"], total);
    if (this.isTurnOver)
      this.play(".full", [{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS });
  }

  private slide(selector: string, transform: string[], duration: number, delay = 0): void {
    this.play(selector, { transform }, { duration, delay });
  }

  private play(
    selector: string,
    frames: Keyframe[] | PropertyIndexedKeyframes,
    timing: KeyframeAnimationOptions,
  ): void {
    const element = this.renderRoot.querySelector(selector);
    if (element) this.motions.push(element.animate(frames, { fill: "both", ...timing }));
  }

  private run(): void {
    this.since = performance.now();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.next();
    }, this.left);
  }

  private stop(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.left = 0;
    for (const motion of this.motions) {
      const { target } = motion.effect as KeyframeEffect;
      // A text that slides out stays where it had run to.
      if (!target?.closest(".leaving")) motion.cancel();
    }
    this.motions = [];
  }

  private hold(reason: Hold, isHeld: boolean): void {
    const wasHeld = this.holds.size > 0;
    if (isHeld) this.holds.add(reason);
    else this.holds.delete(reason);
    if (wasHeld === this.holds.size > 0) return;
    if (!wasHeld) {
      // A change that is due already, because the browser was busy, comes right after the rest.
      if (this.timer !== undefined)
        this.left = Math.max(1, this.left - (performance.now() - this.since));
      clearTimeout(this.timer);
      this.timer = undefined;
      this.pauseMotions();
    } else {
      // One that has ended would begin again.
      for (const motion of this.motions) if (motion.playState === "paused") motion.play();
      if (this.left > 0) this.run();
    }
  }

  private pauseMotions(): void {
    for (const motion of this.motions) if (motion.playState === "running") motion.pause();
  }

  private onPointerEnter({ pointerType }: PointerEvent): void {
    if (pointerType === "mouse") return this.hold("mouse", true);
    clearTimeout(this.resumeTimer);
    this.hold("finger", true);
  }

  private onPointerLeave({ pointerType }: PointerEvent): void {
    if (pointerType === "mouse") return this.hold("mouse", false);
    clearTimeout(this.resumeTimer);
    this.resumeTimer = setTimeout(() => this.hold("finger", false), RESUME_MS);
  }

  private onFocus({ currentTarget }: FocusEvent): void {
    this.hold("focus", (currentTarget as Element).matches(":focus-visible"));
  }

  private nothingShown(hass: HomeAssistant): string {
    return t(hass, this.isPending ? "chip_hints" : "no_hints");
  }

  /** What a screen reader says; it does not follow the turns, only a danger is named. */
  private label(hass: HomeAssistant): string {
    const { length: count } = this.hints;
    if (count === 0) return this.nothingShown(hass);
    const hint = this.turn?.hint;
    if (!hint?.isDanger) return t(hass, "count_hints", { count });
    const danger = [hint.name, hint.text, hint.value].filter(Boolean).join(" · ");
    if (this.isPending) return danger;
    return t(hass, "count_hints_danger", { count, danger });
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, turn, leaving } = this;
    if (!hass || !turn) return nothing;
    const { length: count } = this.hints;
    const isDanger = turn.hint?.isDanger;
    const others = count > 1 ? `+${count - 1}` : "";
    const place = count > 1 ? `${this.index + 1}/${count}` : "";
    // As wide as the longest place, so that the text keeps its space.
    const digits = isDanger ? 0 : 2 * String(count).length + 1;
    const turns = leaving ? [leaving, turn] : [turn];
    // A hint that begins again keeps its icon.
    const icons = turns.filter(({ hint }, index) =>
      turns.slice(index + 1).every((later) => later.hint?.key !== hint?.key),
    );
    const look = (one: Turn): string => {
      if (one === leaving) return "leaving";
      return leaving ? "entering" : "";
    };
    return html`<button
      class=${isDanger ? "danger" : turn.hint ? "" : "calm"}
      aria-label=${this.label(hass)}
      aria-haspopup="dialog"
      @pointerenter=${this.onPointerEnter}
      @pointerleave=${this.onPointerLeave}
      @focus=${this.onFocus}
      @blur=${() => this.hold("focus", false)}
    >
      <span class="ring" aria-hidden="true">
        <span class="track">${CIRCLE}</span>
        <span class="full">${CIRCLE}</span>
        <span class="progress">
          <span class="side"><span class="half">${LEFT_HALF}</span></span>
          <span class="side"><span class="half">${RIGHT_HALF}</span></span>
          <span class="end">${END}</span>
          <span class="end">${END}</span>
        </span>
        ${repeat(
          icons,
          ({ hint }) => hint?.key,
          (one) =>
            html`<span class="icon ${icons.length > 1 ? look(one) : ""}">
              <ha-icon
                .icon=${one.hint?.icon ?? (this.isPending ? "mdi:bell-outline" : "mdi:check")}
              ></ha-icon>
            </span>`,
        )}
      </span>
      <span class="texts" aria-hidden="true">
        ${repeat(
          turns,
          ({ id }) => id,
          (one) => html`<span class="text ${look(one)}">${this.text(hass, one)}</span>`,
        )}
      </span>
      ${
        count > 1
          ? html`<span class="count" aria-hidden="true" style="min-width: ${digits}ch"
              >${isDanger ? others : place}</span
            >`
          : nothing
      }
    </button>`;
  }

  private text(hass: HomeAssistant, { hint }: Turn): TemplateResult {
    if (!hint) return html`<span class="run">${this.nothingShown(hass)}</span>`;
    const { name, text, brief, value, isDanger } = hint;
    // The values stand in the list; of a danger, the value is its place.
    const problem = [brief ?? text, isDanger && value].filter(Boolean).join(" · ");
    return html`<span class="run"><b>${name}</b> ${problem}</span>`;
  }
}
