/** What the list of what is good to know says of prices, meters, the air outside and wishes. */
import type { Note } from "../discovery/notes";
import { nameOfDevice, nameOnDevice } from "../names";
import { domainOf, reportedNumber, stateText } from "../state";
import type { HomeAssistant } from "../types";
import { FIELDS } from "../found/words";
import { valuesText, type FieldLine } from "./field-pages";

/** A warning is on, or says by a level above zero or a number how many there are. */
const warns = (hass: HomeAssistant, id: string): boolean =>
  domainOf(id) === "binary_sensor"
    ? hass.states[id]?.state === "on"
    : (reportedNumber(hass, id) ?? 0) > 0;

/** One line for each device or service that warns of something now. */
export const noteNeeds = (hass: HomeAssistant, notes: Note[]): FieldLine[] =>
  notes.flatMap(({ warnings, entities }) => {
    const active = warnings.filter((id) => warns(hass, id));
    const [first] = active;
    if (first === undefined) return [];
    const text = active.length > 1 ? valuesText(hass, active) : stateText(hass, hass.states[first]);
    const isOneOfMany = warnings.length > 1 && active.length === 1;
    return [
      {
        entity: first,
        key: `warning ${warnings[0]!}`,
        name: isOneOfMany ? nameOnDevice(hass, first) : nameOfDevice(hass, first),
        text,
        need: text,
        icon: "mdi:alert-outline",
        opens: [...new Set([...active, ...entities])],
        isWarning: true,
      },
    ];
  });

/** What a line says; what warns now is above, among what needs the user. */
export const noteLines = (hass: HomeAssistant, notes: Note[]): FieldLine[] =>
  notes.flatMap(({ field, headline, entities, warnings }) => {
    const told = headline.filter((id) => !warnings.includes(id) || !warns(hass, id));
    const [entity] = told;
    if (entity === undefined) return [];
    return [
      {
        entity,
        name: nameOfDevice(hass, entity),
        text: valuesText(hass, told),
        icon: FIELDS[field].icon,
        opens: entities.length > 1 ? entities : entity,
      },
    ];
  });
