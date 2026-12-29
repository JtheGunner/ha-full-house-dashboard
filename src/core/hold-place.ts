/** Home Assistant draws the dashboard anew within this time after it was saved. */
const REDRAW_MS = 2000;

let holders = 0;

/**
 * Keeps the page as high as it is. Home Assistant takes all cards away before it draws them anew,
 * and a page that is short for a moment loses the place it was scrolled to. The browser must not
 * correct that place either: it would follow the lower cards when the title is drawn after them.
 * The returned function ends it, after the time that drawing takes.
 */
export function holdPlace(): () => void {
  const { body, documentElement } = document;
  body.style.minHeight = `${documentElement.scrollHeight}px`;
  documentElement.style.setProperty("overflow-anchor", "none");
  holders += 1;
  return () => {
    setTimeout(() => {
      holders -= 1;
      if (holders > 0) return;
      body.style.minHeight = "";
      documentElement.style.removeProperty("overflow-anchor");
    }, REDRAW_MS);
  };
}
