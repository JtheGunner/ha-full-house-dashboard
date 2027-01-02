import { constants } from "node:os";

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
