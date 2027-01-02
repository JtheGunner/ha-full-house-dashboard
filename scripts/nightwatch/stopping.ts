import { constants } from "node:os";

const open = new Set<() => void>();
const stopAll = (): void => {
  const errors: unknown[] = [];
  for (const stop of open)
    try {
      stop();
    } catch (error) {
      // The others are still to be ended.
      errors.push(error);
    }
  if (errors.length) throw new AggregateError(errors, "Not everything could be ended");
};

/**
 * Stops something at the latest when this process ends. Returns how to take that back. One listener does
 * it for all: Node warns of a leak from the eleventh on, and that many programs do run at once.
 */
export function stopWithUs(stop: () => void): () => void {
  if (!open.size) process.on("exit", stopAll);
  open.add(stop);
  return () => {
    open.delete(stop);
    if (!open.size) process.off("exit", stopAll);
  };
}

const SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

/**
 * Ends this process properly when it is stopped from outside, so that whatever is to be ended with it
 * hears of it. Without this, a signal ends Node at once and leaves the rest running. Returns how to take
 * it back.
 */
export function exitOnSignals(): () => void {
  const listeners = SIGNALS.map((signal) => {
    const exit = (): void => process.exit(128 + constants.signals[signal]);
    process.once(signal, exit);
    return { signal, exit };
  });
  return () => listeners.forEach(({ signal, exit }) => process.off(signal, exit));
}
