/** What every part of the night watch hands to the next one. See docs/night-watch.md. */

/** A Home Assistant that is installed and can be started. */
export interface Build {
  /** `2026.12.2`, `2027.1.0b0` or `nightly-20270101`. */
  id: string;
  /** Folder of the Python environment, for `HOME_ASSISTANT_ENVIRONMENT`. */
  environment: string;
  core: { version: string; commit?: string };
  frontend: { version: string };
}

/** Something to watch: this dashboard, or any other card for Home Assistant. */
export interface Subject {
  name: string;
  /** JavaScript file that Home Assistant loads as a resource. */
  bundle: string;
  /** Dashboard configuration it is shown with. */
  dashboard: { views: object[] } | { strategy: object };
  /** A second dashboard of its cards, set up by hand in ways the first one does not show. */
  handMade?: { views: object[]; [setting: string]: unknown };
  /** YAML that is added to the configuration of Home Assistant, such as `template:`. */
  configuration?: string;
  /** Only for this dashboard: its browser tests are run, too. */
  hasBrowserTests?: boolean;
}

/**
 * What exactly differs, for the rules of the judge:
 * - of `missing`: `element` (shown, but unknown to Home Assistant now), `element-gone` (nowhere in
 *   Home Assistant any more), `command`, `service`, `helper` and `member` (of `hass`), or a `hint`, which
 *   is no break by itself, such as a CSS variable that is gone
 * - of `error`: `exception`, `console`, `card`, `command`, `request`, or `other`, which does not come from
 *   the subject
 * - of `look`: `gone`, `invisible`, `empty`, `cut`, `covered`, `unreadable`, `unstyled`, `own-colour`,
 *   `colour`, `moved`, `overlap`, `size`, `text`, `new`
 * - of `reaction`: `lost`, `changed`, `added`, `field`
 * - of `test`: `test`, or `setup` when none of them could begin
 */
export type Aspect =
  | "element"
  | "element-gone"
  | "command"
  | "service"
  | "helper"
  | "member"
  | "hint"
  | "exception"
  | "console"
  | "card"
  | "request"
  | "other"
  | "gone"
  | "invisible"
  | "empty"
  | "cut"
  | "covered"
  | "unreadable"
  | "unstyled"
  | "own-colour"
  | "colour"
  | "moved"
  | "overlap"
  | "size"
  | "text"
  | "new"
  | "lost"
  | "changed"
  | "added"
  | "field"
  | "test"
  | "setup";

/** One thing that differs between a build that works and the one that is looked at. */
export interface Difference {
  /**
   * `missing`: an element or a service of Home Assistant that is used is gone.
   * `error`: an exception, a failed card or a refused request that was not there before.
   * `test`: a browser test that passed fails.
   * `look`: place, size, colour or text changed.
   * `reaction`: a press, a swipe or a change of state no longer does the same.
   */
  kind: "missing" | "error" | "test" | "look" | "reaction";
  /** Where, in words that stay the same from night to night, so that it can be recognized. */
  where: string;
  before: string;
  after: string;
  aspect?: Aspect;
  /** What was measured, such as the contrast of a text or the share of it that can be seen. */
  measured?: { before: number; after: number };
  /** Pictures, if there are any. */
  pictures?: { before: string; after: string };
}

export interface Comparison {
  subject: string;
  before: Build;
  after: Build;
  differences: Difference[];
  /** What failed in the run itself, such as a Home Assistant that did not start. */
  failures?: string[];
  /** What could not be looked at in either build, so that nobody takes silence for a proof. */
  unseen?: string[];
  /** Warnings of Home Assistant about the subject: breaks of a later version. */
  announced?: string[];
}

/**
 * `fine`: nothing changed, or only what Home Assistant changed on purpose around the subject.
 * `broken`: the subject looks or reacts worse; `reasons` says which differences say so.
 * `unclear`: the run itself failed, such as a download; it is run again and never reported as a break.
 */
export interface Verdict {
  comparison: Comparison;
  result: "fine" | "broken" | "unclear";
  reasons: Difference[];
  explanation: string;
}

/** What changed in Home Assistant between the last build that works and the first that does not. */
export interface Cause {
  lastGood: Build;
  firstBad: Build;
  /** Commits of the frontend or the core that touch what the subject uses, the likeliest first. */
  commits: { repository: string; sha: string; title: string; files: string[] }[];
  explanation: string;
}

export interface Repair {
  branch: string;
  commit: string;
  /** Every build the repair was checked with, the lowest supported version always among them. */
  checkedWith: { build: string; result: Verdict["result"] }[];
  /** Why it was turned down; a repair that loosens or deletes a test always is. */
  rejected?: string;
  seconds: number;
  dollars: number;
}
