/**
 * What tells that somebody is using the page. Gestures also arrive from inside shadow roots. A
 * scroll does not leave its shadow root, but the wheel, finger or key that causes it does.
 */
const EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove", "scroll"];
/** Capture, so that nothing on the way can hide an input; passive, so that scrolling stays smooth. */
const OPTIONS = { capture: true, passive: true };

let last = -Infinity;
const listeners = new Set<() => void>();

/** Runs on every move of the pointer, so it does no more than this. */
function note(): void {
  last = Date.now();
  // A copy: one that is added meanwhile hears only of the next input.
  [...listeners].forEach((listener) => listener());
}

/** When the page was last used while somebody was listening, as `Date.now()`. */
export const lastInputAt = (): number => last;

/** Tells about every input on the page; returns how to stop it. */
export function watchInput(listener: () => void): () => void {
  // An entry of its own, so that stopping twice cannot stop another watch of the same listener.
  const entry = (): void => listener();
  if (listeners.size === 0) EVENTS.forEach((type) => window.addEventListener(type, note, OPTIONS));
  listeners.add(entry);
  return () => {
    if (listeners.delete(entry) && listeners.size === 0)
      EVENTS.forEach((type) => window.removeEventListener(type, note, OPTIONS));
  };
}
