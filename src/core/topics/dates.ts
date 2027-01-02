import type { DatedSource } from "../discovery/layout";
import { DESTINATION, LINE, wordsOf } from "../discovery/dates";
import { nameOfDevice, nameOnDevice } from "../names";
import { reportedState, stateText } from "../state";
import type { HomeAssistant } from "../types";
import { compare, dayOf, daysAfter, isDay, isTime, shortWhen, type CalendarEvent } from "./events";

/** The attribute of a date that says what is fetched then. */
const TYPES = /(^|_)types?$/;
const NO_TIME = "–";

/** The next departure of a stop or a connection. */
export interface Departure {
  /** What a tap opens. */
  entity: string;
  name: string;
  /** A time, with the day where it is not today; a dash where none is known. */
  when: string;
  /** Line and destination, as far as they are known. */
  detail: string;
}

/** The entities whose states decide what is said. */
export const watchedDates = (sources: DatedSource[] = []): string[] =>
  sources.flatMap(({ entities, about = [] }) => [...entities, ...about]);

const textOf = (value: unknown): string =>
  typeof value === "string" || typeof value === "number" ? String(value).trim() : "";

/** The day at home that a sensor names, wherever the browser is. */
function dayIn(hass: HomeAssistant, id: string, now: Date): string | undefined {
  const text = reportedState(hass, id);
  if (text === undefined) return undefined;
  const today = dayOf(hass, now);
  if (text === "today") return today;
  if (text === "tomorrow") return daysAfter(today, 1);
  if (isDay(text)) return text;
  return isTime(text) ? dayOf(hass, new Date(text)) : undefined;
}

/** What is fetched: as another sensor or an attribute says it, else the name of the sensor. */
function wasteIn(hass: HomeAssistant, id: string, about: string[]): string {
  const kind = about.find((other) => reportedState(hass, other));
  if (kind) return stateText(hass, hass.states[kind]);
  const types = Object.entries(hass.states[id]?.attributes ?? {})
    .filter(([key]) => TYPES.test(key))
    .flatMap(([, value]) => (Array.isArray(value) ? value : [value]).map(textOf))
    .filter(Boolean);
  return types.join(", ") || nameOnDevice(hass, id);
}

/** The next collections as events of a whole day, the first ones first; none that is over. */
export function collectionsOf(
  hass: HomeAssistant,
  sources: DatedSource[] = [],
  now: Date,
): CalendarEvent[] {
  const today = dayOf(hass, now);
  return sources
    .flatMap(({ entities, about = [] }) =>
      entities.flatMap((id): CalendarEvent[] => {
        const start = dayIn(hass, id, now);
        if (start === undefined || start < today) return [];
        const title = wasteIn(hass, id, about);
        return [{ calendar: id, title, start, end: daysAfter(start, 1), isAllDay: true }];
      }),
    )
    .sort((a, b) => compare(a.start, b.start) || compare(a.title, b.title));
}

/** Those of today and tomorrow, which stand among the events; until then there is time. */
export const dueCollections = (
  hass: HomeAssistant,
  sources: DatedSource[] | undefined,
  now: Date,
): CalendarEvent[] =>
  collectionsOf(hass, sources, now).filter(({ start }) => start <= daysAfter(dayOf(hass, now), 1));

/** One for each source, also without a time, so that no line comes or goes. */
export const departuresOf = (
  hass: HomeAssistant,
  sources: DatedSource[] = [],
  now: Date,
): Departure[] =>
  sources.map(({ entities, about = [] }) => {
    const [next] = entities
      .flatMap((id) => {
        const text = reportedState(hass, id);
        return text !== undefined && isTime(text) ? [{ id, text, time: Date.parse(text) }] : [];
      })
      .filter(({ time }) => time > now.getTime())
      .sort((a, b) => a.time - b.time);
    const entity = next?.id ?? entities[0]!;
    const name = nameOfDevice(hass, entity);
    if (!next) return { entity, name, when: NO_TIME, detail: "" };
    const event = { calendar: entity, title: name, start: next.text, end: next.text };
    return {
      entity,
      name,
      when: shortWhen(hass, { ...event, isAllDay: false }, now),
      detail: [LINE, DESTINATION]
        .map((part) => partOf(hass, entity, entity === entities[0], about, part))
        .filter(Boolean)
        .join(" · "),
    };
  });

/** Line or destination of one departure; what names no departure is that of the first one. */
function partOf(
  hass: HomeAssistant,
  id: string,
  isFirst: boolean,
  about: string[],
  part: RegExp,
): string {
  const attribute = Object.entries(hass.states[id]?.attributes ?? {}).find(([key]) =>
    part.test(key),
  );
  if (attribute) return textOf(attribute[1]);
  const words = wordsOf(hass, id);
  const fitting = about.filter((other) => part.test(wordsOf(hass, other)));
  const sensor =
    fitting.find((other) => wordsOf(hass, other).startsWith(`${words}_`)) ??
    (isFirst ? fitting.find((other) => /^[a-z]+$/.test(wordsOf(hass, other))) : undefined);
  return sensor && reportedState(hass, sensor) ? stateText(hass, hass.states[sensor]) : "";
}
