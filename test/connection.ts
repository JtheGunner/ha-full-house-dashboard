import { vi } from "vitest";

type Message = { type: string; [key: string]: unknown };

export interface Subscription {
  message: Message;
  options?: { resubscribe?: boolean };
  /** Answers with the events of a calendar. */
  push: (events: unknown) => void;
  /** Answers with the items of a list. */
  pushItems: (items: unknown) => void;
  confirm: () => void;
  refuse: () => void;
  end: ReturnType<typeof vi.fn<() => Promise<void>>>;
}

/** A connection whose answers the test gives. */
export class FakeConnection {
  readonly subscriptions: Subscription[] = [];
  readonly listeners = new Set<() => void>();
  connected = true;

  /** Cards also ask it to tell when the dashboard changes. */
  subscribeEvents = async (): Promise<unknown> => undefined;

  addEventListener = (type: string, listener: () => void): void => {
    if (type === "ready") this.listeners.add(listener);
  };
  removeEventListener = (type: string, listener: () => void): void => {
    if (type === "ready") this.listeners.delete(listener);
  };

  /** As Home Assistant's own one: what is not confirmed yet is refused. */
  close(): void {
    this.connected = false;
    for (const { refuse } of this.subscriptions) refuse();
  }

  reopen(): void {
    this.connected = true;
    for (const listener of [...this.listeners]) listener();
  }

  subscribeMessage<T>(
    callback: (message: T) => void,
    message: Message,
    options?: { resubscribe?: boolean },
  ): Promise<() => Promise<void>> {
    const end = vi.fn(async () => undefined);
    return new Promise((resolve, reject) => {
      this.subscriptions.push({
        message,
        options,
        push: (events) => callback({ events } as T),
        pushItems: (items) => callback({ items } as T),
        confirm: () => resolve(end),
        refuse: () => reject({ code: "not_found", message: "Entity not found" }),
        end,
      });
    });
  }

  of(entity: string): Subscription[] {
    return this.subscriptions.filter(({ message }) => message.entity_id === entity);
  }

  last(entity: string): Subscription {
    return this.of(entity).at(-1)!;
  }
}
