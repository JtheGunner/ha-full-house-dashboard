/** Home Assistant's frame of the dashboard: its bar on top, and the gaps between the cards. */
const FRAME: Record<string, string> = {
  "--app-header-background-color": "var(--fh-header)",
  "--app-header-text-color": "var(--fh-text)",
  "--app-header-border-bottom": "none",
  "font-family": "var(--fh-font)",
  "--ha-section-grid-column-gap": "var(--fh-gap)",
  "--ha-section-grid-row-gap": "var(--fh-gap)",
};

/** How many cards ask for it; while the view changes there are two for a moment. */
const users = new WeakMap<HTMLElement, number>();

function pageOf(card: Element): HTMLElement | undefined {
  let node: Node | null = card;
  while (node) {
    if (node instanceof HTMLElement && node.localName === "hui-root") return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return undefined;
}

/**
 * Adapts the frame while `card` is on the page and returns how to undo it. It belongs to the page,
 * not to our cards, and other dashboards may use the same one afterwards.
 */
export function adaptFrame(card: Element): () => void {
  const page = pageOf(card);
  if (!page) return () => undefined;
  users.set(page, (users.get(page) ?? 0) + 1);
  for (const [name, value] of Object.entries(FRAME)) page.style.setProperty(name, value);
  return () => {
    const left = (users.get(page) ?? 1) - 1;
    users.set(page, left);
    if (left === 0) for (const name of Object.keys(FRAME)) page.style.removeProperty(name);
  };
}
