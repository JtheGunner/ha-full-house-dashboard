import { AsyncLocalStorage } from "node:async_hooks";

const deadline = new AsyncLocalStorage<number>();

/**
 * Everything that asks `timeLeft` within this work ends at the same time, however many steps it takes.
 * Within work that has such a limit already, the earlier one holds.
 */
export const endsWithin = <T>(milliseconds: number, work: () => Promise<T>): Promise<T> =>
  deadline.run(Math.min(deadline.getStore() ?? Infinity, Date.now() + milliseconds), work);

export const isTimeUp = (): boolean => Date.now() >= (deadline.getStore() ?? Infinity);

/** How long a step may take: its own limit, or what is left of the whole. Never 0, which means no limit. */
export const timeLeft = (limit: number): number =>
  Math.max(1, Math.min(limit, (deadline.getStore() ?? Infinity) - Date.now()));
