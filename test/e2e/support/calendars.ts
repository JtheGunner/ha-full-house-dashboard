import type { Page } from "@playwright/test";

interface CalendarAnswers {
  /** Lets everything through that was held back, and all that follows. */
  release: () => void;
}

interface Options {
  /** Changes what Home Assistant says, such as the title of an event. */
  change?: (message: string) => string;
  /** Holds back the events until `release` is called. */
  hold?: boolean;
}

/** Stands between the page and Home Assistant, for what the invented calendars never do. */
export async function interceptCalendars(
  page: Page,
  { change = (message) => message, hold = false }: Options,
): Promise<CalendarAnswers> {
  let isHeld = hold;
  const waiting: (() => void)[] = [];
  await page.routeWebSocket(/\/api\/websocket/, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => server.send(message));
    server.onMessage((message) => {
      const text = String(message);
      const send = (): void => socket.send(change(text));
      // Not the questions, because Home Assistant wants their numbers in order.
      if (isHeld && text.includes('"events":')) waiting.push(send);
      else send();
    });
  });
  return {
    release: () => {
      isHeld = false;
      for (const send of waiting.splice(0)) send();
    },
  };
}
