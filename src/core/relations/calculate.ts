/** Works out the relations away from the display, or in small pieces where that is impossible. */
import { relationSteps } from "./find";
import { Pace } from "./pace";
import type { Recording, Relation } from "./types";
import RelationsWorker from "./worker?worker&inline";

/** What the worker is told: first the entities, then their past in parts, then that it is all. */
export type ToWorker =
  | { part: "entities"; recording: Recording }
  | { part: "changes"; id: string; changes: Recording["history"][string] }
  | { part: "end" };

/** Copying this many changes for the worker takes the main thread a few milliseconds. */
const CHANGES_AT_ONCE = 5_000;
/** A worker that says nothing for so long never will. */
const SILENCE_MS = 120_000;

/** The worker could not be started, or failed. */
class WorkerFailed extends Error {}

export async function calculate(recording: Recording, signal: AbortSignal): Promise<Relation[]> {
  try {
    return await inWorker(recording, signal);
  } catch (error) {
    if (!(error instanceof WorkerFailed)) throw error;
    return inPieces(recording, signal);
  }
}

function startWorker(): Worker {
  try {
    return new RelationsWorker();
  } catch (error) {
    throw new WorkerFailed("no worker", { cause: error });
  }
}

async function inWorker(recording: Recording, signal: AbortSignal): Promise<Relation[]> {
  const worker = startWorker();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const answer = new Promise<Relation[]>((resolve, reject) => {
      worker.onmessage = ({ data }: MessageEvent<Relation[]>) => resolve(data);
      // A policy of the page that forbids workers shows up here, too, and not when it is started.
      worker.onerror = () => reject(new WorkerFailed("the worker failed"));
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      timer = setTimeout(() => reject(new Error("the worker is silent")), SILENCE_MS);
    });
    const [relations] = await Promise.all([answer, send(worker, recording, signal)]);
    return relations;
  } finally {
    clearTimeout(timer);
    worker.terminate();
  }
}

async function send(worker: Worker, recording: Recording, signal: AbortSignal): Promise<void> {
  const tell = (message: ToWorker): void => worker.postMessage(message);
  const pace = new Pace();
  tell({ part: "entities", recording: { ...recording, history: {} } });
  for (const [id, changes] of Object.entries(recording.history))
    for (let from = 0; from < changes.length; from += CHANGES_AT_ONCE) {
      tell({ part: "changes", id, changes: changes.slice(from, from + CHANGES_AT_ONCE) });
      if (pace.isDue()) await pace.pause();
      signal.throwIfAborted();
    }
  tell({ part: "end" });
}

/** On the main thread, with pauses for the display. */
async function inPieces(recording: Recording, signal: AbortSignal): Promise<Relation[]> {
  const pace = new Pace();
  const steps = relationSteps(recording);
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
    if (pace.isDue()) await pace.pause();
    signal.throwIfAborted();
  }
}
