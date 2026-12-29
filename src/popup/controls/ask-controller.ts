import { css, html, type ReactiveController, type ReactiveControllerHost } from "lit";
import type { TemplateResult } from "lit";

const ASK_MS = 5000;

export const askStyles = css`
  /* Both labels lie on each other, so that the button has the same size with either. */
  .asks {
    display: grid;
    place-items: center;
    padding: 0 12px;
  }
  .asks > span,
  .asks::after {
    grid-area: 1 / 1;
  }
  .asks::after {
    content: attr(data-other);
    visibility: hidden;
  }
  .ask {
    color: var(--fh-on-warning);
    background: var(--fh-warning);
  }
  /* Only for screen readers; it takes no place in the layout. */
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

/** Asks for a second press within five seconds before something happens that must not by accident. */
export class AskController implements ReactiveController {
  private isAsking = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: ReactiveControllerHost) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.stop();
  }

  /** Forgets the first press. */
  stop(): void {
    clearTimeout(this.timer);
    if (!this.isAsking) return;
    this.isAsking = false;
    this.host.requestUpdate();
  }

  /**
   * One button for every press, so that it keeps the focus. Without a question it acts at once; the
   * question is also said, because a new label on a button is not.
   */
  button(label: string, action: () => void, question?: string): TemplateResult {
    const isAsking = this.isAsking && question !== undefined;
    return html`<button
        class="asks ${isAsking ? "ask" : ""}"
        data-other=${isAsking ? label : (question ?? "")}
        @click=${() => {
          if (question !== undefined && !isAsking) return this.ask();
          this.stop();
          action();
        }}
      >
        <span>${isAsking ? question : label}</span>
      </button>
      <span class="said" role="status">${isAsking ? question : ""}</span>`;
  }

  private ask(): void {
    clearTimeout(this.timer);
    this.isAsking = true;
    this.timer = setTimeout(() => this.stop(), ASK_MS);
    this.host.requestUpdate();
  }
}
