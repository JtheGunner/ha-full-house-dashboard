/** Applies changes of the settings to what is saved by now, where another device may have saved, too. */
import {
  entityIdOf,
  isRecord,
  type EntityItem,
  type FullHouseConfig,
  type ViewConfig,
  viewPath,
} from "./config";
import {
  isSame,
  mergeList,
  mergeOrder,
  placesByContent,
  placesByKey,
  type Likeness,
  type Versions,
} from "./list-merge";
import {
  listIn,
  mergeBar,
  mergePages,
  movePages,
  type Dashboard,
  type Moved,
  type PageOptions,
  type SettingsVersions,
} from "./page-merge";

type Values = Record<string, unknown>;
/** Merges one value; `undefined` stands for one that is not there. */
type Merge = (saved: unknown, opened: unknown, edited: unknown) => unknown;

const valuesIn = (value: unknown): Values => (isRecord(value) ? value : {});

const isEmpty = (value: unknown): boolean =>
  value === undefined || (typeof value === "object" && Object.keys(value ?? {}).length === 0);

/** Without the entries that say nothing. */
const filled = <T extends object>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, part]) => !isEmpty(part))) as T;

/** The later change counts; what was not changed here stays as it is saved. */
const whole: Merge = (saved, opened, edited) => (isSame(opened, edited) ? saved : edited);

/** The same, but what was only removed here stays when another device has changed it. */
const unlessChanged: Merge = (saved, opened, edited) =>
  edited === undefined && !isSame(saved, opened) ? saved : whole(saved, opened, edited);

/** Merges key by key; `parts` and `others` say how where the value is not just another record. */
const fields =
  (parts: Record<string, Merge> = {}, others?: Merge): Merge =>
  (saved, opened, edited) => {
    if (isSame(opened, edited)) return saved;
    const isRemoved = edited === undefined && isRecord(opened);
    if (!isRecord(edited) && !isRemoved) return edited;
    const [from, before, after] = [saved, opened, edited].map(valuesIn) as [Values, Values, Values];
    const merged = Object.fromEntries(
      Object.keys({ ...from, ...after })
        .map((key) => {
          const merge = (Object.hasOwn(parts, key) && parts[key]) || others || fields();
          return [key, merge(from[key], before[key], after[key])] as const;
        })
        .filter(([, value]) => value !== undefined),
    );
    return isRemoved && isEmpty(merged) ? undefined : merged;
  };

/** Merges a list; one that is left empty goes. */
const list =
  <T>(merge: (versions: Versions<T>) => T[]): Merge =>
  (saved, opened, edited) => {
    if (isSame(opened, edited)) return saved;
    const before = listIn(opened as T[] | undefined);
    const merged = merge({
      saved: listIn(saved as T[] | undefined, before),
      opened: before,
      edited: listIn(edited as T[] | undefined),
    });
    return merged.length > 0 ? merged : undefined;
  };

/** Entries with a name of their own, such as entities. */
const byKey = <T>(keyOf: (item: T) => unknown): Merge =>
  list<T>((versions) =>
    mergeList(versions, {
      places: {
        saved: placesByKey(versions.opened, versions.saved, keyOf),
        edited: placesByKey(versions.opened, versions.edited, keyOf),
      },
      isTwin: (saved, edited) => keyOf(saved) === keyOf(edited),
      isChanged: () => false,
      merge: (saved) => saved,
    }),
  );

/** Entries without one, such as cards. */
const byContent = (likeness: Likeness<unknown>, merge: Merge): Merge =>
  list<unknown>((versions) =>
    mergeList(versions, {
      places: {
        saved: placesByContent(versions.opened, versions.saved, likeness),
        edited: placesByContent(versions.opened, versions.edited, likeness),
      },
      // Nobody needs the same card or rule twice, also when two people have each added it.
      isTwin: isSame,
      isChanged: (before, after) => !isSame(before, after),
      merge,
    }),
  );

/** Also the tiles of the moment area, where a word can stand in place of an entity. */
const entities = byKey((item: EntityItem) => (isRecord(item) ? entityIdOf(item) : item));

const hasSame = (before: unknown, after: unknown, key: string): boolean =>
  isSame(valuesIn(before)[key], valuesIn(after)[key]);

/** A card is another one when it shows something else. */
const cards = byContent(
  { isAlike: (before, after) => ["type", "entity"].every((key) => hasSame(before, after, key)) },
  whole,
);

/** Tiles or cards, never both: with another kind than the saved one, the later content counts. */
function withContent(merge: Merge): Merge {
  return (saved, opened, edited) => {
    const merged = merge(saved, opened, edited);
    const values = valuesIn(merged);
    if (!values.tiles || !values.cards || isSame(merged, saved)) return merged;
    const own = valuesIn(edited);
    return filled({ ...values, tiles: own.tiles, cards: own.cards });
  };
}

const content = withContent(fields({ tiles: entities, cards }));

/** What a rule is known by: its name, or its time where the name was changed. */
const rules = byContent(
  {
    nameOf: (rule) => valuesIn(rule).name,
    isAlike: (before, after) => ["name", "when"].some((key) => hasSame(before, after, key)),
  },
  // Parts of two times can make one that does not exist.
  withContent(fields({ tiles: entities, cards, when: whole })),
);

/** Kept as a whole where both sides changed the same of it, and one of them removed it. */
const popup: Merge = (saved, opened, edited) => {
  const [now, before] = [valuesIn(saved), valuesIn(opened)];
  const isInConflict = Object.keys(before).some(
    (key) => key in now && !isSame(now[key], before[key]),
  );
  if (edited === undefined && isInConflict) return saved;
  // Removed on the other side and changed here.
  if (saved === undefined && opened !== undefined && !isSame(opened, edited)) return edited;
  return fields({ sections: unlessChanged, add: unlessChanged })(saved, opened, edited);
};

/** Each light is in one pair only, so the pairs that were connected here win. */
const lightPairs: Merge = (saved, opened, edited) => {
  const merged = fields()(saved, opened, edited);
  if (!isRecord(merged)) return merged;
  const [before, after] = [valuesIn(opened), valuesIn(edited)];
  const own = Object.keys(after).filter((id) => !isSame(before[id], after[id]));
  const taken = new Set<unknown>(own.flatMap((id) => [id, after[id] || id]));
  return Object.fromEntries(
    Object.entries(merged).filter(
      ([id, lamp]) => own.includes(id) || !(taken.has(id) || taken.has(lamp)),
    ),
  );
};

const roomOrder = list<string>(({ saved, opened, edited }) =>
  // Without an entry here, the rooms are sorted by name again.
  edited.length === 0 ? [] : mergeOrder(saved, edited, (id) => !opened.includes(id)),
);

const settings = fields({
  // One per style as a whole: parts of two versions can make one that cannot be shown.
  backgrounds: fields({}, whole),
  room_order: roomOrder,
  hide: entities,
  hints: fields({ leave_out: entities }),
  light_pairs: lightPairs,
  popups: fields({ domains: fields({}, popup), entities: fields({}, popup) }),
  moment: fields({ rules, otherwise: content }),
  // These two follow below, because they depend on each other.
  views: (saved) => saved,
  bar: fields({ hide: (saved) => saved, order: (saved) => saved }),
});

/** Cards or sections, never both: with another kind than the saved one, the later content counts. */
function page(saved: ViewConfig, opened: ViewConfig, edited: ViewConfig): ViewConfig {
  const merged = fields({
    cards: (now, before, after) => cards(now, before, after) ?? (isSame(before, after) ? now : []),
  })(saved, opened, edited) as ViewConfig;
  if (!isRecord(merged) || isSame(merged, saved) || !merged.cards || !merged.sections)
    return merged;
  const next = { ...merged, type: edited.type, cards: edited.cards };
  delete next.sections;
  if (next.type === undefined) delete next.type;
  return next;
}

/** The pages edited here that get another address because somebody else has taken theirs. */
export const movedAddresses = (
  saved: FullHouseConfig,
  opened: FullHouseConfig,
  edited: FullHouseConfig,
  options: MergeOptions,
): Moved => mergePages({ saved, opened, edited }, options, page).moved;

export interface MergeOptions extends PageOptions {
  /** For links to its pages. */
  dashboard?: Dashboard;
}

/**
 * Applies to `saved` what was changed between `opened` and `edited`. Whatever else has been saved
 * in the meantime stays, also within lists.
 */
export function mergeSettings(
  saved: FullHouseConfig,
  opened: FullHouseConfig,
  edited: FullHouseConfig,
  options: MergeOptions = {},
): FullHouseConfig {
  const versions: SettingsVersions = { saved, opened, edited };
  const { views, pages, moved } = mergePages(versions, options, page);
  if (moved.size > 0)
    return mergeSettings(saved, opened, movePages(edited, opened, moved, options.dashboard), {
      ...options,
      origins: options.origins ?? edited.views?.map(viewPath),
    });
  const merged = settings(saved, opened, edited) as FullHouseConfig;
  if (isSame([opened.views, opened.bar], [edited.views, edited.bar])) return merged;
  // Written by hand and no bar at all, it stays, so that the check can name it.
  if (merged.bar !== undefined && !isRecord(merged.bar)) return { ...merged, views };
  const bar = filled({ ...merged.bar, ...mergeBar(versions, pages) });
  const next: FullHouseConfig = { ...merged, views, bar };
  for (const key of ["views", "bar"] as const) if (isEmpty(next[key])) delete next[key];
  return next;
}
