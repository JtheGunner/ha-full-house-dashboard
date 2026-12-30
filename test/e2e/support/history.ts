import type { Page } from "@playwright/test";

const QUESTION = "history/history_during_period";

interface Message {
  id?: number;
  type?: string;
}

/** Home Assistant puts several messages into one where it can. */
const messagesIn = (text: string): Message[] => {
  const content = JSON.parse(text) as Message | Message[];
  return Array.isArray(content) ? content : [content];
};

/** Holds back what Home Assistant knows about the past until `release` is called. */
export async function holdHistory(page: Page): Promise<{ release: () => void }> {
  let isHeld = true;
  const questions = new Set<number>();
  const waiting: (() => void)[] = [];
  await page.routeWebSocket(/\/api\/websocket/, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      for (const { id, type } of messagesIn(String(message)))
        if (type === QUESTION && id !== undefined) questions.add(id);
      server.send(message);
    });
    server.onMessage((message) => {
      if (!isHeld) return socket.send(message);
      for (const answer of messagesIn(String(message))) {
        const send = (): void => socket.send(JSON.stringify(answer));
        if (answer.id !== undefined && questions.has(answer.id)) waiting.push(send);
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
