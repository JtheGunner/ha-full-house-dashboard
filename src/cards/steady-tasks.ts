import { openTasks, type Task } from "../core/topics/tasks";
import type { HomeAssistant } from "../core/types";

const MAX_LINES = 5;

export interface TaskLine extends Task {
  /** Whether the last press could not be saved. */
  hasFailed: boolean;
}

/** What the user did with an item and the list has not reported yet. */
interface Choice {
  wanted?: boolean;
  isRunning: boolean;
  /** What could not be saved. */
  failed?: boolean;
}

/**
 * The lines of one list. They keep their place while the page is open, also when the list removes or
 * reorders its items; new ones come last while there is space.
 */
export class SteadyTasks {
  private shown: Task[] = [];
  private readonly choices = new Map<string, Choice>();

  constructor(
    private readonly save: (task: Task, isDone: boolean) => Promise<void>,
    private readonly changed: () => void,
  ) {}

  /** The lines for what the list says now, and how many open tasks have none. */
  update(hass: HomeAssistant, tasks: Task[]): { lines: TaskLine[]; more: number } {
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
    if (!choice) return { ...task, hasFailed: false };
    const { wanted, isRunning, failed } = choice;
    // From here on the list knows, and what happens elsewhere counts again.
    if (!isRunning && failed === undefined && wanted === task.isDone) this.choices.delete(task.uid);
    const isDone = wanted ?? task.isDone;
    return { ...task, isDone, hasFailed: failed !== undefined && failed !== isDone };
  }

  /**
   * Ticks an item off or brings it back. It is shown at once, and returns if it cannot be saved. One
   * call follows the other, so that the last press counts and not the slowest call.
   */
  async toggle(line: TaskLine): Promise<void> {
    const choice = this.choices.get(line.uid) ?? { isRunning: false };
    this.choices.set(line.uid, choice);
    choice.wanted = !(choice.wanted ?? line.isDone);
    choice.failed = undefined;
    this.changed();
    if (choice.isRunning) return;
    choice.isRunning = true;
    let saved: boolean | undefined;
    while (choice.wanted !== saved) {
      const next: boolean = choice.wanted;
      try {
        await this.save(line, next);
        saved = next;
      } catch {
        // Whoever has brought it back meanwhile has what they want.
        if (choice.wanted === next) choice.failed = next;
        choice.wanted = saved;
        break;
      }
    }
    choice.isRunning = false;
    this.changed();
  }
}
