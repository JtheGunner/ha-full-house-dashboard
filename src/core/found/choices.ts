import { entityIdSet, type FullHouseConfig } from "../config";
import type { Question } from "../discovery/abilities";
import type { Discovery } from "../discovery/discovery";
import type { Thing } from "../discovery/inventory";
import { topicOf } from "../discovery/layout";
import type { FieldName } from "../discovery/meanings";
import { browsersOf } from "../home-model";
import { t, type LocaleKey } from "../i18n";
import type { PairableLights } from "../light-pairs";
import { friendlyName } from "../names";
import {
  assignHelper,
  bringBack,
  chooseOwner,
  choosePresence,
  chooseSource,
  leaveOutThing,
  makeSwitchable,
  showThing,
} from "../topics-edit";
import type { HomeAssistant } from "../types";
import { fieldChoicesOf, fieldStateOf, fieldText } from "./field-choices";
import {
  machineChoicesOf,
  machineStateOf,
  machineText,
  type MachineSubject,
} from "./machine-lines";
import { pairChoicesOf, pairStateOf, pairText } from "./pair-choices";
import { roomChoicesOf, roomStateOf, roomText, type RoomSubject } from "./room-lines";
import { indexOf, isBrowser, isMissingInToday, placeName, placeOf } from "./places";

/** What a line stands for, and what its buttons change. */
export interface Subject {
  /**
   * "presence" is a helper that may speak for one of several people, "owner" a device that tells
   * about one of them.
   */
  type:
    | "device"
    | "question"
    | "socket"
    | "person"
    | "presence"
    | "owner"
    | "companion"
    | "field"
    | "source"
    | "pair"
    | "machine"
    | "room";
  question?: Question;
  thing?: Thing;
  /** Everything the line stands for; of these, whatever was left out comes back together. */
  ids: string[];
  /** What has to be in `show` for all of it to be shown, the main one first. */
  leads: string[];
  /** What has to be left out so that nothing of it stays. */
  leave: string[];
  /** The field of life, also the one in which a source is listed. */
  field?: FieldName;
  /** An integration, a device or an entity, by the name it has in `topics.sources`. */
  source?: string;
  /** All of them, where one line is about several devices. */
  alike?: string[];
  /** A lamp and the switch that may give it its power. */
  pair?: PairableLights;
  /** A plug and the machine that is probably behind it. */
  machine?: MachineSubject;
  /** A device without a room, and the one that is assumed. */
  room?: RoomSubject;
  /** Whether a field or source is in question, instead of having one button for the opposite. */
  isSuggestion?: boolean;
  /** The sources of a person, or the people a helper or a device may belong to. */
  options?: { id: string; name: string }[];
}

/** What applies to a line right now. */
export interface LineState {
  is:
    | "shown"
    | "unsure"
    | "left_out"
    /** Left out because its whole device is. */
    | "taken"
    /** No longer in question after another choice. */
    | "settled"
    /** Several devices that were all decided, but not in the same way. */
    | "mixed"
    | "switch"
    | "no_switch"
    /** A field, a source, a plug or a pair of lights nobody has decided about. */
    | "suggested"
    /** Clear without a decision. */
    | "recognised"
    | "accepted";
  isUsed?: boolean;
  /** The page has written the room into Home Assistant, which does not show it yet. */
  isWritten?: boolean;
  /** Which of the options applies; none where the dashboard decides. Of a source, its field. */
  option?: string;
}

/** How a device leaves the area that this page has given it. */
export interface Leaving {
  areaId: string;
  apply: (hass: HomeAssistant) => Promise<void>;
  /** Puts it back where Home Assistant refuses what comes next. */
  undo?: (hass: HomeAssistant) => Promise<void>;
}

export interface Choice {
  label: LocaleKey;
  /** A button for this field has its name, which the user can choose for those with a page. */
  field?: FieldName;
  /** Instead of the label, such as the name of a source. */
  text?: string;
  /** The label that the button has after a press; both take the same space. */
  other?: LocaleKey;
  /** Whether this is the answer that applies; undefined for a button that is no answer. */
  isPressed?: boolean;
  isDisabled?: boolean;
  /** Tells apart what a button changes, where a line has settings that do not replace each other. */
  setting?: "presence";
  /** A press opens these below the line, instead of changing something. */
  asks?: Choice[];
  /** The heading of these, if they are not fields of life. */
  asksFor?: LocaleKey;
  /** What it changes in Home Assistant itself, before the settings. */
  apply?: (hass: HomeAssistant) => Promise<void>;
  /**
   * Takes `change` back where `apply` fails. With it, the settings only remember what `apply` does.
   * They are saved first, because without them it could not be taken back later.
   */
  undo?: (config: FullHouseConfig) => FullHouseConfig;
  /**
   * For an answer that replaces another one in Home Assistant: takes that one out before the new one
   * is remembered. Wherever it breaks off, the settings then never name another area than Home
   * Assistant has, which would look like one that somebody else has set.
   */
  first?: Leaving;
  change: (config: FullHouseConfig) => FullHouseConfig;
}

export function stateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  subject: Subject,
  leaving?: string,
): LineState {
  const { type, question, thing, leads } = subject;
  if (type === "owner") return ownerStateOf(discovery, subject);
  if (type === "field" || type === "source") return fieldStateOf(hass, config, discovery, subject);
  if (subject.pair) return pairStateOf(hass, config, subject.pair);
  if (subject.machine) return machineStateOf(hass, config, discovery, subject.machine);
  if (subject.room) return roomStateOf(hass, config, subject.room, leaving);
  const id = leads[0]!;
  // Browsers are in no list of what was found.
  if (isBrowser(hass, id))
    return { is: browsersOf(hass, config.topics).has(id) ? "left_out" : "shown" };
  if (type === "socket") {
    if (discovery.sockets.has(id)) return { is: "no_switch" };
    // Without a machine beside it, it is no socket and has its switch anyway.
    return { is: discovery.switchable.includes(id) ? "switch" : "settled" };
  }
  const { rated, doubts, leftWhole } = indexOf(discovery);
  const item = rated.get(id);
  const isWorn = item ? item.ability === "wears" : question === "left_or_used";
  if (hass.states[id] === undefined) return { is: "settled" };
  if (type === "person") {
    const isLeft = entityIdSet(config.topics?.leave_out).has(id);
    if (!discovery.layout.people.includes(id)) return { is: isLeft ? "left_out" : "settled" };
    return { is: "shown", option: config.topics?.presence?.[id] };
  }
  if (type === "companion") {
    const companion = discovery.presence.companions.find((other) => other.id === id);
    if (!companion) return { is: "settled" };
    return { is: companion.isShown ? "shown" : "left_out" };
  }
  if (type === "presence") {
    const { persons, asked, dismissed } = discovery.presence;
    const meant = persons.find(({ chosen }) => chosen === id);
    if (meant) return { is: "shown", option: meant.id };
    if (dismissed.includes(id)) return { is: "left_out" };
    return { is: asked.includes(id) ? "unsure" : "settled" };
  }
  if (isWorn && leftWhole.has(thing?.id ?? "")) return { is: "taken" };
  if (item)
    return item.isShown && !isMissingInToday(discovery, item)
      ? {
          is: "shown",
          ...(question === "left_or_used" && {
            isUsed: item.parts?.find(({ sensor }) => sensor === id)?.isUsed === true,
          }),
        }
      : { is: "left_out" };
  return { is: doubts.has(id) ? "unsure" : "settled" };
}

function ownerStateOf({ fields, personal }: Discovery, { source }: Subject): LineState {
  if (fields.leftOut.some(({ id }) => id === source)) return { is: "left_out" };
  const device = personal.find(({ id }) => id === source);
  if (!device) return { is: "settled" };
  return device.owner === undefined ? { is: "suggested" } : { is: "shown", option: device.owner };
}

const all =
  (ids: string[], edit: (config: FullHouseConfig, id: string) => FullHouseConfig) =>
  (config: FullHouseConfig): FullHouseConfig =>
    ids.reduce(edit, config);

/** The buttons of a line. How many there are never changes, so that nothing moves. */
export function choicesOf(subject: Subject, state: LineState): Choice[] {
  const { is, isUsed, option } = state;
  const { type, question, ids, leads, leave, options = [] } = subject;
  if (type === "field" || type === "source") return fieldChoicesOf(subject, state);
  if (subject.pair) return pairChoicesOf(subject.pair, state);
  if (subject.machine) return machineChoicesOf(subject.machine, state);
  if (subject.room) return roomChoicesOf(subject.room, state);
  const isDisabled = is === "taken" || is === "settled";
  const show = (meaning?: "left" | "used") => (config: FullHouseConfig) =>
    leads.reduce((now, id) => showThing(now, id, meaning), all(ids, bringBack)(config));
  const leaveOut = all(leave, leaveOutThing);
  if (type === "socket") {
    const hasSwitch = is === "switch";
    const labels: [LocaleKey, LocaleKey] = ["add_switch", "remove_switch"];
    const [label, other] = hasSwitch ? labels.reverse() : labels;
    return [
      {
        label: label!,
        other,
        isDisabled,
        change: (config) => makeSwitchable(config, ids[0]!, !hasSwitch),
      },
    ];
  }
  if (type === "person") {
    const id = ids[0]!;
    const isShown = is === "shown";
    return [
      {
        label: "found_presence_automatic",
        isPressed: isShown && option === undefined,
        isDisabled: !isShown,
        setting: "presence",
        change: (config) => choosePresence(config, id),
      },
      ...options.map((source): Choice => ({
        label: "found_source",
        text: source.name,
        isPressed: isShown && option === source.id,
        isDisabled: !isShown,
        setting: "presence",
        change: (config) => choosePresence(config, id, source.id),
      })),
      isShown
        ? { label: "leave_out", other: "show", change: leaveOut }
        : { label: "show", other: "leave_out", isDisabled, change: all(ids, bringBack) },
    ];
  }
  if (type === "owner") {
    const device = subject.source!;
    return [
      ...options.map((person): Choice => ({
        label: "found_person",
        text: person.name,
        isPressed: is === "shown" && option === person.id,
        isDisabled,
        change: (config) => chooseOwner(config, device, person.id),
      })),
      {
        label: "leave_out",
        isPressed: is === "left_out",
        isDisabled,
        change: (config) => chooseSource(config, device, "leave_out"),
      },
    ];
  }
  if (type === "presence") {
    const id = ids[0]!;
    return [
      ...options.map((person): Choice => ({
        label: "found_person",
        text: person.name,
        isPressed: is === "shown" && option === person.id,
        isDisabled,
        change: (config) => assignHelper(config, id, person.id),
      })),
      {
        label: "leave_out",
        isPressed: is === "left_out",
        isDisabled,
        change: (config) => assignHelper(config, id),
      },
    ];
  }
  if (type === "device" || type === "companion")
    return is === "shown"
      ? [{ label: "leave_out", other: "show", change: leaveOut }]
      : [{ label: "show", other: "leave_out", isDisabled, change: show() }];
  const isShown = is === "shown";
  const answers: Choice[] =
    question === "left_or_used"
      ? [
          { label: "level_left", isPressed: isShown && !isUsed, change: show("left") },
          { label: "level_used", isPressed: isShown && isUsed === true, change: show("used") },
        ]
      : [{ label: "show", isPressed: isShown, change: show() }];
  return [
    ...answers,
    { label: "leave_out", isPressed: is === "left_out", change: leaveOut } satisfies Choice,
  ].map((choice) => ({ ...choice, ...(isDisabled && { isDisabled }) }));
}

/** What to say of a line whose state is no longer that of its text. */
export function changedText(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  subject: Subject,
  state: LineState,
  before: LineState,
): string {
  const { is, isUsed, option } = state;
  if (subject.pair) return pairText(hass, state);
  if (subject.machine) return machineText(hass, subject.machine, state);
  if (subject.room) return roomText(hass, config, subject.room, state);
  switch (is) {
    case "shown":
      if (subject.type === "owner") return ownerText(hass, option!);
      if (subject.type === "presence") {
        const name = subject.options?.find(({ id }) => id === option)?.name;
        return t(hass, "found_presence_for", { name: name ?? "" });
      }
      if (before.is === "shown") return t(hass, isUsed ? "found_read_used" : "found_read_left");
      return placeText(hass, config, discovery, subject);
    case "left_out":
      return t(
        hass,
        subject.type === "source" && option ? "found_left_out_with_field" : "found_now_left_out",
      );
    case "taken":
      return t(hass, "found_with_device");
    case "switch":
      return t(hass, "found_has_switch");
    case "no_switch":
      return t(hass, "found_no_switch");
    case "unsure":
      return t(hass, "found_unsure");
    case "settled":
    case "mixed":
      return t(hass, "found_settled");
    case "suggested":
    case "recognised":
    case "accepted":
      return fieldText({ hass, config, discovery }, subject, state);
  }
}

/** Whose a device is. Who has no user cannot look, which an administrator should know. */
export function ownerText(hass: HomeAssistant, person: string): string {
  const state = hass.states[person];
  const key = state?.attributes.user_id ? "found_owner" : "found_owner_without_user";
  return t(hass, key, { name: friendlyName(state, person) });
}

/** The page on which something is now. */
function placeText(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  { type, leads: [id = ""] }: Subject,
): string {
  const item = indexOf(discovery).rated.get(id);
  const place =
    type === "person" || type === "companion"
      ? "people"
      : item && placeOf(discovery, topicOf(item.ability), item.thing);
  return place
    ? `${t(hass, "found_now_in")}: ${placeName(hass, config, place)}`
    : t(hass, "found_now_without_tile");
}
