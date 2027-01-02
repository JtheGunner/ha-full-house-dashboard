/**
 * The own backgrounds of one style while they are edited: what was entered stays, also where
 * something else is shown and saved.
 */
import {
  type Background,
  type ColorsBackground,
  isPicture,
  isWholeDay,
  type StyleBackground,
} from "./background";
import { TIMES, type TimeOfDay } from "./time-of-day";

export type Slot = "whole-day" | TimeOfDay;

export interface Draft {
  /** What is shown, and saved once it is there. */
  kind: "built-in" | "colors" | "picture";
  /** Nothing until the user changes a colour. */
  colors?: ColorsBackground;
  image?: string;
  /** Only one that is stronger than the least that counts. */
  veil?: number;
}

/** While the whole day is built in, each time of day counts on its own. */
export type Drafts = Readonly<Record<Slot, Draft>>;

const SLOTS: readonly Slot[] = ["whole-day", ...TIMES];
const BUILT_IN: Draft = { kind: "built-in" };

const mapSlots = (change: (slot: Slot) => Draft): Drafts =>
  Object.fromEntries(SLOTS.map((slot) => [slot, change(slot)])) as Record<Slot, Draft>;

export const NO_DRAFTS: Drafts = mapSlots(() => BUILT_IN);

export const changeDraft = (drafts: Drafts, slot: Slot, change: Partial<Draft>): Drafts => ({
  ...drafts,
  [slot]: { ...drafts[slot], ...change },
});

/** Everything as it is built in; what was entered comes back with the next choice. */
export const builtInDrafts = (drafts: Drafts): Drafts =>
  mapSlots((slot) => ({ ...drafts[slot], ...BUILT_IN }));

function readDraft(own: Background | undefined, before: Draft): Draft {
  if (!own) return { ...before, ...BUILT_IN };
  if (isPicture(own)) return { ...before, kind: "picture", image: own.image, veil: own.veil };
  return { ...before, kind: "colors", colors: own };
}

/** Takes over what is stored; what was entered `before` and is not shown now stays. */
export function readDrafts(
  own: StyleBackground | null | undefined,
  before: Drafts = NO_DRAFTS,
): Drafts {
  if (own && isWholeDay(own))
    return { ...before, "whole-day": readDraft(own, before["whole-day"]) };
  return mapSlots((slot) =>
    readDraft(slot === "whole-day" ? undefined : own?.[slot], before[slot]),
  );
}

/** What a draft puts in place of the built-in background; nothing while it is not complete. */
export function backgroundOf({ kind, colors, image, veil }: Draft): Background | undefined {
  if (kind === "colors") return colors;
  if (kind === "built-in" || !image) return undefined;
  return veil === undefined ? { image } : { image, veil };
}

export function writeDrafts(drafts: Drafts): StyleBackground | undefined {
  if (drafts["whole-day"].kind !== "built-in") return backgroundOf(drafts["whole-day"]);
  const own = TIMES.flatMap((time) => {
    const background = backgroundOf(drafts[time]);
    return background ? [[time, background] as const] : [];
  });
  return own.length > 0 ? Object.fromEntries(own) : undefined;
}
