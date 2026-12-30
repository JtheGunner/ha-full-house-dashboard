/** Home Assistant draws the dashboard anew within this time after it was saved. */
const REDRAW_MS = 2000;
/** How Home Assistant and the browser say that the address has changed. */
const MOVES = ["location-changed", "popstate"];

let holders = 0;

/**
 * Keeps the page as high as it is. Home Assistant takes all cards away before it draws them anew,
 * and a page that is short for a moment loses the place it was scrolled to. The browser must not
 * correct that place either: it would follow the lower cards when the title is drawn after them.
 * The returned function ends it, after the time that drawing takes. Another page ends it at once.
 */
export function holdPlace(): () => void {
  const { body, documentElement } = document;
  const page = window.location.pathname;
  let isHeld = true;

  const release = (): void => {
    if (!isHeld) return;
    isHeld = false;
    for (const move of MOVES) window.removeEventListener(move, onMove);
    holders -= 1;
    if (holders > 0) return;
    body.style.minHeight = "";
    documentElement.style.removeProperty("overflow-anchor");
  };
  // Both also come when only a popup opens.
  const onMove = (): void => {
    if (window.location.pathname !== page) release();
  };

  body.style.minHeight = `${documentElement.scrollHeight}px`;
  documentElement.style.setProperty("overflow-anchor", "none");
  holders += 1;
  for (const move of MOVES) window.addEventListener(move, onMove);
  return () => void setTimeout(release, REDRAW_MS);
}
