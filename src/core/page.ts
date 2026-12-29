import { HA_THEME } from "./ha-theme";

/** Home Assistant's frame of the dashboard: its bar on top, and the gaps between the cards. */
const FRAME: Record<string, string> = {
  "--app-header-background-color": "var(--fh-header)",
  "--app-header-text-color": "var(--fh-text)",
  "--app-header-border-bottom": "none",
  "font-family": "var(--fh-font)",
  "--ha-section-grid-column-gap": "var(--fh-gap)",
  "--ha-section-grid-row-gap": "var(--fh-gap)",
};

interface Adapted {
  /** How many cards ask for the value; while the view changes there are two for a moment. */
  users: number;
  /** What was there before, for example from the theme of a page. */
  before: string;
}

const adapted = new WeakMap<HTMLElement, Map<string, Adapted>>();

/** The element of Home Assistant around `card`, also beyond shadow roots. */
function around(card: Element, localName: string): HTMLElement | undefined {
  let node: Node | null = card;
  while (node) {
    if (node instanceof HTMLElement && node.localName === localName) return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return undefined;
}

/**
 * The background as an own layer behind the page: it stays in place while the page scrolls. An
 * attachment of the background would do that too, but not on iOS.
 */
const PINNED: Record<string, string> = {
  position: "fixed",
  top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
  width: "auto",
  height: "auto",
  bottom: "0",
  left: "var(--ha-sidebar-width, 0px)",
  right: "0",
};

function adapt(element: HTMLElement | undefined, values: Record<string, string>): () => void {
  if (!element) return () => undefined;
  const { style } = element;
  const known = adapted.get(element) ?? new Map<string, Adapted>();
  adapted.set(element, known);
  for (const [name, value] of Object.entries(values)) {
    const entry = known.get(name) ?? { users: 0, before: style.getPropertyValue(name) };
    known.set(name, { ...entry, users: entry.users + 1 });
    style.setProperty(name, value);
  }
  return () => {
    for (const name of Object.keys(values)) {
      const entry = known.get(name);
      if (!entry) continue;
      if (entry.users > 1) {
        known.set(name, { ...entry, users: entry.users - 1 });
        continue;
      }
      known.delete(name);
      if (entry.before) style.setProperty(name, entry.before);
      else style.removeProperty(name);
    }
  };
}

/**
 * Adapts the frame while `card` is on the page and returns how to undo it. It belongs to the page,
 * not to our cards, and other dashboards may use the same one afterwards.
 */
export function adaptFrame(card: Element, isBackgroundOurs = true): () => void {
  const root = around(card, "hui-root");
  const background = root?.shadowRoot?.querySelector<HTMLElement>("hui-view-background");
  const undo = [adapt(root, FRAME)];
  if (isBackgroundOurs) undo.push(adapt(background ?? undefined, PINNED));
  return () => undo.forEach((restore) => restore());
}

/** Gives everything on the page the look of the dashboard, also cards that are not ours. */
export const adaptCards = (card: Element): (() => void) =>
  adapt(around(card, "hui-view-container"), HA_THEME);

/** Keeps space at the end of the page, on the element that has the background. */
export const keepSpaceBelow = (card: Element, size: string): (() => void) =>
  adapt(around(card, "hui-view-container"), { "padding-bottom": size });
