import { css, html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { t } from "../core/i18n";
import type { HomeAssistant } from "../core/types";

/** With more choices than this, dots could not be told apart any more. */
const MAX_DOTS = 8;
/** Quieter than the one that is shown, and still seen on every page. */
export const DOT_OPACITY = 0.8;

/** What the head says about one content of the moment area. */
export interface MomentTitle {
  id: number;
  icon: string;
  name: string;
  /** Why it is shown; empty without a rule. */
  reason: string;
  /** The class of its part in a fade. */
  look: string;
}

export interface MomentHead {
  /** Two while one gives way to the other. */
  titles: MomentTitle[];
  /** One for each content of the day; both are true unless somebody browses. */
  choices: { isShown: boolean; isCurrent: boolean }[];
  /** Whether "Show all" is there, and whether it comes or goes with its content. */
  showAll: "none" | "still" | "entering" | "leaving";
  onShowAll: () => void;
  onNext: () => void;
  /** For a swipe that begins on the head. */
  onPointerDown: (event: PointerEvent) => void;
}

export const momentHeadStyles = css`
  /* Above the stage, whose edge reaches a little under it. */
  .head {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    height: 44px;
    touch-action: pan-y;
  }
  .head:focus {
    outline: none;
  }
  .head:focus-visible {
    border-radius: var(--fh-radius-control);
    outline: 2px solid var(--fh-accent-text);
    outline-offset: -2px;
  }
  .titles {
    flex: 1;
    display: grid;
    grid-template: 44px / minmax(0, 1fr);
    min-width: 0;
  }
  .title {
    grid-area: 1 / 1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding-inline-start: 4px;
  }
  .title ha-icon {
    flex: none;
    --mdc-icon-size: 20px;
  }
  /* Beside each other, or one below the other where the buttons leave little space. */
  .words {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    min-width: 0;
    max-height: 44px;
    overflow: hidden;
  }
  .words > * {
    max-width: 100%;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  h2 {
    font-size: 16px;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .reason {
    font-size: 14px;
    line-height: 1.35;
    color: var(--fh-text-soft);
  }
  .all,
  .dots {
    flex: none;
    height: 44px;
    border-radius: var(--fh-radius-control);
  }
  .all {
    padding: 0 8px;
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
  }
  .dots {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    min-width: 44px;
    padding: 0 8px;
    font-size: 14px;
    color: var(--fh-text-soft);
  }
  .head > button:focus-visible {
    outline-offset: -2px;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
    opacity: ${DOT_OPACITY};
  }
  .dot.shown {
    color: var(--fh-text);
    scale: 1.35;
  }
  .dot:is(.shown, .now) {
    opacity: 1;
  }
  .dot.now {
    outline: 1px solid var(--fh-text-soft);
    outline-offset: 2px;
  }
`;

/** Icon, name and reason, and at the end the buttons, whose place never depends on the text. */
export function momentHead(hass: HomeAssistant, head: MomentHead): TemplateResult {
  const { titles, showAll } = head;
  return html`<div class="head" tabindex="-1" @pointerdown=${head.onPointerDown}>
    <div class="titles">
      ${repeat(
        titles,
        ({ id }) => id,
        ({ icon, name, reason, look }) =>
          html`<div
            class="title ${look}"
            ?inert=${look === "leaving"}
            aria-hidden=${look === "leaving" ? "true" : nothing}
          >
            <ha-icon .icon=${icon} aria-hidden="true"></ha-icon>
            <div class="words">
              <h2>${name}</h2>
              ${reason ? html`<span class="reason">${reason}</span>` : nothing}
            </div>
          </div>`,
      )}
    </div>
    ${
      showAll === "none"
        ? nothing
        : html`<button
            type="button"
            class="all ${showAll}"
            aria-haspopup="dialog"
            ?inert=${showAll === "leaving"}
            aria-hidden=${showAll === "leaving" ? "true" : nothing}
            @click=${head.onShowAll}
          >
            ${t(hass, "moment_show_all")}
          </button>`
    }
    ${dots(hass, head)}
  </div>`;
}

function dots(
  hass: HomeAssistant,
  { choices, onNext }: MomentHead,
): TemplateResult | typeof nothing {
  const { length: count } = choices;
  if (count < 2) return nothing;
  const place = choices.findIndex(({ isShown }) => isShown) + 1;
  return html`<button
    type="button"
    class="dots"
    aria-label=${t(hass, "moment_next", { place, count })}
    @click=${onNext}
  >
    ${
      count > MAX_DOTS
        ? `${place}/${count}`
        : choices.map(
            ({ isShown, isCurrent }) =>
              html`<span class="dot ${isShown ? "shown" : ""} ${isCurrent ? "now" : ""}"></span>`,
          )
    }
  </button>`;
}
