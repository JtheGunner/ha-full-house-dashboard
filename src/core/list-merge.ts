/** Merges a list that two devices have changed at the same time, so that no entry is lost. */

export const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** For each entry of a list, its place in the list as it was before; nothing for a new one. */
export type Places = (number | undefined)[];

/** A list as it is saved now, as it was before the changes, and as it was edited here. */
export interface Versions<T> {
  saved: T[];
  opened: T[];
  edited: T[];
}

export interface ListRules<T> {
  places: { saved: Places; edited: Places };
  /** Whether two new entries are one and the same, added on both sides. */
  isTwin: (saved: T, edited: T) => boolean;
  /** Whether an entry was changed; then it stays although the other side has removed it. */
  isChanged: (before: T, after: T) => boolean;
  merge: (saved: T, opened: T, edited: T) => T;
}

/** One entry in all versions that have it. */
export interface Entry<T> {
  saved?: T;
  opened?: T;
  edited?: T;
  /** What is left of it; nothing when it was removed. */
  merged?: T;
}

function mergedOf<T>({ saved, opened, edited }: Entry<T>, rules: ListRules<T>): T | undefined {
  const left = saved === undefined ? edited : saved;
  if (opened === undefined) return left;
  if (saved !== undefined && edited !== undefined) return rules.merge(saved, opened, edited);
  return left !== undefined && rules.isChanged(opened, left) ? left : undefined;
}

/** All of `first`, and what only `second` has beside its neighbour there. */
function joinOrders<T>(first: Entry<T>[], second: Entry<T>[]): Entry<T>[] {
  const joined = [...first];
  second.forEach((entry, index) => {
    if (joined.includes(entry)) return;
    if (index === 0) {
      const next = second.find((other) => first.includes(other));
      joined.splice(next ? joined.indexOf(next) : joined.length, 0, entry);
      return;
    }
    let place = joined.indexOf(second[index - 1]!) + 1;
    // What only the other side has at the same place comes first.
    while (joined[place] && !second.includes(joined[place]!)) place += 1;
    joined.splice(place, 0, entry);
  });
  return joined;
}

/**
 * All entries in their new order, the removed ones included. The order is the saved one, except
 * where it was changed here.
 */
export function mergeEntries<T>(
  { saved, opened, edited }: Versions<T>,
  rules: ListRules<T>,
): Entry<T>[] {
  const known = opened.map<Entry<T>>((value) => ({ opened: value }));
  const entryAt = (place: number | undefined): Entry<T> =>
    place === undefined ? {} : known[place]!;
  const savedOrder = saved.map((value, index) =>
    Object.assign(entryAt(rules.places.saved[index]), { saved: value }),
  );
  const twinOf = (value: T): Entry<T> | undefined =>
    savedOrder.find(
      (entry) =>
        entry.opened === undefined &&
        entry.edited === undefined &&
        rules.isTwin(entry.saved!, value),
    );
  const editedOrder = edited.map((value, index) => {
    const place = rules.places.edited[index];
    const twin = place === undefined ? twinOf(value) : undefined;
    return Object.assign(twin ?? entryAt(place), { edited: value });
  });
  const kept = rules.places.edited.filter((place) => place !== undefined);
  const isReordered = kept.some((place, index) => index > 0 && place < kept[index - 1]!);
  const order = isReordered
    ? joinOrders(editedOrder, savedOrder)
    : joinOrders(savedOrder, editedOrder);
  for (const entry of order) entry.merged = mergedOf(entry, rules);
  return order;
}

export const mergeList = <T>(versions: Versions<T>, rules: ListRules<T>): T[] =>
  mergeEntries(versions, rules).flatMap(({ merged }) => (merged === undefined ? [] : [merged]));

/** Finds entries again by what they are known by; of equal ones, the first is the first. */
export function placesByKey<T>(before: T[], after: T[], keyOf: (item: T) => unknown): Places {
  const keys = before.map(keyOf);
  const taken = new Set<number>();
  return after.map((item) => {
    const key = keyOf(item);
    const place = keys.findIndex((other, index) => other === key && !taken.has(index));
    if (place < 0) return undefined;
    taken.add(place);
    return place;
  });
}

/** What tells that an entry without an id is the same one after a change. */
export interface Likeness<T> {
  /** Counts only while no other entry has the same name. */
  nameOf?: (item: T) => unknown;
  /** Whether an entry can be another one that stood at the same place. */
  isAlike: (before: T, after: T) => boolean;
}

/** The place of the only open entry with this name. */
function onlyPlace<T>(
  list: T[],
  isOpen: (place: number) => boolean,
  hasName: (item: T) => boolean,
): number | undefined {
  const found = list.flatMap((item, place) => (isOpen(place) && hasName(item) ? [place] : []));
  return found.length === 1 ? found[0] : undefined;
}

/**
 * Finds entries again that have no id: by their whole content, then by a name that only one has,
 * then by their place between two entries that were found. What stays unclear counts as new, and the
 * former entry as removed, so that in doubt both versions are kept.
 */
export function placesByContent<T>(
  before: T[],
  after: T[],
  { nameOf, isAlike }: Likeness<T>,
): Places {
  const places = placesByKey(before, after, (item) => JSON.stringify(item));
  const isFree = (place: number): boolean => !places.includes(place);
  const isOpen = (index: number): boolean => places[index] === undefined;
  if (nameOf)
    after.forEach((item, index) => {
      const hasName = (other: T): boolean => nameOf(other) === nameOf(item);
      if (isOpen(index) && onlyPlace(after, isOpen, hasName) === index)
        places[index] = onlyPlace(before, isFree, hasName);
    });
  for (let start = 0; start < after.length; start += 1) {
    let end = start;
    while (end < after.length && isOpen(end)) end += 1;
    const from = start === 0 ? 0 : places[start - 1]! + 1;
    const to = end === after.length ? before.length : places[end]!;
    if (to - from === end - start)
      for (let index = start; index < end; index += 1) {
        const place = from + index - start;
        if (isFree(place) && isAlike(before[place]!, after[index]!)) places[index] = place;
      }
    start = end;
  }
  return places;
}

/**
 * A list of names that is nothing but an order: the one saved last counts. Only what `isUnknown`
 * here is taken over from `saved`, beside its neighbour; without one in the list it is left out,
 * and then comes where such a thing usually is.
 */
export function mergeOrder(
  saved: string[],
  edited: string[],
  isUnknown: (name: string) => boolean,
): string[] {
  const order = [...edited];
  saved.forEach((name, index) => {
    if (order.includes(name) || !isUnknown(name)) return;
    const before = saved
      .slice(0, index)
      .filter((other) => order.includes(other))
      .at(-1);
    const after = saved.slice(index + 1).find((other) => order.includes(other));
    if (before !== undefined) order.splice(order.indexOf(before) + 1, 0, name);
    else if (after !== undefined) order.splice(order.indexOf(after), 0, name);
  });
  return order;
}
