import type { Item, Look } from "./probe.ts";
import type { Effects, Problem, Recording } from "./recording.ts";
import type { Aspect, Difference } from "./types.ts";

/**
 * Compares two recordings. Everything that could matter is listed here, with what was measured; what of
 * it is a break is up to the judge.
 */
export function differencesBetween(before: Recording, after: Recording): Difference[] {
  const found = [
    ...missing(before, after),
    ...errors(before, after),
    ...looks(before, after),
    ...loads(before, after),
    ...reactions(before, after),
    ...surroundings(before, after),
  ];
  const seen = new Set<string>();
  return found.filter((difference) => {
    const key = identityOf(difference);
    return !seen.has(key) && seen.add(key);
  });
}

/** The same for the same difference in another run, and on the other screen or in the dark. */
export const identityOf = ({ kind, aspect, where }: Difference): string =>
  [kind, aspect, where.replace(/ \([^)]*\)$/, "")].join("|");

const without = (all: string[], others: string[]): string[] =>
  all.filter((name) => !others.includes(name));

// --- What is gone ---

function missing(before: Recording, after: Recording): Difference[] {
  const gone = (aspect: Aspect, what: string, name: string): Difference => ({
    kind: "missing",
    aspect,
    where: `${what} ${name}`,
    before: "there",
    after: "gone",
  });
  const [old, now] = [before.available, after.available];
  return [
    // By itself no break: a card often knows several elements and takes the one that is there.
    ...without(old.elements, now.elements).map((name) => gone("element-gone", "element", name)),
    ...without(old.commands, now.commands).map((name) => gone("command", "command", name)),
    ...without(old.services, now.services).map((name) => gone("service", "service", name)),
    ...without(old.helpers, now.helpers).map((name) => gone("helper", "card helper", name)),
    ...without(old.members, now.members).map((name) => gone("member", "member of hass", name)),
    ...without(old.variables, now.variables).map((name) => gone("hint", "CSS variable", name)),
    ...Object.keys(before.searched)
      .filter((name) => before.searched[name] && after.searched[name] === false)
      .map((name) => gone("hint", "inner part", name)),
  ];
}

// --- Errors ---

/** While a page loads, things race. What goes wrong then counts only when it does so in every load. */
function isSteady({ text, load }: Problem, { problems, loads }: Recording): boolean {
  if (!load) return true;
  const numbers = problems
    .filter((one) => one.text === text && one.load?.dashboard === load.dashboard)
    .map((one) => one.load!.number);
  return new Set(numbers).size >= (loads[load.dashboard]?.length ?? 0);
}

function errors(before: Recording, after: Recording): Difference[] {
  const known = new Set(before.problems.map(({ text }) => text));
  const problems = after.problems
    .filter(({ text }) => !known.has(text))
    .filter((problem) => isSteady(problem, after))
    .map(({ aspect, text, isOwn }): Difference => {
      const kind = isOwn ? aspect : "other";
      return { kind: "error", aspect: kind, where: text, before: "no error", after: text };
    });
  const cards = Object.entries(after.looks).flatMap(([moment, look]) => {
    const old = before.looks[moment]?.errorCards ?? [];
    return errorCards(old, look.errorCards).map((difference) => ({
      ...difference,
      where: `${difference.where} (${moment})`,
    }));
  });
  return [...problems, ...cards];
}

const errorCards = (before: string[], after: string[]): Difference[] =>
  without(after, before).map((text) => ({
    kind: "error",
    aspect: "card",
    where: `error card: ${steady(text)}`,
    before: "no error card",
    after: text,
  }));

// --- Looks ---

/** Times, dates and ids, which differ from run to run. */
export const steady = (text: string): string =>
  text
    .replace(
      /\b(?:just )?now\b|\b(?:in )?(?:an?|\d+) (?:second|minute|hour|day|week|month|year)s?(?: ago)?\b/gi,
      "<time>",
    )
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?(?: ?[AP]M)?\b/gi, "<time>")
    .replace(/\b\d{1,2}[./]\d{1,2}[./]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/g, "<date>")
    .replace(/\b[0-9a-f]{12,}\b/g, "<id>");

/** What browsers take when a style names no font, or one that is unknown. */
const FALLBACK_FONT = /^(?:times|times new roman|serif|-webkit-standard|)$/i;

const isSeen = ({ visible, painted }: Item): boolean => visible && painted;

const rootOf = (path: string): string => path.split(/[/>]/)[0]!;

const parentOf = (path: string): string => path.slice(0, Math.max(path.lastIndexOf("/"), 0));

const isBelow = (path: string, above: string): boolean =>
  path.startsWith(above) && /^[/>]/.test(path.slice(above.length));

/** In the dialog of an editor only the editor counts; the rest was looked at before. */
function itemsOf(look: Look, moment: string): Item[] {
  if (!moment.includes("editor of")) return look.items;
  return look.items.filter(({ path }) => /editor|config/i.test(rootOf(path)));
}

function looks(before: Recording, after: Recording): Difference[] {
  const hasLostVariables =
    without(before.available.variables, after.available.variables).length > 0;
  return Object.entries(before.looks).flatMap(([moment, old]) => {
    const now = after.looks[moment];
    if (!now) return [];
    const unsteady = new Set([
      ...(before.unsteady[moment] ?? []),
      ...(after.unsteady[moment] ?? []),
    ]);
    const pictures = { before: before.pictures[moment]!, after: after.pictures[moment]! };
    return lookDifferences(
      itemsOf(old, moment),
      itemsOf(now, moment),
      unsteady,
      hasLostVariables,
    ).map((difference) => ({ ...difference, where: `${difference.where} (${moment})`, pictures }));
  });
}

/** What a page that was just loaded is compared for. Colours may come late, or by luck not at all. */
const OF_A_LOAD = new Set<Aspect>([
  "element",
  "gone",
  "invisible",
  "empty",
  "size",
  "text",
  "card",
]);

/**
 * The cards and their texts on a page that was loaded directly. What comes first then is luck, so only
 * what differs between every load of one build and every load of the other counts.
 */
function loads(before: Recording, after: Recording): Difference[] {
  return Object.entries(before.loads).flatMap(([name, old]) => {
    const moment = `${name} loaded directly`;
    const pairs = old.flatMap((was) =>
      (after.loads[name] ?? []).map((is) => [
        ...compareItems(was.items, is.items, new Set(), false).found,
        ...errorCards(was.errorCards, is.errorCards),
      ]),
    );
    const [first = [], ...others] = pairs;
    const pictures = picturesOf(before, after, moment);
    return first
      .filter(({ aspect }) => OF_A_LOAD.has(aspect!))
      .filter((difference) => {
        const key = identityOf(difference);
        return others.every((pair) => pair.some((other) => identityOf(other) === key));
      })
      .map((difference) => ({
        ...difference,
        where: `${difference.where} (${moment})`,
        ...pictures,
      }));
  });
}

/** Of the same moment in both builds: one alone shows nothing. */
function picturesOf(
  before: Recording,
  after: Recording,
  moment: string,
): Pick<Difference, "pictures"> {
  const [was, is] = [before.pictures[moment], after.pictures[moment]];
  return was && is ? { pictures: { before: was, after: is } } : {};
}

function lookDifferences(
  old: Item[],
  now: Item[],
  unsteady: ReadonlySet<string>,
  hasLostVariables: boolean,
): Difference[] {
  const { found, pairs } = compareItems(old, now, unsteady, hasLostVariables);
  return [...found, ...placeDifferences(pairs)];
}

/** Everything about the single items; `pairs` are those that are there in both. */
function compareItems(
  old: Item[],
  now: Item[],
  unsteady: ReadonlySet<string>,
  hasLostVariables: boolean,
): { found: Difference[]; pairs: [Item, Item][] } {
  const found: Difference[] = [];
  const current = new Map(now.map((item) => [item.path, item]));
  /** What is inside something that is gone is gone with it. */
  const lost: string[] = [];
  const pairs: [Item, Item][] = [];
  for (const was of old) {
    const is = current.get(was.path);
    if (lost.some((path) => isBelow(was.path, path))) continue;
    if (unsteady.has(`${was.path} visible`)) continue;
    const add = (
      aspect: Aspect,
      from: string,
      to: string,
      kind: Difference["kind"] = "look",
    ): void => {
      found.push({ kind, aspect, where: was.path, before: from, after: to });
    };
    const what = was.text ? `“${was.text.slice(0, 60)}”` : was.tag;
    if (is && was.defined && !is.defined) {
      add("element", `${was.tag} works`, `${was.tag} is unknown to Home Assistant`, "missing");
      lost.push(was.path);
      continue;
    }
    if (!isSeen(was)) continue;
    if (!is || !is.visible) {
      add(is ? "invisible" : "gone", what, "nothing to see");
      lost.push(was.path);
      continue;
    }
    if (!is.painted) {
      add("empty", what, "an empty place");
      continue;
    }
    pairs.push([was, is]);
    found.push(...itemDifferences(was, is, unsteady, hasLostVariables));
  }
  const paths = new Set(old.map(({ path }) => path));
  for (const item of now) {
    if (paths.has(item.path) || !isSeen(item) || !item.text) continue;
    if (unsteady.has(`${item.path} visible`)) continue;
    const after = `“${item.text.slice(0, 60)}”`;
    found.push({ kind: "look", aspect: "new", where: item.path, before: "nothing", after });
  }
  return { found, pairs };
}

function itemDifferences(
  was: Item,
  is: Item,
  unsteady: ReadonlySet<string>,
  hasLostVariables: boolean,
): Difference[] {
  const found: Difference[] = [];
  const add = (
    aspect: Aspect,
    before: unknown,
    after: unknown,
    measured?: Difference["measured"],
  ): void => {
    const texts = { before: String(before), after: String(after) };
    found.push({ kind: "look", aspect, where: was.path, ...texts, ...(measured && { measured }) });
  };
  if (is.shown < was.shown - 0.02)
    add(
      "cut",
      `${Math.round(was.shown * 100)} % to see`,
      `${Math.round(is.shown * 100)} % to see`,
      {
        before: was.shown,
        after: is.shown,
      },
    );
  if (is.covered && !was.covered) add("covered", "free", "something lies over it");
  const isNote = Boolean(was.text) || was.colour !== undefined;
  if (isNote && was.contrast && is.contrast && is.contrast < was.contrast)
    add("unreadable", `contrast ${was.contrast}`, `contrast ${is.contrast}`, {
      before: was.contrast,
      after: is.contrast,
    });
  if (was.font !== undefined && is.font !== undefined)
    if (!FALLBACK_FONT.test(was.font) && FALLBACK_FONT.test(is.font))
      add("unstyled", `font ${was.font}`, `font ${is.font || "of the browser"}`);
  if (!unsteady.has(`${was.path} colour`) && was.colour !== is.colour && was.colour && is.colour)
    add(colourAspect(was.ownColour, hasLostVariables), was.colour, is.colour);
  if (!unsteady.has(`${was.path} background`) && was.background !== is.background && was.background)
    add(
      was.kind === "own" && !is.background
        ? "unstyled"
        : colourAspect(was.ownBackground, hasLostVariables && was.kind === "own"),
      `background ${was.background}`,
      `background ${is.background ?? "none"}`,
    );
  if (!unsteady.has(`${was.path} text`) && steady(was.text) !== steady(is.text))
    add("text", was.text, is.text);
  // Other words need another width.
  const isSameText = was.text === is.text || was.kind === "part";
  if (isSameText && !unsteady.has(`${was.path} box`)) {
    const [width, height] = [2, 3].map((side) => ({
      before: was.box[side]!,
      after: is.box[side]!,
    }));
    const change = ({ before, after }: { before: number; after: number }): number =>
      Math.max(before, after, 1) / Math.max(Math.min(before, after), 1);
    const isWider = change(width!) > change(height!);
    const side = isWider ? width! : height!;
    if (Math.abs(side.before - side.after) > 2) {
      const name = isWider ? "wide" : "high";
      add("size", `${side.before} px ${name}`, `${side.after} px ${name}`, side);
    }
  }
  return found;
}

function colourAspect(isOwn: boolean | undefined, hasLostVariables: boolean): Aspect {
  // A colour that no variable holds was chosen by the subject; Home Assistant has no say in it.
  if (isOwn) return "own-colour";
  return hasLostVariables ? "unstyled" : "colour";
}

type Box = Item["box"];

const overlapOf = ([left, top, width, height]: Box, [x, y, wide, high]: Box): number => {
  const across = Math.min(left + width, x + wide) - Math.max(left, x);
  const down = Math.min(top + height, y + high) - Math.max(top, y);
  if (across <= 0 || down <= 0) return 0;
  return (across * down) / Math.max(Math.min(width * height, wide * high), 1);
};

/** How one thing lies to another: `beside` or `below` it, which a mere shift does not change. */
function relationOf([left, top, width, height]: Box, [x, y, wide, high]: Box): string {
  const across = Math.min(left + width, x + wide) - Math.max(left, x);
  const down = Math.min(top + height, y + high) - Math.max(top, y);
  if (across <= 1 && down > Math.min(height, high) / 2) return left < x ? "before" : "behind";
  if (down <= 1 && across > Math.min(width, wide) / 2) return top < y ? "above" : "below";
  return "";
}

/** Things that lie on each other now, or beside instead of below each other. */
function placeDifferences(pairs: [Item, Item][]): Difference[] {
  const found: Difference[] = [];
  const isLeaf = ({ kind, text, tag }: Item): boolean =>
    kind === "part" || Boolean(text) || /^(img|svg|canvas|button|input)$/.test(tag);
  for (const [index, [was, is]] of pairs.entries()) {
    for (const [otherWas, otherIs] of pairs.slice(index + 1)) {
      if (rootOf(was.path) !== rootOf(otherWas.path)) continue;
      if (isBelow(otherWas.path, was.path)) continue;
      const where = `${was.path} and ${otherWas.path}`;
      if (isLeaf(was) && isLeaf(otherWas)) {
        const before = overlapOf(was.box, otherWas.box);
        const after = overlapOf(is.box, otherIs.box);
        if (after > before + 0.1)
          found.push({
            kind: "look",
            aspect: "overlap",
            where,
            before: `${Math.round(before * 100)} % on each other`,
            after: `${Math.round(after * 100)} % on each other`,
            measured: { before, after },
          });
      }
      if (parentOf(was.path) !== parentOf(otherWas.path)) continue;
      const [from, to] = [relationOf(was.box, otherWas.box), relationOf(is.box, otherIs.box)];
      if (from && to && from !== to)
        found.push({ kind: "look", aspect: "moved", where, before: from, after: to });
    }
  }
  return found;
}

// --- Reactions ---

/** What only colours or texts of the subject show, in contrast to what it makes Home Assistant do. */
const isLocal = (effect: string): boolean => /^(?:changes a|shows or hides)/.test(effect);

/** On and off are one: which of them a press asks for depends on the state it finds. */
const family = (effect: string): string =>
  effect
    .replace(/\.(?:turn_on|turn_off|toggle)\b/, ".toggle")
    .replace(/\.(?:lock|unlock)\b/, ".toggle")
    .replace(/\.(?:open|close)_cover\b/, ".toggle");

function reactionDifference(where: string, before: Effects, after: Effects): Difference[] {
  const text = { before: before.join("; ") || "nothing", after: after.join("; ") || "nothing" };
  const make = (aspect: Aspect): Difference[] => [{ kind: "reaction", aspect, where, ...text }];
  const isStep = /^[^:]+: (?:(?:long |double )?(?:press|tap)|Enter|drag) on /.test(where);
  const outcome = before.filter((effect) => !isLocal(effect)).map(family);
  const now = after.filter((effect) => !isLocal(effect)).map(family);
  if (isStep && outcome.length) {
    if (without(outcome, now).length)
      return make(now.length && outcome.length <= now.length ? "changed" : "lost");
    // A menu or a hint that opens as well does no harm.
    const more = without(now, outcome).filter((effect) => /^(?:calls|goes)|dialog/.test(effect));
    return more.length ? make("added") : [];
  }
  // What a card only shows itself may differ a little, but not vanish.
  if (isStep) return before.length && !after.length ? make("lost") : [];
  return without(before, after).length ? make("lost") : [];
}

function reactions(before: Recording, after: Recording): Difference[] {
  const found: Difference[] = [];
  for (const [where, effects] of Object.entries(before.reactions)) {
    if (FORM_FIELD.test(where)) continue;
    const now = after.reactions[where];
    if (where.includes(": double press on ")) {
      // Two presses often do just what one does; only what is done for two counts.
      const press = before.reactions[where.replace("double press", "press")] ?? [];
      const once = (effect: string): string => family(effect).replace(/ \(\d+ times\)$/, "");
      if (effects.every((effect) => press.map(once).includes(once(effect)))) continue;
    }
    // Any other reaction is seen in what it changes.
    const [, name] = /^(.+): open directly$/.exec(where) ?? [];
    const pictures = name ? picturesOf(before, after, `${name} loaded directly`) : {};
    if (now)
      found.push(
        ...reactionDifference(where, effects, now).map((one) => ({ ...one, ...pictures })),
      );
  }
  return [...found, ...forms(before, after)];
}

const FORM_FIELD = /^(.*editor of .*): form field (.*)$/;

/**
 * The settings of each form, and whether one could be changed. Home Assistant may build one setting of
 * several fields (`layout` and `layout 2`), and of others another night: one that works is enough.
 */
function settingsOf({ reactions }: Recording): Map<string, Map<string, boolean>> {
  const found = new Map<string, Map<string, boolean>>();
  for (const [where, effects] of Object.entries(reactions)) {
    const [, editor, field] = where.match(FORM_FIELD) ?? [];
    if (!editor || !field) continue;
    const settings = found.get(editor) ?? new Map<string, boolean>();
    const setting = field.replace(/ \d+$/, "");
    settings.set(setting, Boolean(settings.get(setting)) || effects.length > 0);
    found.set(editor, settings);
  }
  return found;
}

/** One difference for a form of which most is dead, and else one for each setting that is. */
function forms(before: Recording, after: Recording): Difference[] {
  const current = settingsOf(after);
  return [...settingsOf(before)].flatMap(([editor, settings]) => {
    const now = current.get(editor);
    // That the editor does not open at all is a difference of its own.
    if (!now) return [];
    const working = [...settings].filter(([, works]) => works).map(([name]) => name);
    const left = working.filter((name) => now.get(name));
    const moment = editor.replace(": editor of", " editor of");
    const pictures = picturesOf(before, after, moment);
    const make = (where: string, from: string, to: string, share: number[]): Difference => ({
      ...{ kind: "reaction", aspect: "field", where, before: from, after: to },
      measured: { before: share[0]!, after: share[1]! },
      ...pictures,
    });
    if (working.length >= 2 && left.length < working.length / 2) {
      const list = (names: string[]): string => `can be changed: ${names.join(", ") || "nothing"}`;
      return make(`${editor}: form`, list(working), list(left), [working.length, left.length]);
    }
    return without(working, left).map((name) => {
      const is = now.has(name) ? "does nothing" : "not there";
      return make(`${editor}: form field ${name}`, "changes the configuration", is, [1, 0]);
    });
  });
}

/** Cards that hide or change what is around the view, such as the menu, are seen by what is not there. */
function surroundings(before: Recording, after: Recording): Difference[] {
  return Object.entries(before.around).flatMap(([screen, usual]) => {
    const moment = `${screen} at rest`;
    const old = before.looks[moment]?.around ?? [];
    const now = after.looks[moment]?.around ?? [];
    return without(usual, old)
      .filter((name) => now.includes(name) && after.around[screen]?.includes(name))
      .map((name): Difference => ({
        kind: "reaction",
        aspect: "lost",
        where: `${screen}: hides ${name}`,
        before: "hidden",
        after: "visible",
      }));
  });
}
