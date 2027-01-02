import type { Look } from "./probe.ts";

/** What a press, a change of state or another step led to, such as `calls light.toggle light.desk`. */
export type Effects = string[];

export interface Problem {
  aspect: "exception" | "console" | "command" | "request";
  text: string;
  /** It comes from the code of the subject, not from Home Assistant alone. */
  isOwn: boolean;
  /** Set while the page itself was loaded several times, see `loads`: which of these it was. */
  load?: { dashboard: string; number: number };
}

/** All that was seen of a subject in one build, ready to be compared. */
export interface Recording {
  /** What the run itself failed at. Nothing else counts then. */
  failures: string[];
  /** What could not be looked at. */
  unseen: string[];
  problems: Problem[];
  announced: string[];
  /** By moment, such as `desktop at rest`. */
  looks: Record<string, Look>;
  /** Parts of a look that change by themselves, as `path property`. */
  unsteady: Record<string, string[]>;
  pictures: Record<string, string>;
  /** What several loads of the page itself showed, by dashboard, such as `desktop`. */
  loads: Record<string, Look[]>;
  reactions: Record<string, Effects>;
  /** What is visible around a dashboard without the subject. */
  around: Record<string, string[]>;
  available: {
    elements: string[];
    commands: string[];
    services: string[];
    members: string[];
    variables: string[];
    helpers: string[];
  };
  searched: Record<string, boolean>;
}

export const emptyRecording = (): Recording => ({
  failures: [],
  unseen: [],
  problems: [],
  announced: [],
  looks: {},
  unsteady: {},
  pictures: {},
  loads: {},
  reactions: {},
  around: {},
  available: {
    elements: [],
    commands: [],
    services: [],
    members: [],
    variables: [],
    helpers: [],
  },
  searched: {},
});
