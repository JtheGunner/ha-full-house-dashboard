const MARK = "fhPopup";
/** Going back is asynchronous and normally takes a few milliseconds. */
const LEAVE_TIMEOUT_MS = 300;

const isMarked = (state: unknown): boolean =>
  typeof state === "object" && state !== null && MARK in state;

let leaving: Promise<void> = Promise.resolve();
let openPopups = 0;
const listeners = new Set<() => void>();

/** Whether a popup or the settings of the dashboard lie above the page right now. */
export const isPopupOpen = (): boolean => openPopups > 0;

/** Tells when a popup opens or closes; returns how to stop it. */
export function onPopupToggle(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function countPopups(change: number): void {
  openPopups += change;
  listeners.forEach((listener) => listener());
}

/**
 * Leaves history entries whose popup is gone: after a card inside it has opened another page, or
 * after a reload. Without this, going back would need one press that seems to do nothing.
 */
export function skipLeftoverEntries(): void {
  const skip = (state: unknown): void => {
    if (openPopups === 0 && isMarked(state)) window.history.back();
  };
  window.addEventListener("popstate", (event) => skip(event.state));
  skip(window.history.state);
}

/**
 * Lets the back button of phone and browser act on the popup instead of the page. Home Assistant's
 * dialogs keep their own history entries on top of ours, so both can be open at once.
 */
export class BackButton {
  private isEntered = false;

  constructor(private readonly onBack: () => void) {}

  async enter(): Promise<void> {
    this.isEntered = true;
    countPopups(1);
    await leaving;
    if (!this.isEntered) return;
    window.addEventListener("popstate", this.onPopState);
    this.mark();
  }

  /** Removes the entry of the popup and resolves once the history has settled. */
  leave(): Promise<void> {
    if (!this.isEntered) return leaving;
    this.isEntered = false;
    countPopups(-1);
    window.removeEventListener("popstate", this.onPopState);
    if (!isMarked(window.history.state)) return leaving;
    leaving = new Promise((resolve) => {
      const done = (): void => {
        window.removeEventListener("popstate", done);
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(done, LEAVE_TIMEOUT_MS);
      window.addEventListener("popstate", done);
    });
    window.history.back();
    return leaving;
  }

  /** Makes sure that the next press comes to the popup again. */
  mark(): void {
    if (this.isEntered && !isMarked(window.history.state))
      window.history.pushState({ [MARK]: true }, "");
  }

  private readonly onPopState = (event: PopStateEvent): void => {
    if (!isMarked(event.state)) this.onBack();
  };
}
