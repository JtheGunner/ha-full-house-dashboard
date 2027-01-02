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

export interface Row {
  s: string;
  lu: number;
}

interface Question extends Message {
  start_time?: string;
  end_time?: string;
  entity_ids?: string[];
}

/** As Home Assistant answers: the value at the beginning, then every change until the end. */
function rowsBetween(rows: Row[], from: number, to: number): Row[] {
  const before = rows.filter(({ lu }) => lu < from).at(-1);
  return [
    ...(before ? [{ ...before, lu: from }] : []),
    ...rows.filter(({ lu }) => lu >= from && lu < to),
  ];
}

const secondsOf = (time = ""): number => Date.parse(time) / 1000;

/** Answers every question about the past with an invented one, which Home Assistant does not have. */
export async function inventHistory(page: Page, past: Record<string, Row[]>): Promise<void> {
  const questions = new Map<number, Question>();
  await page.routeWebSocket(/\/api\/websocket/, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      for (const question of messagesIn(String(message)) as Question[])
        if (question.type === QUESTION && question.id !== undefined)
          questions.set(question.id, question);
      server.send(message);
    });
    server.onMessage((message) => {
      for (const answer of messagesIn(String(message))) {
        const question = questions.get(answer.id ?? -1);
        const { start_time, end_time, entity_ids = [] } = question ?? {};
        const result = Object.fromEntries(
          entity_ids.map((id) => [
            id,
            rowsBetween(past[id] ?? [], secondsOf(start_time), secondsOf(end_time)),
          ]),
        );
        socket.send(JSON.stringify(question ? { ...answer, success: true, result } : answer));
      }
    });
  });
}
