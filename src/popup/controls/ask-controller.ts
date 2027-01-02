import { css, html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import type { TemplateResult } from "lit";

const ASK_MS = 5000;

/** Text for screen readers only; it takes no place in the layout. */
export const saidStyles = css`
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;

export const askStyles = css`
  ${saidStyles}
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
`;

/** What a button is for, where a view has several that ask. */
interface Subject {
  key: string;
  name: string;
  isDisabled?: boolean;
}

/** Asks for a second press within five seconds before something happens that must not by accident. */
export class AskController implements ReactiveController {
  /** The button that waits for the second press; the only one of a view has no key. */
  private asking: string | undefined;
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
    if (this.asking === undefined) return;
    this.asking = undefined;
    this.host.requestUpdate();
  }

  /**
   * One button for every press, so that it keeps the focus. Without a question it acts at once; the
   * question is also said, because a new label on a button is not. Only one button asks at a time.
   */
  button(
    label: string,
    action: () => void,
    question?: string,
    { key, name, isDisabled = false }: Partial<Subject> = {},
  ): TemplateResult {
    const id = key ?? "";
    const isAsking = this.asking === id && question !== undefined;
    const named = (text: string): string => (name ? `${text}: ${name}` : text);
    return html`<button
        class="asks ${isAsking ? "ask" : ""}"
        data-other=${isAsking ? label : (question ?? "")}
        aria-label=${name ? named(isAsking ? question : label) : nothing}
        ?disabled=${isDisabled}
        @click=${() => {
          if (question !== undefined && !isAsking) return this.ask(id);
          this.stop();
          action();
        }}
      >
        <span>${isAsking ? question : label}</span>
      </button>
      <span class="said" role="status">${isAsking ? named(question) : ""}</span>`;
  }

  /** What waits for the second press. */
  get asked(): string | undefined {
    return this.asking;
  }

  /** Begins to wait for the second press. */
  ask(id: string): void {
    clearTimeout(this.timer);
    this.asking = id;
    this.timer = setTimeout(() => this.stop(), ASK_MS);
    this.host.requestUpdate();
  }
}
