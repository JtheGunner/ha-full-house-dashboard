import { t } from "../i18n";
import { formatTime, reportedNumber } from "../state";
import type { HomeAssistant } from "../types";
import { compare, dayOf, dayWords, homeTime, isDay, isTime } from "./events";
import { Feeds, type FeedState } from "./feed";

export interface Task {
  list: string;
  uid: string;
  title: string;
  /** A day such as "2026-12-29", or a point in time in ISO format, at home if it has no offset. */
  due?: string;
  isDone: boolean;
}

/** What is known of the items of one list. */
export interface ListTasks {
  list: string;
  state: FeedState;
  tasks: Task[];
}

const STATUS = { open: "needs_action", done: "completed" };

/** What Home Assistant sent of a list, without what cannot be read. */
export function toTasks(list: string, items: unknown): Task[] | undefined {
  if (!Array.isArray(items)) return undefined;
  const tasks = new Map<string, Task>();
  for (const raw of items) {
    const task = toTask(list, raw);
    if (task && !tasks.has(task.uid)) tasks.set(task.uid, task);
  }
  return [...tasks.values()];
}

function toTask(list: string, raw: unknown): Task | undefined {
  const { uid, summary, status, due } = Object(raw) as Record<string, unknown>;
  const title = typeof summary === "string" ? summary.trim() : "";
  // Without a status, it does not count as open in the state of the list either.
  if (title === "" || (status !== STATUS.open && status !== STATUS.done)) return undefined;
  return {
    list,
    // Home Assistant also finds an item by its title, exactly as it is written.
    uid: typeof uid === "string" && uid !== "" ? uid : (summary as string),
    title,
    ...(typeof due === "string" && isDue(due) && { due }),
    isDone: status === STATUS.done,
  };
}

const hasOffset = (due: string): boolean => /(Z|[+-]\d{2}:\d{2})$/.test(due);

const isDue = (due: string): boolean => isDay(due) || isTime(hasOffset(due) ? due : `${due}Z`);

const listFeeds = new Feeds<Task>({
  message: (_hass, list) => ({ type: "todo/item/subscribe", entity_id: list }),
  read: (list, answer) => toTasks(list, (Object(answer) as { items?: unknown }).items),
});

/**
 * One subscription per list for all cards; the returned function ends it when nobody listens. The
 * listener is told at once what is known. Without a connection the items cannot be read.
 */
export function watchTasks(
  hass: HomeAssistant,
  lists: string[],
  listener: (known: ListTasks[]) => void,
): () => void {
  const ids = [...new Set(lists)];
  if (hass.connection)
    return listFeeds.watch(hass, hass.connection, ids, (known) =>
      listener(
        known.map(({ state, entries }, index) => ({ list: ids[index]!, state, tasks: entries })),
      ),
    );
  listener(ids.map((list) => ({ list, state: "failed", tasks: [] })));
  return () => undefined;
}

export async function setDone(hass: HomeAssistant, task: Task, isDone: boolean): Promise<void> {
  await hass.callService("todo", "update_item", {
    entity_id: task.list,
    item: task.uid,
    status: isDone ? STATUS.done : STATUS.open,
  });
}

/** How many tasks are open, by the states of the lists; one that cannot be read says nothing. */
export const openCount = (hass: HomeAssistant, lists: string[]): number =>
  lists.reduce((sum, list) => sum + (reportedNumber(hass, list) ?? 0), 0);

/** A list that is not available answers without items, which does not mean that none is open. */
export const readableOnly = (hass: HomeAssistant, known: ListTasks[]): ListTasks[] =>
  known.map((entry) =>
    reportedNumber(hass, entry.list) === undefined
      ? { ...entry, state: "failed", tasks: [] }
      : entry,
  );

interface Due {
  day: string;
  /** Missing when the whole day is meant. */
  time?: Date;
}

function dueOf(hass: HomeAssistant, { due }: Task): Due | undefined {
  if (due === undefined) return undefined;
  const [day = "", clock] = due.split("T");
  if (clock === undefined) return { day };
  const time = hasOffset(due) ? new Date(due) : homeTime(hass, day, clock);
  return { day: dayOf(hass, time), time };
}

/** The open ones, first those that are due by their date, then the others as they are in the list. */
export function openTasks(hass: HomeAssistant, tasks: Task[]): Task[] {
  const open = tasks.filter(({ isDone }) => !isDone);
  const dated = open.flatMap((task) => {
    const due = dueOf(hass, task);
    return due ? [{ task, day: due.day, time: due.time?.getTime() ?? -Infinity }] : [];
  });
  return [
    ...dated
      .sort((a, b) => compare(a.day, b.day) || compare(a.time, b.time))
      .map(({ task }) => task),
    ...open.filter(({ due }) => due === undefined),
  ];
}

export interface DueWords {
  day: string;
  time?: string;
  isOverdue: boolean;
}

/** When a task is due, in words. */
export function dueWords(hass: HomeAssistant, task: Task, now: Date): DueWords | undefined {
  const due = dueOf(hass, task);
  if (!due) return undefined;
  return {
    day: dayWords(hass, due.day, now),
    ...(due.time && { time: formatTime(hass, due.time) }),
    isOverdue: !task.isDone && (due.time ? due.time <= now : due.day < dayOf(hass, now)),
  };
}

/** The same on one line, or nothing without a date. */
export function dueText(hass: HomeAssistant, task: Task, now: Date): string {
  const due = dueWords(hass, task, now);
  if (!due) return "";
  return [due.isOverdue && t(hass, "overdue"), due.day, due.time].filter(Boolean).join(" · ");
}
