import { openTasks, type Task } from "../core/topics/tasks";
import type { HomeAssistant } from "../core/types";

const MAX_LINES = 5;
/** After so long, a list that agrees with the user has nothing more to report. */
const REPORT_MS = 60_000;

export interface TaskLine extends Task {
  /** Whether the last press could not be saved. */
  hasFailed: boolean;
}

/** What the user did with an item and the list has not reported yet. */
interface Choice {
  wanted?: boolean;
  isRunning: boolean;
  /** What the list had reported when the last call that was saved began, and when to stop waiting. */
  before?: Task[];
  until: number;
  /** What could not be saved. */
  failed?: boolean;
}

/**
 * The lines of one list. They keep their place while the page is open, also when the list removes or
 * reorders its items; new ones come last while there is space.
 */
export class SteadyTasks {
  private shown: Task[] = [];
  /** The latest report of the list, a new object each time. */
  private reported: Task[] = [];
  private readonly choices = new Map<string, Choice>();

  constructor(
    private readonly save: (task: Task, isDone: boolean) => Promise<void>,
    private readonly changed: () => void,
  ) {}

  /** The lines for what the list says now, and how many open tasks have none. */
  update(hass: HomeAssistant, tasks: Task[]): { lines: TaskLine[]; more: number } {
    this.reported = tasks;
    const current = new Map(tasks.map((task) => [task.uid, task]));
    // Many lists remove what is done.
    const kept = this.shown.map((task) => current.get(task.uid) ?? { ...task, isDone: true });
    const known = new Set(kept.map(({ uid }) => uid));
    const waiting = openTasks(hass, tasks).filter(({ uid }) => !known.has(uid));
    const added = waiting.slice(0, Math.max(0, MAX_LINES - kept.length));
    this.shown = [...kept, ...added];
    return {
      lines: this.shown.map((task) => this.withChoice(task)),
      more: waiting.length - added.length,
    };
  }

  private withChoice(task: Task): TaskLine {
    const choice = this.choices.get(task.uid);
    if (choice && !choice.isRunning) this.settle(task, choice);
    return {
      ...task,
      isDone: choice?.wanted ?? task.isDone,
      hasFailed: choice?.failed !== undefined,
    };
  }

  /** Forgets what the list knows by now, so that what happens elsewhere counts again. */
  private settle(task: Task, choice: Choice): void {
    if (choice.wanted !== undefined) {
      const agrees = task.isDone === choice.wanted;
      const hasReported = this.reported !== choice.before;
      const isLate = Date.now() >= choice.until;
      // One alone proves nothing: an old report can agree by chance, a new one can be about an
      // earlier call, and a slow list takes its time.
      if (Number(agrees) + Number(hasReported) + Number(isLate) < 2) return;
      choice.wanted = undefined;
    }
    if (choice.failed === task.isDone) choice.failed = undefined;
    if (choice.failed === undefined) this.choices.delete(task.uid);
  }

  /**
   * Ticks an item off or brings it back. It is shown at once, and returns if it cannot be saved. One
   * call follows the other, so that the last press counts and not the slowest call.
   */
  async toggle(line: TaskLine): Promise<void> {
    const choice = this.choices.get(line.uid) ?? { isRunning: false, until: 0 };
    this.choices.set(line.uid, choice);
    // Saved by an earlier press, although the list may not have reported it yet.
    let saved = choice.wanted;
    choice.wanted = !(choice.wanted ?? line.isDone);
    choice.failed = undefined;
    this.changed();
    if (choice.isRunning) return;
    choice.isRunning = true;
    while (choice.wanted !== saved) {
      const next: boolean = choice.wanted;
      const before = this.reported;
      try {
        await this.save(line, next);
        saved = next;
        choice.before = before;
      } catch {
        // Whoever has brought it back meanwhile has what they want.
        if (choice.wanted === next) choice.failed = next;
        choice.wanted = saved;
        break;
      }
    }
    choice.isRunning = false;
    choice.until = Date.now() + REPORT_MS;
    this.changed();
  }
}
