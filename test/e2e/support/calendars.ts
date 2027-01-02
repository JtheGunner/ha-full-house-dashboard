import type { Page } from "@playwright/test";

interface CalendarAnswers {
  /** Lets everything through that was held back, and all that follows. */
  release: () => void;
}

interface Options {
  /** Changes what Home Assistant says, such as the title of an event. */
  change?: (message: string) => string;
  /** Holds back the events until `release` is called, of all calendars or of those with this text. */
  hold?: boolean | string;
}

/** Stands between the page and Home Assistant, for what the invented calendars never do. */
export async function interceptCalendars(
  page: Page,
  { change = (message) => message, hold = false }: Options,
): Promise<CalendarAnswers> {
  let isHeld = hold !== false;
  const held = typeof hold === "string" ? hold : "";
  const waiting: (() => void)[] = [];
  await page.routeWebSocket(/\/api\/websocket/, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => server.send(message));
    server.onMessage((message) => {
      // Home Assistant puts answers that are ready together into one message.
      const all: unknown = JSON.parse(String(message));
      for (const answer of Array.isArray(all) ? (all as unknown[]) : [all]) {
        const text = JSON.stringify(answer);
        const send = (): void => socket.send(change(text));
        // Not the questions, because Home Assistant wants their numbers in order.
        if (isHeld && text.includes('"events":') && text.includes(held)) waiting.push(send);
        else send();
      }
    });
  });
  return {
    release: () => {
      isHeld = false;
      for (const send of waiting.splice(0)) send();
    },
  };
}
