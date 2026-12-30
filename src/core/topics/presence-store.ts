import { answerOf } from "../answer";
import { isRecord } from "../config";
import type { HomeAssistant } from "../types";
import { DAY, HISTORY_DAYS, meansHome, type SourceCheck } from "./presence";

/** The history of a week changes slowly, and reading it costs Home Assistant something. */
const KEEP_MS = 60 * 60_000;
const RETRY_MS = 5 * 60_000;

interface Entry {
  /** Missing until the first answer or its failure. It stays while it is asked for anew. */
  check?: SourceCheck;
  isAsking: boolean;
  askAt: number;
}

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();

export function onPresenceCheck(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function forgetPresenceChecks(): void {
  entries.clear();
}

/** What is known of the past of a source; nothing while it is asked for. */
export const checkOf = (hass: HomeAssistant, id: string): SourceCheck | undefined =>
  hass.callWS ? entries.get(id)?.check : {};

/** Asks for the past of these sources, all in one question and once for all cards. */
export function checkSources(hass: HomeAssistant, ids: string[]): void {
  if (!hass.callWS) return;
  const now = Date.now();
  const wanted = ids.filter((id) => {
    const entry = entries.get(id);
    return !entry || (!entry.isAsking && now >= entry.askAt);
  });
  if (wanted.length > 0) void ask(hass, wanted);
}

async function ask(hass: HomeAssistant, ids: string[]): Promise<void> {
  const asked = ids.map((id) => {
    const entry: Entry = { check: entries.get(id)?.check, isAsking: true, askAt: 0 };
    entries.set(id, entry);
    return { id, entry };
  });
  const [history, ...automations] = await Promise.all([
    historyOf(hass, ids),
    // Once for each source: this hardly ever changes.
    ...asked.map(({ id, entry }) => entry.check?.automations ?? automationsWith(hass, id, entry)),
  ]);
  asked.forEach(({ id, entry }, index) => {
    entry.check = { ...(history ? history(id) : entry.check), automations: automations[index] };
    entry.isAsking = false;
    entry.askAt = Date.now() + (history ? KEEP_MS : RETRY_MS);
  });
  for (const listener of [...listeners]) listener();
}

const noAnswer = (): Error => new Error("no answer");

async function historyOf(
  hass: HomeAssistant,
  entity_ids: string[],
): Promise<((id: string) => SourceCheck) | undefined> {
  const now = Date.now();
  const question = {
    type: "history/history_during_period",
    start_time: new Date(now - HISTORY_DAYS * DAY).toISOString(),
    entity_ids,
    minimal_response: true,
    no_attributes: true,
  };
  try {
    const answer = await answerOf(hass.callWS!<unknown>(question), noAnswer);
    return (id) => readHistory(id, isRecord(answer) ? answer[id] : undefined, now);
  } catch (error) {
    console.warn("Full House: the history of the people could not be read", error);
    return undefined;
  }
}

/** Counts the changes between home and not home; from one zone to another there is none. */
export function readHistory(id: string, rows: unknown, now: number): SourceCheck {
  const said = (Array.isArray(rows) ? rows : [])
    .filter(isRecord)
    .map(({ s, lu }) => ({ isHome: meansHome(id, String(s)), at: Number(lu) * 1000 }))
    .filter(({ isHome, at }) => isHome !== undefined && Number.isFinite(at));
  if (said.length === 0) return {};
  return {
    changes: said.filter(({ isHome }, index) => index > 0 && isHome !== said[index - 1]!.isHome)
      .length,
    days: (now - said[0]!.at) / DAY,
  };
}

/** How many automations use an entity; nothing where Home Assistant does not say. */
async function automationsWith(
  hass: HomeAssistant,
  item_id: string,
  { check }: Entry,
): Promise<number | undefined> {
  // It was refused before.
  if (check) return undefined;
  const question = { type: "search/related", item_type: "entity", item_id };
  try {
    const answer = await answerOf(hass.callWS!<unknown>(question), noAnswer);
    const automations = isRecord(answer) ? answer.automation : undefined;
    return Array.isArray(automations) ? automations.length : 0;
  } catch {
    // It is only a hint; everything else is decided without it.
    return undefined;
  }
}
