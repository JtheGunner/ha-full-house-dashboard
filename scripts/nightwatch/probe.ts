/**
 * What runs inside the page. `installProbe` is handed to the browser as text and starts before Home
 * Assistant does, so it uses nothing from outside itself.
 */

/** One thing the subject shows: a text, an icon, a control, a coloured area or an element of Home Assistant. */
export interface Item {
  /** Its place in what the subject renders, which is the same in every build. */
  path: string;
  tag: string;
  /** `own` is rendered by the subject; `part` is an element of Home Assistant, seen from outside only. */
  kind: "own" | "part";
  text: string;
  /** Left, top, width, height in pixels of the page. */
  box: [number, number, number, number];
  /** Nothing hides it on purpose, and it has a size. */
  visible: boolean;
  /** Anything can be seen of it: a text, a picture, a border, a surface. */
  painted: boolean;
  /** Share that is not cut off, 0 to 1. */
  shown: number;
  /** Something opaque lies over its middle. */
  covered: boolean;
  /** Contrast of text or icon with what is behind it; missing when that is a picture. */
  contrast?: number;
  colour?: string;
  background?: string;
  /** The colour is none that Home Assistant hands out as a variable. */
  ownColour?: boolean;
  ownBackground?: boolean;
  font?: string;
  /** The element is known to the browser. */
  defined: boolean;
  /** The user can press it. */
  control: boolean;
  label: string;
  /** Can be dragged, such as a slider. */
  slides: boolean;
}

export interface Look {
  /** Names of the topmost elements of the subject. */
  roots: string[];
  items: Item[];
  /** What is visible of Home Assistant around the view. */
  around: string[];
  errorCards: string[];
  /** A dialog lies over the page, and something can be read in it. */
  dialog: boolean;
  menus: number;
  path: string;
}

export interface Field {
  /** Its place among the fields of the editor. */
  key: string;
  type: string;
  x: number;
  y: number;
  /** Home Assistant builds it from a description, not the subject. */
  isForm: boolean;
}

export interface Probe {
  look: () => Look;
  /** Milliseconds since anything changed. */
  quietFor: () => number;
  /** What the subject looked for inside Home Assistant, and whether it was ever there. */
  searched: () => Record<string, boolean>;
  /** Announced by events, such as `config-changed`. */
  takeEvents: () => { type: string; detail: string }[];
  available: (uses: { members: string[]; variables: string[]; names: string[] }) => Promise<{
    members: string[];
    variables: string[];
    helpers: string[];
  }>;
  /** Brings an item into view and returns the point to press. */
  pointOf: (path: string) => { x: number; y: number; width: number; height: number } | undefined;
  /** False when the keyboard cannot reach it. */
  focus: (path: string) => boolean;
  /** Parts of the subject with more in them than fits. */
  scrollable: () => string[];
  isScrolled: (path: string) => boolean;
  fields: () => Field[];
  /** Asks for the editor of the card at this place of the dashboard. */
  editCard: (path: number[]) => boolean;
  /** Opens the folded parts of the editor. */
  unfold: () => void;
  go: (path: string) => void;
  setTheme: (dark: boolean) => void;
}

declare global {
  interface Window {
    nightWatch: Probe;
  }
}

export function installProbe(bundle: string): void {
  // Ids and colours that are drawn by lot are the same in both builds.
  let seed = 42;
  Math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const isFromSubject = (): boolean => {
    const limit = Error.stackTraceLimit;
    Error.stackTraceLimit = 12;
    const stack = new Error().stack ?? "";
    Error.stackTraceLimit = limit;
    return stack.includes(bundle);
  };

  // --- Which elements belong to the subject ---
  const own = new Set<string>();
  const define = CustomElementRegistry.prototype.define;
  CustomElementRegistry.prototype.define = function (
    this: CustomElementRegistry,
    ...[name, ...rest]: Parameters<typeof define>
  ) {
    if (isFromSubject()) own.add(name);
    return define.call(this, name, ...rest);
  };

  // --- When the page is quiet ---
  let lastChange = performance.now();
  const observer = new MutationObserver(() => (lastChange = performance.now()));
  const watched = {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
  };
  observer.observe(document, watched);
  const attachShadow = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (this: Element, init) {
    const root = attachShadow.call(this, init);
    observer.observe(root, watched);
    return root;
  };

  // --- Which elements react to a press ---
  const pressTypes = new Set(
    "click pointerdown pointerup touchstart touchend mousedown mouseup tap action hold".split(" "),
  );
  const dragTypes = new Set("pointerdown touchstart mousedown pan panmove".split(" "));
  const listening = new WeakMap<EventTarget, Set<string>>();
  const addEventListener = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (
    this: EventTarget,
    type: string,
    ...rest: unknown[]
  ) {
    if (pressTypes.has(type) || dragTypes.has(type)) {
      const types = listening.get(this) ?? new Set<string>();
      types.add(type);
      listening.set(this, types);
    }
    return (addEventListener as (...all: unknown[]) => void).call(this, type, ...rest);
  } as typeof addEventListener;

  // --- What the subject looks for inside Home Assistant ---
  const searched: Record<string, boolean> = {};
  for (const prototype of [Element.prototype, DocumentFragment.prototype]) {
    const original = prototype.querySelector;
    prototype.querySelector = function (this: Element | DocumentFragment, selector: string) {
      const found = original.call(this, selector);
      const host = this instanceof ShadowRoot ? this.host : this;
      const name = (host as Element).localName ?? "";
      if (name.includes("-") && !own.has(name) && isFromSubject()) {
        const key = `${selector} in ${name}`;
        searched[key] ||= found !== null;
      }
      return found;
    } as typeof original;
  }

  const events: { type: string; detail: string }[] = [];
  const describe = (detail: unknown): string => {
    try {
      return JSON.stringify(detail) ?? "";
    } catch {
      return "";
    }
  };
  for (const type of ["config-changed", "hass-more-info", "hass-action", "show-dialog"]) {
    addEventListener.call(
      window,
      type,
      (event: Event) => {
        const { detail } = event as CustomEvent<Record<string, unknown>>;
        // The fields of a form have events of the same name, without a whole configuration.
        if (type === "config-changed" && !detail?.config) return;
        events.push({
          type,
          detail: type === "show-dialog" ? String(detail?.dialogTag) : describe(detail),
        });
      },
      true,
    );
  }

  // --- Walking through shadow roots ---
  const parentOf = (element: Element): Element | null =>
    element.assignedSlot ??
    element.parentElement ??
    ((element.getRootNode() as ShadowRoot).host as Element | undefined) ??
    null;

  function* deep(root: ParentNode): Generator<Element> {
    for (const element of root.children) {
      yield element;
      if (element.shadowRoot) yield* deep(element.shadowRoot);
      yield* deep(element);
    }
  }

  const hitAt = (x: number, y: number): Element | null => {
    let found: Element | null = document.elementFromPoint(x, y);
    while (found?.shadowRoot) {
      const inner: Element | null = found.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === found) break;
      found = inner;
    }
    return found;
  };

  // --- Colours ---
  type Rgba = [number, number, number, number];
  const parse = (colour: string): Rgba | undefined => {
    const numbers = colour.match(/-?[\d.]+(?:e-?\d+)?%?/g)?.map(parseFloat);
    if (!numbers || numbers.length < 3) return undefined;
    const factor = colour.startsWith("rgb") ? 1 : colour.startsWith("color(srgb") ? 255 : NaN;
    if (Number.isNaN(factor)) return undefined;
    const [red, green, blue, alpha = 1] = numbers as [number, number, number, number?];
    return [red * factor, green * factor, blue * factor, alpha];
  };
  const mix = (top: Rgba, below: Rgba): Rgba => {
    const part = (index: 0 | 1 | 2): number => top[index] * top[3] + below[index] * (1 - top[3]);
    return [part(0), part(1), part(2), 1];
  };
  const luminance = ([red, green, blue]: Rgba): number => {
    const linear = (value: number): number => {
      const share = Math.min(Math.max(value, 0), 255) / 255;
      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
  };
  const contrastOf = (first: Rgba, second: Rgba): number => {
    const [dark, bright] = [luminance(first), luminance(second)].sort((a, b) => a - b);
    return (bright! + 0.05) / (dark! + 0.05);
  };

  /** Every colour that Home Assistant hands out as a variable at the moment, without its opacity. */
  const coloursOfHomeAssistant = (): Set<string> => {
    const colours = new Set<string>();
    const app = document.querySelector("home-assistant") ?? document.documentElement;
    const sample = document.createElement("span");
    document.body.append(sample);
    const style = getComputedStyle(sample);
    for (const [name, value] of app.computedStyleMap() as unknown as Iterable<
      [string, { toString: () => string }[]]
    >) {
      if (!name.startsWith("--")) continue;
      const text = String(value[0]).trim();
      const colour = /^\d+\s*,\s*\d+\s*,\s*\d+$/.test(text) ? `rgb(${text})` : text;
      if (!/^(#|rgb|hsl|color|[a-z]+$)/.test(colour)) continue;
      sample.style.color = "";
      sample.style.color = colour;
      if (sample.style.color) colours.add(key(style.color));
    }
    sample.remove();
    return colours;
  };
  const key = (colour: string): string =>
    (parse(colour) ?? [colour])
      .slice(0, 3)
      .map((part) => (typeof part === "number" ? Math.round(part) : part))
      .join();

  // --- The look ---
  interface Surroundings {
    /** Edges between which something can be seen. */
    area: [number, number, number, number];
    background: Rgba | undefined;
  }

  const PICTURES = new Set(["img", "svg", "canvas", "video", "picture", "iframe"]);
  const SKIPPED = new Set(["style", "script", "template", "link", "br", "title"]);
  const CONTROL_TAG =
    /^(?:button|input|select|textarea|a|summary)$|(?:button|switch|slider|select|toggle|checkbox|radio|input|textfield|picker|chip|controls|buttons|entity-row|segmented)|^hui-.*-card$/;
  const CONTROL_ROLE =
    /^(?:button|switch|checkbox|slider|tab|menuitem|option|link|radio|combobox)$/;
  const SLIDER = /slider/;

  const isBlankCanvas = (canvas: HTMLCanvasElement): boolean => {
    try {
      const { width, height } = canvas;
      const data = canvas.getContext("2d")?.getImageData(0, 0, width, height).data;
      return data ? !data.some((value) => value !== 0) : false;
    } catch {
      return false;
    }
  };

  const ownText = (element: Element): string =>
    [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent!.trim())
      .filter(Boolean)
      .join(" ");

  const boxOfText = (element: Element): DOMRect => {
    const range = document.createRange();
    const texts = [...element.childNodes].filter(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim(),
    );
    range.setStartBefore(texts[0]!);
    range.setEndAfter(texts.at(-1)!);
    return range.getBoundingClientRect();
  };

  const isContents = (element: Element): boolean =>
    getComputedStyle(element).display === "contents";

  /** An element that takes no place itself is as large as what is in it. */
  const boxOf = (element: Element): DOMRect => {
    if (!isContents(element)) return element.getBoundingClientRect();
    const boxes = [...(element.shadowRoot ?? element).children]
      .filter((child) => !SKIPPED.has(child.localName))
      .map(boxOf)
      .filter(({ width, height }) => width * height > 0);
    if (!boxes.length) return new DOMRect();
    const left = Math.min(...boxes.map((box) => box.left));
    const top = Math.min(...boxes.map((box) => box.top));
    const right = Math.max(...boxes.map((box) => box.right));
    const bottom = Math.max(...boxes.map((box) => box.bottom));
    return new DOMRect(left, top, right - left, bottom - top);
  };

  const isVisible = (element: Element): boolean =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
    (isContents(element) && [...(element.shadowRoot ?? element).children].some(isVisible));

  const isPicturePainted = (element: Element): boolean => {
    const { width, height } = element.getBoundingClientRect();
    if (width < 1 || height < 1) return false;
    if (element instanceof HTMLImageElement) return element.naturalWidth > 0;
    if (element instanceof HTMLCanvasElement) return !isBlankCanvas(element);
    if (element.localName !== "svg") return true;
    return [
      ...element.querySelectorAll("path,circle,rect,line,polyline,polygon,text,use,image,ellipse"),
    ].some((shape) => shape.localName !== "path" || Boolean(shape.getAttribute("d")));
  };

  const hasSurface = (style: CSSStyleDeclaration): boolean =>
    (parse(style.backgroundColor)?.[3] ?? 1) > 0.02 ||
    style.backgroundImage !== "none" ||
    (parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== "none");

  /** What can be seen of an element of Home Assistant, whatever it is made of. */
  function insideOf(element: Element): { text: string; painted: boolean; note?: Element } {
    let painted = false;
    /** The first text or picture, which stands for its colours. */
    let note: Element | undefined;
    const texts: string[] = [];
    const visit = (root: ParentNode): void => {
      for (const child of root.children) {
        if (SKIPPED.has(child.localName) || child.localName === "slot") continue;
        if (own.has(child.localName)) continue;
        const { width, height } = child.getBoundingClientRect();
        if (width > 0 && height > 0 && isVisible(child)) {
          const text = ownText(child);
          if (text) {
            texts.push(text);
            note ??= child;
          }
          if (PICTURES.has(child.localName)) {
            if (isPicturePainted(child)) {
              painted = true;
              note ??= child;
            }
            continue;
          }
          painted ||= Boolean(text) || hasSurface(getComputedStyle(child));
          painted ||= child.localName === "input" || child.localName === "select";
        }
        if (child.shadowRoot) visit(child.shadowRoot);
        visit(child);
      }
    };
    if (element.shadowRoot) visit(element.shadowRoot);
    painted ||= hasSurface(getComputedStyle(element));
    return { text: texts.join(" ").slice(0, 200), painted, ...(note && { note }) };
  }

  const elements = new Map<string, Element>();

  function look(): Look {
    elements.clear();
    const given = coloursOfHomeAssistant();
    const items: Item[] = [];
    const known = new Map<Element, Surroundings>();

    const surroundingsOf = (element: Element): Surroundings => {
      const cached = known.get(element);
      if (cached) return cached;
      const parent = parentOf(element);
      const outer: Surroundings = parent
        ? surroundingsOf(parent)
        : { area: [-1e6, -1e6, 1e6, 1e6], background: [255, 255, 255, 1] };
      const style = getComputedStyle(element);
      let { area, background } = outer;
      const clips = (value: string): boolean => value === "hidden" || value === "clip";
      if (style.display !== "contents" && style.display !== "inline") {
        const box = element.getBoundingClientRect();
        const [left, top, right, bottom] = area;
        // What can be scrolled into view is not cut off.
        if (clips(style.overflowX))
          area = [Math.max(left, box.left), top, Math.min(right, box.right), bottom];
        if (clips(style.overflowY))
          area = [area[0], Math.max(top, box.top), area[2], Math.min(bottom, box.bottom)];
        if (/^(auto|scroll)$/.test(style.overflowX)) area = [-1e6, area[1], 1e6, area[3]];
        if (/^(auto|scroll)$/.test(style.overflowY)) area = [area[0], -1e6, area[2], 1e6];
      }
      const colour = parse(style.backgroundColor);
      if (style.backgroundImage !== "none" || style.backdropFilter !== "none" || !colour)
        background = undefined;
      else if (colour[3] >= 0.99) background = colour;
      else if (colour[3] > 0 && background) background = mix(colour, background);
      const result = { area, background };
      known.set(element, result);
      return result;
    };

    /** What a style draws over the content of an element, such as a veil. */
    const hasOpaqueLayer = (element: Element): boolean =>
      ["::before", "::after"].some((layer) => {
        const style = getComputedStyle(element, layer);
        return (
          style.content !== "none" &&
          style.position === "absolute" &&
          Number(style.opacity) > 0.5 &&
          (parse(style.backgroundColor)?.[3] ?? 0) > 0.5
        );
      });

    const isCovered = (element: Element, box: DOMRect): boolean => {
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
      if (getComputedStyle(element).pointerEvents === "none") return false;
      const line = new Set<Element>();
      for (let at: Element | null = element; at; at = parentOf(at)) line.add(at);
      let isOpaque = false;
      const top = hitAt(x, y);
      for (let at = top; at; at = parentOf(at)) {
        // Something inside the element itself, or nothing that hides it.
        if (at === element) return false;
        if (line.has(at)) return isOpaque || (at === top && hasOpaqueLayer(at));
        const style = getComputedStyle(at);
        isOpaque ||=
          (parse(style.backgroundColor)?.[3] ?? 0) > 0.5 || style.backgroundImage !== "none";
      }
      return isOpaque;
    };

    const labelOf = (element: Element, text: string): string => {
      const name =
        element.getAttribute("aria-label") ||
        element.getAttribute("title") ||
        (element as { label?: unknown }).label;
      const inner = text || (element as HTMLElement).innerText || "";
      return (typeof name === "string" && name ? name : inner)
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 60);
    };

    const add = (
      element: Element,
      path: string,
      kind: Item["kind"],
      isInControl: boolean,
    ): boolean => {
      const { localName: tag } = element;
      const style = getComputedStyle(element);
      const inside = kind === "part" ? insideOf(element) : undefined;
      const written = ownText(element);
      // Text beside a shadow root is shown only where that has a place for it.
      const direct = written && boxOfText(element).width > 0 ? written : "";
      const text = direct || (inside?.text ?? "");
      const isPicture = PICTURES.has(tag);
      const surface = hasSurface(style);
      const types = listening.get(element);
      const listens = [...(types ?? [])].some((type) => pressTypes.has(type));
      const parent = parentOf(element);
      const isPointer =
        style.cursor === "pointer" && (!parent || getComputedStyle(parent).cursor !== "pointer");
      const role = element.getAttribute("role") ?? "";
      const isCustom = tag.includes("-") && !own.has(tag);
      const named = (isCustom || !tag.includes("-")) && CONTROL_TAG.test(tag);
      const control =
        named ||
        listens ||
        isPointer ||
        CONTROL_ROLE.test(role) ||
        element.getAttribute("tabindex") === "0";
      if (!direct && !isPicture && !surface && !control && kind === "own" && !own.has(tag))
        return false;
      const box = direct ? boxOfText(element) : boxOf(element);
      const { area } = surroundingsOf(element);
      const width = Math.min(box.right, area[2]) - Math.max(box.left, area[0]);
      const height = Math.min(box.bottom, area[3]) - Math.max(box.top, area[1]);
      const size = box.width * box.height;
      let shown = size > 0 ? (Math.max(width, 0) * Math.max(height, 0)) / size : 0;
      if (direct && style.overflowX !== "visible" && element.scrollWidth > element.clientWidth + 1)
        shown = Math.min(shown, element.clientWidth / element.scrollWidth);
      const isNote = Boolean(text) || isPicture || Boolean(inside?.note);
      const source = inside?.note && !direct ? inside.note : element;
      const colour = getComputedStyle(source).color;
      const behind = surroundingsOf(source).background;
      const front = parse(colour);
      const item: Item = {
        path,
        tag,
        kind,
        text: text.replace(/\s+/g, " ").slice(0, 200),
        box: [box.left + scrollX, box.top + scrollY, box.width, box.height].map(
          Math.round,
        ) as Item["box"],
        visible: size > 0 && isVisible(element),
        painted: isPicture
          ? isPicturePainted(element)
          : Boolean(direct) || surface || Boolean(inside?.painted),
        shown: Math.round(shown * 100) / 100,
        covered: isCovered(element, box),
        defined: !tag.includes("-") || element.matches(":defined"),
        control: control && !(isInControl && !named && !listens),
        label: labelOf(element, text),
        slides:
          // What follows a finger to the side says so to the browser.
          /^(?:none|pan-y)$/.test(style.touchAction) ||
          (isCustom && SLIDER.test(tag)) ||
          role === "slider" ||
          (tag === "input" && (element as HTMLInputElement).type === "range"),
      };
      if (isNote) {
        item.colour = colour;
        item.ownColour = Boolean(front) && !given.has(key(colour));
        if (front && behind)
          item.contrast = Math.round(contrastOf(mix(front, behind), behind) * 10) / 10;
      }
      if ((parse(style.backgroundColor)?.[3] ?? 0) > 0.02) {
        item.background = style.backgroundColor;
        item.ownBackground = !given.has(key(style.backgroundColor));
      }
      if (direct) item.font = style.fontFamily.split(",")[0]!.replace(/["']/g, "").trim();
      items.push(item);
      elements.set(path, element);
      return item.control;
    };

    const visit = (root: ParentNode, path: string, isInControl: boolean): void => {
      const counts: Record<string, number> = {};
      for (const element of root.children) {
        const { localName: tag } = element;
        if (SKIPPED.has(tag)) continue;
        const count = (counts[tag] = (counts[tag] ?? 0) + 1);
        const at = `${path}/${tag}${count > 1 ? count : ""}`;
        if (tag === "slot") {
          if (!(element as HTMLSlotElement).assignedNodes().length) visit(element, at, isInControl);
          continue;
        }
        visitOne(element, at, isInControl);
      }
    };

    const visitOne = (element: Element, path: string, isInControl: boolean): void => {
      if (getComputedStyle(element).display === "none") return;
      const { localName: tag } = element;
      const isPart = tag.includes("-") && !own.has(tag);
      const isControl = add(element, path, isPart ? "part" : "own", isInControl) || isInControl;
      if (PICTURES.has(tag)) return;
      if (isPart && element.shadowRoot) visitOwn(element.shadowRoot, `${path}//`, isControl);
      else if (element.shadowRoot) visit(element.shadowRoot, path, isControl);
      visit(element, tag.includes("-") ? `${path}>` : path, isControl);
    };

    /** The topmost elements of the subject below this one. */
    const visitOwn = (
      root: ParentNode,
      path: string,
      isInControl: boolean,
      roots?: string[],
    ): void => {
      const counts: Record<string, number> = {};
      const search = (parent: ParentNode): void => {
        for (const element of parent.children) {
          const { localName: tag } = element;
          if (own.has(tag)) {
            const count = (counts[tag] = (counts[tag] ?? 0) + 1);
            const at = `${path}${tag}${count > 1 ? count : ""}`;
            const { width, height } = element.getBoundingClientRect();
            if (width * height > 0) roots?.push(at);
            visitOne(element, at, isInControl);
            continue;
          }
          if (element.shadowRoot) search(element.shadowRoot);
          search(element);
        }
      };
      search(root);
    };

    const roots: string[] = [];
    visitOwn(document, "", false, roots);
    const view = viewOf();
    // A subject that only changes the cards of others, such as their style, is seen in those.
    if (!roots.length && view) {
      const counts: Record<string, number> = {};
      for (const card of cardsIn(view)) {
        const count = (counts[card.localName] = (counts[card.localName] ?? 0) + 1);
        const path = `(${card.localName}${count})`;
        add(card, path, "part", false);
        for (const surface of deep(card.shadowRoot ?? card))
          if (surface.localName === "ha-card") add(surface, `${path}/ha-card`, "part", true);
      }
    }
    return {
      roots,
      items,
      around: around(view),
      errorCards: errorCards(),
      dialog: isDialogOpen(),
      menus: openMenus(),
      path: location.pathname,
    };
  }

  function viewOf(): Element | undefined {
    let found: Element | undefined;
    for (const element of deep(document)) if (element.localName === "hui-view") found = element;
    return found;
  }

  const cardsIn = (view: Element): Element[] =>
    [...deep(view)]
      .filter(({ localName }) => localName === "hui-card")
      // Home Assistant puts frames of its own around a card now and then.
      .flatMap((frame) => [...deep(frame)].find(isCard) ?? []);

  const isCard = (element: Element): boolean =>
    typeof (element as { setConfig?: unknown }).setConfig === "function";

  /** What Home Assistant shows around the view: some cards hide or change it. */
  function around(view: Element | undefined): string[] {
    const names = new Set<string>();
    const search = (root: ParentNode): void => {
      for (const element of root.children) {
        if (element === view || own.has(element.localName)) continue;
        const { width, height } = element.getBoundingClientRect();
        if (width * height > 0 && isVisible(element)) {
          const name = element.localName;
          if (name.includes("-")) names.add(name);
          else if (element.classList[0]) names.add(`.${element.classList[0]}`);
        }
        if (element.shadowRoot) search(element.shadowRoot);
        search(element);
      }
    };
    search(document.body);
    return [...names].sort();
  }

  function errorCards(): string[] {
    const found: string[] = [];
    for (const element of deep(document)) {
      if (!/^hui-(error|warning)/.test(element.localName)) continue;
      const { width, height } = element.getBoundingClientRect();
      if (width * height > 0) found.push(insideOf(element).text || element.localName);
    }
    return found;
  }

  function isDialogOpen(): boolean {
    for (const [x, y] of [
      [0.5, 0.5],
      [0.5, 0.3],
      [0.5, 0.8],
    ] as const) {
      const hit = hitAt(innerWidth * x, innerHeight * y);
      const line: string[] = [];
      for (let at: Element | null = hit; at; at = parentOf(at)) line.push(at.localName);
      if (!line.length || line.includes("home-assistant-main")) continue;
      if (line.length > 2) return true;
    }
    return false;
  }

  function openMenus(): number {
    let count = 0;
    for (const element of deep(document)) {
      const isOpen = /^(?:menu|listbox)$/.test(element.getAttribute("role") ?? "");
      const { width, height } = element.getBoundingClientRect();
      if (isOpen && width * height > 0 && isVisible(element)) count++;
    }
    return count;
  }

  const hass = (): Record<string, unknown> =>
    (document.querySelector("home-assistant") as unknown as { hass?: Record<string, unknown> })
      ?.hass ?? {};

  window.nightWatch = {
    look,
    quietFor: () => performance.now() - lastChange,
    searched: () => searched,
    takeEvents: () => events.splice(0),
    available: async ({ members, variables, names }) => {
      const load = (window as unknown as { loadCardHelpers?: () => Promise<object> })
        .loadCardHelpers;
      const helpers = Object.keys((await load?.()) ?? {});
      const style = getComputedStyle(document.querySelector("home-assistant")!);
      const home = hass();
      return {
        members: members.filter((name) => home[name] !== undefined),
        variables: variables.filter((name) => style.getPropertyValue(name).trim()),
        helpers: helpers.filter((name) => names.includes(name)),
      };
    },
    pointOf: (path) => {
      const element = elements.get(path);
      if (!element?.isConnected) return undefined;
      const inView = boxOf(element);
      if (
        inView.top < 0 ||
        inView.bottom > innerHeight ||
        inView.left < 0 ||
        inView.right > innerWidth ||
        // The header of the editor stays on top of what is scrolled.
        path.startsWith("field ")
      )
        (isContents(element)
          ? (element.shadowRoot ?? element).firstElementChild
          : element
        )?.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const { left, top, width, height } = boxOf(element);
      if (!width || !height) return undefined;
      return { x: left + width / 2, y: top + height / 2, width, height };
    },
    focus: (path) => {
      const element = elements.get(path) as HTMLElement | undefined;
      element?.focus();
      for (let at = document.activeElement; at; at = at.shadowRoot?.activeElement ?? null)
        if (at === element) return true;
      return false;
    },
    scrollable: () =>
      [...elements]
        .filter(([, element]) => {
          const { overflowX, overflowY } = getComputedStyle(element);
          const scrolls = (value: string): boolean => value === "auto" || value === "scroll";
          return (
            (scrolls(overflowX) && element.scrollWidth > element.clientWidth + 40) ||
            (scrolls(overflowY) && element.scrollHeight > element.clientHeight + 40)
          );
        })
        .map(([path]) => path)
        .slice(0, 3),
    isScrolled: (path) => {
      const { scrollLeft = 0, scrollTop = 0 } = elements.get(path) ?? {};
      return Math.abs(scrollLeft) + scrollTop > 0;
    },
    fields: () => {
      const fields: Field[] = [];
      const counts: Record<string, number> = {};
      const top = editorTop();
      if (!top) return fields;
      for (const element of deep(top.shadowRoot ?? top)) {
        const role = element.getAttribute("role") ?? "";
        const isField =
          /^(input|textarea|select)$/.test(element.localName) ||
          /^(switch|checkbox|combobox|slider|radio)$/.test(role) ||
          /^ha-(switch|checkbox|select|dropdown|combo-box-item)$/.test(element.localName);
        const box = element.getBoundingClientRect();
        if (!isField || box.width < 4 || box.height < 4 || !isVisible(element)) continue;
        if (
          fields.some(
            ({ x, y }) =>
              Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2) < 12,
          )
        )
          continue;
        let isForm = false;
        // How the configuration calls it, and else what it is called on the page: that is inside Home
        // Assistant's own fields and may change.
        let setting = "";
        let shown = "";
        for (let at: Element | null = element; at && at !== top; at = parentOf(at)) {
          isForm ||= at.localName === "ha-form";
          const {
            schema,
            label,
            configValue,
            name: own,
          } = at as unknown as Record<string, unknown>;
          setting ||= String((schema as { name?: string })?.name ?? configValue ?? "");
          shown ||= typeof own === "string" && own ? own : String(label ?? "");
        }
        const base = setting || shown || element.localName;
        counts[base] = (counts[base] ?? 0) + 1;
        const key = counts[base] > 1 ? `${base} ${counts[base]}` : base;
        elements.set(`field ${key}`, element);
        fields.push({
          key,
          type: role || (element as HTMLInputElement).type || element.localName,
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
          isForm: isForm || !own.has(top.localName),
        });
      }
      return fields;
    },
    editCard: (path) => {
      const view = viewOf();
      const detail = { path };
      view?.dispatchEvent(
        new CustomEvent("ll-edit-card", { detail, bubbles: true, composed: true }),
      );
      return Boolean(view);
    },
    unfold: () => {
      for (const element of editorTop() ? deep(editorTop()!.shadowRoot ?? editorTop()!) : [])
        if (element.localName === "ha-expansion-panel")
          (element as unknown as { expanded: boolean }).expanded = true;
    },
    go: (path) => {
      history.pushState(null, "", path);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    },
    setTheme: (dark) => {
      const app = document.querySelector("home-assistant");
      app?.dispatchEvent(new CustomEvent("settheme", { detail: { dark } }));
    },
  };

  /** The editor of the subject in the dialog, or else the form that Home Assistant builds for it. */
  function editorTop(): Element | undefined {
    const dialog = [...deep(document)].find(
      ({ localName }) => localName === "hui-dialog-edit-card",
    );
    if (!dialog) return undefined;
    const inside = [...deep(dialog.shadowRoot ?? dialog)];
    const isOwnEditor = ({ localName }: Element): boolean =>
      own.has(localName) && !isPreview(localName);
    return (
      inside.find(isOwnEditor) ??
      inside.find(({ localName }) => localName === "hui-form-editor") ??
      inside.find(({ localName }) => localName === "hui-card-element-editor")
    );
  }

  /** In the dialog the card itself is shown beside its editor. */
  function isPreview(name: string): boolean {
    return !/editor|config/i.test(name);
  }
}
