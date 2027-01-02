import type { Page } from "@playwright/test";

const QUESTION = "history/history_during_period";
/** What the page of energy waits for. */
export const ENERGY_PREFS = "energy/get_prefs";
export const DAY_SUMS = "recorder/statistics_during_period";

interface Message {
  id?: number;
  type?: string;
}

/** Home Assistant puts several messages into one where it can. */
const messagesIn = (text: string): Message[] => {
  const content = JSON.parse(text) as Message | Message[];
  return Array.isArray(content) ? content : [content];
};

/** Holds back what Home Assistant answers to a question, each until `release` is called for it. */
export async function holdAnswers(
  page: Page,
  ...held: string[]
): Promise<{ release: (question: string) => void }> {
  const released = new Set<string>();
  const questions = new Map<number, string>();
  const waiting: { question: string; send: () => void }[] = [];
  await page.routeWebSocket(/\/api\/websocket/, (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      for (const { id, type } of messagesIn(String(message)))
        if (type && held.includes(type) && id !== undefined) questions.set(id, type);
      server.send(message);
    });
    server.onMessage((message) => {
      for (const answer of messagesIn(String(message))) {
        const send = (): void => socket.send(JSON.stringify(answer));
        const question = questions.get(answer.id ?? -1);
        if (question && !released.has(question)) waiting.push({ question, send });
        else send();
      }
    });
  });
  return {
    release: (question) => {
      released.add(question);
      for (const item of waiting) if (item.question === question) item.send();
    },
  };
}

/** Holds back what Home Assistant knows about the past until `release` is called. */
export async function holdHistory(page: Page): Promise<{ release: () => void }> {
  const { release } = await holdAnswers(page, QUESTION);
  return { release: () => release(QUESTION) };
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
