import type { FullHouseConfig } from "../config";
import type { Discovery } from "../discovery/discovery";
import { isClear } from "../discovery/fields";
import type { FieldName } from "../discovery/meanings";
import { t } from "../i18n";
import { chooseField, chooseSource } from "../topics-edit";
import type { HomeAssistant } from "../types";
import type { Choice, LineState, Subject } from "./choices";
import { FIELDS } from "./words";

/** No entity stands for a field or a source. */
const NO_ENTITIES = { ids: [], leads: [], leave: [] };
export const fieldSubject = (field: FieldName): Subject => ({
  type: "field",
  field,
  ...NO_ENTITIES,
});
/** `field`: the one in which the source is listed. */
export const sourceSubject = (source: string, field?: FieldName): Subject => ({
  type: "source",
  source,
  field,
  ...NO_ENTITIES,
});

/** Where something that fits no field can belong. The others need values that it does not have. */
const OPEN_TO_ALL: FieldName[] = ["technology", "environment", "energy"];

const STATES = {
  clear: "recognised",
  accepted: "accepted",
  open: "suggested",
  left_out: "left_out",
} as const;

/** What applies to a field or a source. */
export function fieldStateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { fields: { fields, candidates, leftOut } }: Discovery,
  { source: id, field: name }: Subject,
): LineState {
  if (id === undefined) {
    const field = fields.find((item) => item.name === name);
    if (!field) return { is: "settled" };
    // With a source by hand it counts as accepted, but everything else of it is still left out.
    const isLeftOut = config.topics?.fields?.[field.name] === "leave_out";
    return { is: isLeftOut ? "left_out" : STATES[field.status] };
  }
  if (leftOut.some((source) => source.id === id)) return { is: "left_out" };
  const having = fields.filter(({ sources }) => sources.some((source) => source.id === id));
  // A watch can be in two fields, and each has a line of its own.
  const field = having.find((item) => item.name === name) ?? having[0];
  if (field) return { is: STATES[field.status], option: field.name };
  // A device can also be one of several that are asked about together by now.
  const isUndecided =
    candidates.some((source) => source.id === id || source.things.some((it) => it.id === id)) ||
    (name !== undefined && exists(hass, id));
  return { is: isUndecided ? "suggested" : "settled" };
}

const exists = (hass: HomeAssistant, id: string): boolean =>
  hass.states[id] !== undefined ||
  Object.values(hass.entities).some(
    ({ entity_id, device_id, platform }) =>
      (device_id === id || platform === id) && hass.states[entity_id] !== undefined,
  );

const isIn = ({ is }: LineState): boolean => is === "recognised" || is === "accepted";

/** One button for each field that a source can be put into. */
export const placesFor = (
  source: string,
  names: readonly FieldName[],
  state: LineState,
): Choice[] =>
  names.map((name) => ({
    label: FIELDS[name].name,
    isPressed: isIn(state) && state.option === name,
    change: (config) => chooseSource(config, source, name),
  }));

export function fieldChoicesOf(subject: Subject, state: LineState): Choice[] {
  const { source, field, isSuggestion } = subject;
  const isDisabled = state.is === "settled";
  const show = source === undefined ? showField(field!) : showSource(source, subject, state);
  const leaveOut = (config: FullHouseConfig): FullHouseConfig =>
    source === undefined
      ? chooseField(config, field!, "leave_out")
      : chooseSource(config, source, "leave_out");
  if (isSuggestion)
    return [
      {
        label: "show",
        isPressed: isIn(state),
        isDisabled,
        ...(source === undefined ? show : askPlace(source, state)),
      },
      {
        label: "leave_out",
        isPressed: state.is === "left_out",
        isDisabled,
        change: leaveOut,
      },
    ];
  return isIn(state)
    ? [{ label: "leave_out", other: "show", change: leaveOut }]
    : [{ label: "show", other: "leave_out", isDisabled, ...show }];
}

type Effect = Pick<Choice, "change" | "asks">;

/** A clear field needs no choice to be shown; without one, any other would be a question again. */
const showField = (name: FieldName): Effect => ({
  change: (config) => chooseField(config, name, isClear(name) ? undefined : "show"),
});

function showSource(id: string, { field }: Subject, state: LineState): Effect {
  // Left out by itself; with its field, it has to be put there.
  if (state.is === "left_out" && !state.option)
    return { change: (config) => chooseSource(config, id) };
  const target = (state.option as FieldName | undefined) ?? field;
  return target ? { change: (config) => chooseSource(config, id, target) } : askPlace(id, state);
}

const askPlace = (source: string, state: LineState): Effect => ({
  change: (config) => config,
  asks: placesFor(source, OPEN_TO_ALL, state),
});

/** Leaves out everything that nobody has decided about yet. */
export const leaveAllOut =
  (subjects: Subject[]) =>
  (config: FullHouseConfig): FullHouseConfig =>
    subjects.reduce((now, { field, source }) => {
      if (source !== undefined)
        return now.topics?.sources?.[source] ? now : chooseSource(now, source, "leave_out");
      return !field || now.topics?.fields?.[field] ? now : chooseField(now, field, "leave_out");
    }, config);

/** What to say of a field or source that is not left out. */
export function fieldText(
  hass: HomeAssistant,
  { source }: Pick<Subject, "source">,
  { is, option }: LineState,
): string {
  // Only said after a choice was taken back, which does not make it a suggestion.
  if (is === "suggested") return t(hass, "found_presence_automatic");
  const text = t(hass, is === "recognised" ? "found_recognised" : "found_accepted");
  // The name of a field says it already.
  return source !== undefined && option
    ? `${t(hass, FIELDS[option as FieldName].name)} · ${text}`
    : text;
}
