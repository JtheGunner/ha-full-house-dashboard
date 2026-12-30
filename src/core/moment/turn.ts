/** How long the page has to be left alone before content changes under somebody's eyes. */
export const IDLE_MS = 60_000;
/** Shorter after browsing: the usual content was left on purpose and is expected back. */
export const RETURN_MS = 20_000;

/** What the moment area shows and should show, and who is looking. Times are of one clock. */
export interface TurnState {
  now: number;
  lastInput: number;
  isPopupOpen: boolean;
  /** The page is visible and the card is in view. */
  isSeen: boolean;
  /** Nothing before the first content. */
  shown: string | undefined;
  current: string;
  /** Somebody has turned to other content than the current one. */
  isBrowsing: boolean;
}

export type Turn =
  | { do: "stay" }
  /** Ask again after `ms`, which further input makes longer. */
  | { do: "wait"; ms: number }
  | { do: "change"; fade: "none" | "slow" };

/** When the content may change, so that it never does so under a finger or behind a popup. */
export function turnOf(state: TurnState): Turn {
  if (state.shown === state.current) return { do: "stay" };
  if (state.shown === undefined || !state.isSeen) return { do: "change", fade: "none" };
  if (state.isPopupOpen) return { do: "stay" };
  // One that lies ahead was noted before the clock was set back, nobody knows how long ago.
  const idle = state.now < state.lastInput ? Infinity : state.now - state.lastInput;
  const ms = (state.isBrowsing ? RETURN_MS : IDLE_MS) - idle;
  return ms > 0 ? { do: "wait", ms } : { do: "change", fade: "slow" };
}
