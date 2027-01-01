import { HA_THEME } from "./ha-theme";

/** The background of our pages, as it stands in their configuration. */
export const BACKGROUND = "var(--fh-background)";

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

/** The element with this name that `card` is or lies in, also beyond shadow roots. */
export function around(card: Node, localName: string): HTMLElement | undefined {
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
  width: "auto",
  height: "auto",
  bottom: "0",
  left: "var(--ha-sidebar-width, 0px)",
  right: "0",
};
/** Ours starts at the upper edge of the screen, also behind the clock of a phone. */
const FROM_THE_TOP = { top: "0" };
const BELOW_THE_BAR = {
  top: "calc(var(--header-height, 0px) + var(--safe-area-inset-top, 0px))",
};

/**
 * The bar shows the piece of the background that lies behind it, solid, so that no text shines
 * through. The background therefore has the size of the page and not of the bar. The styles without a
 * picture name none; there the bar keeps its colour and shadow.
 */
const BAR: Record<string, string> = {
  "background-image": "var(--fh-header-image, none)",
  "background-size": "var(--fh-background-size, 100% 100dvh)",
  "background-position": "center top",
  "background-repeat": "no-repeat",
  "--bar-box-shadow": "var(--fh-header-shadow, inherit)",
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

interface FrameOptions {
  /** While cards are edited, the bar is Home Assistant's own. */
  isEdited: boolean | undefined;
  /** Whether the background stays in place while the page scrolls. */
  isPinned?: boolean;
}

/**
 * Runs `apply` for the background of the page and again when it becomes ours or another one, and
 * returns how to undo it. Home Assistant puts a page it has shown before back in place and hands its
 * background to `layer` only afterwards. The layer then writes it into its style, which is noticed
 * before the next frame is painted.
 */
function followBackground(layer: HTMLElement, apply: (isOurs: boolean) => () => void): () => void {
  // The background of a page can also be one the user chose.
  const isOursNow = (): boolean =>
    (layer as { background?: unknown } & HTMLElement).background === BACKGROUND;
  let isOurs = isOursNow();
  let undo = apply(isOurs);
  const observer = new MutationObserver(() => {
    if (isOursNow() === isOurs) return;
    isOurs = !isOurs;
    undo();
    undo = apply(isOurs);
  });
  observer.observe(layer, { attributeFilter: ["style"] });
  return () => {
    observer.disconnect();
    undo();
  };
}

/**
 * Adapts the frame while `card` is on the page and returns how to undo it. It belongs to the page,
 * not to our cards, and other dashboards may use the same one afterwards.
 */
export function adaptFrame(card: Element, { isEdited, isPinned = true }: FrameOptions): () => void {
  const root = around(card, "hui-root");
  const find = (selector: string): HTMLElement | undefined =>
    root?.shadowRoot?.querySelector<HTMLElement>(selector) ?? undefined;
  const restoreRoot = adapt(root, FRAME);
  const layer = find("hui-view-background");
  if (!layer || !isPinned) return restoreRoot;
  const restoreBackground = followBackground(layer, (isOurs) => {
    const place = isOurs ? FROM_THE_TOP : BELOW_THE_BAR;
    const undo = [adapt(layer, { ...PINNED, ...place })];
    if (isOurs && !isEdited) undo.push(adapt(find(".header"), BAR));
    return () => undo.forEach((restore) => restore());
  });
  return () => {
    restoreBackground();
    restoreRoot();
  };
}

/** Gives everything on the page the look of the dashboard, also cards that are not ours. */
export const adaptCards = (card: Element): (() => void) =>
  adapt(around(card, "hui-view-container"), HA_THEME);

/** Keeps space at the end of the page, on the element that has the background. */
export const keepSpaceBelow = (card: Element, size: string): (() => void) =>
  adapt(around(card, "hui-view-container"), { "padding-bottom": size });
