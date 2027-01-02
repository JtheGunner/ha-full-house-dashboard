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
  /** YAML that is added to the configuration of Home Assistant, such as `template:`. */
  configuration?: string;
}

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
  /** Pictures, if there are any. */
  pictures?: { before: string; after: string };
}

export interface Comparison {
  subject: string;
  before: Build;
  after: Build;
  differences: Difference[];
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
  /** Commits of the frontend or the core between both builds, the likeliest first. */
  commits: {
    repository: string;
    sha: string;
    title: string;
    files: string[];
    /** It touches what is broken or what the subject uses. Without it, it is only one of many. */
    isLikely?: boolean;
  }[];
  explanation: string;
  /** What the likeliest commits changed, or what differs in the installed files when none is known. */
  diff?: string;
}

export interface Repair {
  branch: string;
  /** Empty when nothing was made. */
  commit: string;
  /** Every build the repair was checked with, the lowest supported version always among them. */
  checkedWith: { build: string; result: Verdict["result"] }[];
  /** Why it was turned down; a repair that loosens or deletes a test always is. */
  rejected?: string;
  /**
   * The repair works, but an original test passes only when it is changed. Then `rejected` is set, too,
   * and the branch is there for a person to decide.
   */
  needsPerson?: boolean;
  /** The same repair on other bases, such as the last release, each checked on its own. */
  alsoOn?: {
    ref: string;
    branch?: string;
    commit?: string;
    checkedWith: { build: string; result: Verdict["result"] }[];
    rejected?: string;
  }[];
  /** What is allowed, but has to be looked at by a person, such as a change of the test setup. */
  flags?: string[];
  attempts?: number;
  /** What was done, in the words of Claude. Nothing that was checked. */
  description?: { title: string; explanation: string };
  seconds: number;
  dollars: number;
}
