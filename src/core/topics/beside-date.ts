import type { Layout } from "../discovery/layout";
import { t } from "../i18n";
import type { HomeAssistant } from "../types";
import type { Events } from "./event-store";
import { dueCollections } from "./dates";
import { nextOne, shortWhen } from "./events";
import { openCount } from "./tasks";

/** What stands beside the date in the header. */
export interface BesideDate {
  text: string;
  /** Says only that something is not known, which must not stand out. */
  isQuiet?: boolean;
}

/** The next event or collection of waste, else how many tasks are open; nothing while a calendar has not answered. */
export function besideDate(
  hass: HomeAssistant,
  { calendars, lists, collections }: NonNullable<Layout["today"]>,
  { state, events }: Events,
  now: Date,
  chosen: ReadonlySet<string>,
): BesideDate | undefined {
  const due = dueCollections(hass, collections, now);
  if (calendars.length > 0 || due.length > 0) {
    const isAsked = calendars.length > 0;
    // One that answers later could have an earlier event.
    if (isAsked && state === "loading") return undefined;
    const next = nextOne(hass, isAsked ? [...events, ...due] : due, now, chosen);
    if (next) return { text: `${shortWhen(hass, next, now)} ${next.title}` };
    // Nobody knows then whether something is planned.
    if (state === "failed") return { text: t(hass, "calendar_unreadable_short"), isQuiet: true };
  }
  const count = openCount(hass, lists);
  return count > 0 ? { text: t(hass, "open_tasks", { count }) } : undefined;
}
