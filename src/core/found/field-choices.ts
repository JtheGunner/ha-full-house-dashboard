import { PAGE_FIELDS, type FullHouseConfig, type PageField, type TopicName } from "../config";
import type { Discovery } from "../discovery/discovery";
import { statementsIn, thingsOnPage } from "../discovery/energy-items";
import { hasOwnPage } from "../discovery/field-topics";
import { isClear, type Field, type Fields } from "../discovery/fields";
import type { FieldName } from "../discovery/meanings";
import { t, type LocaleKey } from "../i18n";
import { keepLightsApart } from "../light-pairs-edit";
import { nameOfTopic } from "../page-names";
import { chooseField, chooseSources, nameMachine } from "../topics-edit";
import type { HomeAssistant } from "../types";
import type { Choice, LineState, Subject } from "./choices";
import { placeOfField } from "./places";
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

/** For a line about several devices, which get the same answer. */
export const alikeSubject = (sources: string[]): Subject => ({
  ...sourceSubject(sources[0]!),
  ...(sources.length > 1 && { alike: sources }),
});

/** The names in `topics.sources` that a choice sets. */
export const sourcesIn = ({ source, alike }: Subject): string[] =>
  alike ?? (source === undefined ? [] : [source]);

/** Where something that fits no field can belong. The others need values that it does not have. */
const OPEN_TO_ALL: FieldName[] = ["technology", "environment", "energy"];

const STATES = {
  clear: "recognised",
  accepted: "accepted",
  open: "suggested",
  left_out: "left_out",
} as const;

interface SourceIndex {
  leftOut: ReadonlySet<string>;
  /** The fields that a source is in. */
  fields: ReadonlyMap<string, Pick<Field, "name" | "status">[]>;
  candidates: ReadonlySet<string>;
}
const indexes = new WeakMap<Fields, SourceIndex>();

/** Kept, because a home can have thousands of sources and each asks for its state. */
function indexOf(found: Fields): SourceIndex {
  const known = indexes.get(found);
  if (known) return known;
  const fields = new Map<string, Field[]>();
  for (const field of found.fields)
    for (const { id } of field.sources) fields.set(id, [...(fields.get(id) ?? []), field]);
  const index = {
    leftOut: new Set(found.leftOut.map(({ id }) => id)),
    fields,
    // A device can also be one of several that are asked about together by now.
    candidates: new Set(
      found.candidates.flatMap(({ id, things }) => [id, ...things.map((thing) => thing.id)]),
    ),
  };
  indexes.set(found, index);
  return index;
}

/** What applies to a field or a source, or to all of several sources. */
export function fieldStateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  subject: Subject,
): LineState {
  const { alike, ...rest } = subject;
  if (!alike) return stateOfOne(hass, config, discovery, subject);
  const [first, ...others] = alike
    .map((source) => stateOfOne(hass, config, discovery, { ...rest, source }))
    // What is gone has no say.
    .filter(({ is }) => is !== "settled");
  if (!first) return { is: "settled" };
  const states = [first, ...others];
  // What was left out can be taken back as long as something of it still is.
  const left = subject.isSuggestion ? undefined : states.find(({ is }) => is === "left_out");
  if (left) return left;
  if (states.every(({ is, option }) => is === first.is && option === first.option)) return first;
  return { is: states.some(({ is }) => is === "suggested") ? "suggested" : "mixed" };
}

function stateOfOne(
  hass: HomeAssistant,
  config: FullHouseConfig,
  { fields: found }: Discovery,
  { source: id, field: name }: Subject,
): LineState {
  const { fields } = found;
  if (id === undefined) {
    const field = fields.find((item) => item.name === name);
    if (!field) return { is: "settled" };
    // With a source by hand it counts as accepted, but everything else of it is still left out.
    const isLeftOut = config.topics?.fields?.[field.name] === "leave_out";
    return { is: isLeftOut ? "left_out" : STATES[field.status] };
  }
  const index = indexOf(found);
  if (index.leftOut.has(id)) return { is: "left_out" };
  const having = index.fields.get(id) ?? [];
  // A watch can be in two fields, and each has a line of its own.
  const field = having.find((item) => item.name === name) ?? having[0];
  if (field) return { is: STATES[field.status], option: field.name };
  const isUndecided = index.candidates.has(id) || (name !== undefined && exists(hass, id));
  return { is: isUndecided ? "suggested" : "settled" };
}

const exists = (hass: HomeAssistant, id: string): boolean =>
  hass.states[id] !== undefined ||
  Object.values(hass.entities).some(
    ({ entity_id, device_id, platform }) =>
      (device_id === id || platform === id) && hass.states[entity_id] !== undefined,
  );

const isIn = ({ is }: LineState): boolean => is === "recognised" || is === "accepted";

/** One button for each field that sources can be put into. */
export const placesFor = (
  sources: string[],
  names: readonly FieldName[],
  state: LineState,
): Choice[] =>
  names.map((name) => ({
    label: FIELDS[name].name,
    field: name,
    isPressed: isIn(state) && state.option === name,
    change: (config) => chooseSources(config, sources, name),
  }));

export function fieldChoicesOf(subject: Subject, state: LineState): Choice[] {
  const { source, field, isSuggestion } = subject;
  const sources = sourcesIn(subject);
  const isDisabled = state.is === "settled";
  const show = source === undefined ? showField(field!) : showSources(sources, subject, state);
  const leaveOut = (config: FullHouseConfig): FullHouseConfig =>
    source === undefined
      ? chooseField(config, field!, "leave_out")
      : chooseSources(config, sources, "leave_out");
  if (isSuggestion)
    return [
      {
        label: "show",
        isPressed: isIn(state),
        isDisabled,
        ...(source === undefined ? show : askPlace(sources, state)),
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

function showSources(ids: string[], { field }: Subject, state: LineState): Effect {
  // Left out by itself; with its field, it has to be put there.
  if (state.is === "left_out" && !state.option)
    return {
      change: (config) => {
        const { sources = {} } = config.topics ?? {};
        return chooseSources(
          config,
          ids.filter((id) => sources[id] === "leave_out"),
        );
      },
    };
  const target = (state.option as FieldName | undefined) ?? field;
  return target ? { change: (config) => chooseSources(config, ids, target) } : askPlace(ids, state);
}

const askPlace = (sources: string[], state: LineState): Effect => ({
  change: (config) => config,
  asks: placesFor(sources, OPEN_TO_ALL, state),
});

/** Leaves out everything that nobody has decided about yet. */
export const leaveAllOut =
  (subjects: Subject[]) =>
  (config: FullHouseConfig): FullHouseConfig =>
    subjects.reduce((now, subject) => {
      const { field, source, pair, machine } = subject;
      if (pair) {
        const isDecided = now.light_pairs?.[pair.switchId] !== undefined;
        return isDecided ? now : keepLightsApart(now, pair.switchId);
      }
      if (machine) {
        const isDecided = now.topics?.machines?.[machine.switchId] !== undefined;
        return isDecided ? now : nameMachine(now, machine.switchId, false);
      }
      if (source !== undefined) {
        const owner = now.topics?.owners?.[source];
        if (subject.type === "owner" && subject.options?.some(({ id }) => id === owner)) return now;
        const decided = now.topics?.sources ?? {};
        const open = sourcesIn(subject).filter((id) => !decided[id]);
        return chooseSources(now, open, "leave_out");
      }
      return !field || now.topics?.fields?.[field] ? now : chooseField(now, field, "leave_out");
    }, config);

/** What to say of a field or source that is not left out. */
export function fieldText(
  {
    hass,
    config,
    discovery,
  }: { hass: HomeAssistant; config: FullHouseConfig; discovery: Discovery },
  { source }: Pick<Subject, "source">,
  { is, option }: LineState,
): string {
  // Only said after a choice was taken back, which does not make it a suggestion.
  if (is === "suggested") return t(hass, "found_presence_automatic");
  const name = option as FieldName | undefined;
  const count = name === "energy" ? statementsOnList(discovery, source) : 0;
  const text =
    count > 0
      ? t(hass, count === 1 ? "found_one_noted" : "found_two_noted")
      : t(hass, reasonOf(discovery, name, is === "recognised"));
  // The name of a field says it already.
  return source !== undefined && name ? `${nameOfField(hass, config, name)} · ${text}` : text;
}

/**
 * How much there is of energy while that is too little for a page; none for a source that would not
 * count there. A dashboard edited by hand gets no page by itself, so nothing is promised.
 */
function statementsOnList(discovery: Discovery, source?: string): number {
  const { layout, fieldItems, fields } = discovery;
  const { energy } = fieldItems;
  if (!energy || layout.isByHand || hasOwnPage(fieldItems, "energy")) return 0;
  if (placeOfField(discovery, "energy") !== "good_to_know") return 0;
  const sources = fields.fields
    .filter(({ name }) => name === "energy")
    .flatMap((field) => field.sources)
    .filter(({ id }) => source === undefined || id === source);
  return thingsOnPage(energy, sources).size > 0 ? statementsIn(energy) : 0;
}

export const isPageField = (name: FieldName | TopicName | undefined): name is PageField =>
  PAGE_FIELDS.some((field) => field === name);

/** A field has the name of its page, which the user can choose. */
export const nameOfField = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  name: FieldName,
): string =>
  isPageField(name) || name === "activity"
    ? nameOfTopic(hass, config, name)
    : t(hass, FIELDS[name].name);

/** Why it is where it is: on its page, or waiting for one. */
function reasonOf(
  discovery: Discovery,
  name: FieldName | undefined,
  isRecognised: boolean,
): LocaleKey {
  // Their page asks first whose the values are, which a line of its own says.
  if (name === "activity" || name === "health")
    return isRecognised ? "found_by_values" : "found_chosen";
  if (!isPageField(name)) return isRecognised ? "found_recognised" : "found_accepted";
  if (placeOfField(discovery, name) === "fields")
    return discovery.layout.isByHand ? "found_now_without_tile" : "found_too_little";
  return isRecognised ? "found_by_values" : "found_chosen";
}
