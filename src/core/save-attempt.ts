/** Saves changes of the settings, also again when nobody knows whether they have been saved. */
import type { FullHouseConfig } from "./config";
import { isSame } from "./list-merge";
import { freePath, movePages, type Moved, type PageOrigins } from "./page-merge";
import { ownPaths } from "./settings-edit";
import { mergeSettings, movedAddresses, type MergeOptions } from "./settings-merge";

/** What was sent to be saved. */
export interface Attempt {
  /** What was saved at that moment. */
  before: FullHouseConfig;
  sent: FullHouseConfig;
  edited: FullHouseConfig;
  origins: PageOrigins;
  /** Other addresses of pages in `edited`. */
  moved: Moved;
}

export interface Edited {
  settings: FullHouseConfig;
  attempt: Attempt;
}

/** Whether all that was sent is there, also when more has been saved since. */
const hasArrived = (
  saved: FullHouseConfig,
  { before, sent }: Attempt,
  dashboard: MergeOptions["dashboard"],
): boolean =>
  isSame(saved, sent) ||
  isSame(mergeSettings(saved, before, sent, { dashboard, isSentAgain: true }), saved);

/**
 * Applies what was edited to `saved`. `lost` is an attempt to save without an answer: where it has
 * arrived, only what was edited since is left to do. Without it, a new page that equals one which
 * is there by now is that of somebody else.
 */
export function saveEdited(
  saved: FullHouseConfig,
  opened: FullHouseConfig,
  edited: FullHouseConfig,
  { origins = ownPaths(edited), dashboard }: Pick<MergeOptions, "origins" | "dashboard">,
  lost?: Attempt,
): Edited {
  const known = ownPaths(opened);
  const former = origins.map((path) => (path && known.includes(path) ? path : undefined));
  const isThere = lost !== undefined && hasArrived(saved, lost, dashboard);
  const before = isThere ? movePages(lost.edited, opened, lost.moved, dashboard) : opened;
  const after = isThere ? movePages(edited, opened, movesSince(lost, edited), dashboard) : edited;
  const options = { origins: isThere ? originsSince(lost, edited, former) : former, dashboard };
  const moved = movedAddresses(saved, before, after, options);
  const settings = mergeSettings(saved, before, after, options);
  const paths = ownPaths(after);
  return {
    settings,
    attempt: {
      before: saved,
      sent: settings,
      edited,
      origins: former,
      moved: new Map(
        ownPaths(edited).map((path, index) => [path, moved.get(paths[index]!) ?? paths[index]!]),
      ),
    },
  };
}

/** The addresses under which pages were sent, and others for pages added since that have one of them. */
function movesSince({ moved }: Attempt, edited: FullHouseConfig): Moved {
  const moves = new Map(moved);
  const paths = ownPaths(edited);
  for (const path of paths) {
    const targets = [...moves.values()];
    if (moves.has(path) || !targets.includes(path)) continue;
    moves.set(
      path,
      freePath(path, (other) => targets.includes(other) || paths.includes(other)),
    );
  }
  return moves;
}

/** The address under which each page was sent; nothing for one that was added since. */
function originsSince(lost: Attempt, edited: FullHouseConfig, origins: PageOrigins): PageOrigins {
  const sent = ownPaths(lost.edited);
  return ownPaths(edited).map((path, index) => {
    const origin = origins[index];
    const place =
      origin === undefined
        ? sent.findIndex((other, at) => other === path && lost.origins[at] === undefined)
        : lost.origins.indexOf(origin);
    return place < 0 ? undefined : lost.moved.get(sent[place]!);
  });
}
