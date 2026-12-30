import { entityIdSet, type FullHouseConfig } from "../config";
import type { AbilityName, Question } from "../discovery/abilities";
import type { Discovery } from "../discovery/discovery";
import type { Thing } from "../discovery/inventory";
import { topicOf } from "../discovery/layout";
import { t, type LocaleKey } from "../i18n";
import { bringBack, leaveOutThing, makeSwitchable, showThing } from "../topics-edit";
import type { HomeAssistant } from "../types";
import { indexOf, isMissingInToday, placeName, placeOf } from "./places";

/** What a line stands for, and what its buttons change. */
export interface Subject {
  type: "device" | "question" | "socket";
  question?: Question;
  thing?: Thing;
  /** Everything the line stands for; of these, whatever was left out comes back together. */
  ids: string[];
  /** What has to be in `show` for all of it to be shown, the main one first. */
  leads: string[];
  /** What has to be left out so that nothing of it stays. */
  leave: string[];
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
    | "switch"
    | "no_switch";
  isUsed?: boolean;
}

export interface Choice {
  label: LocaleKey;
  /** The label that the button has after a press; both take the same space. */
  other?: LocaleKey;
  /** Whether this is the answer that applies; undefined for a button that is no answer. */
  isPressed?: boolean;
  isDisabled?: boolean;
  change: (config: FullHouseConfig) => FullHouseConfig;
}

export function stateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  { type, question, thing, ids, leads }: Subject,
): LineState {
  const id = leads[0]!;
  if (type === "socket") {
    if (discovery.sockets.has(id)) return { is: "no_switch" };
    // Without a machine beside it, it is no socket and has its switch anyway.
    return { is: discovery.switchable.includes(id) ? "switch" : "settled" };
  }
  const { rated, doubts, leftWhole } = indexOf(discovery);
  const item = rated.get(id);
  const isWorn = item ? item.ability === "wears" : question === "left_or_used";
  if (hass.states[id] === undefined) return { is: "settled" };
  if (discovery.people.includes(id)) {
    if (!placeOf(discovery, "security")) return { is: "settled" };
    if (discovery.layout.people.includes(id)) return { is: "shown" };
    const isLeft = ids.some((other) => entityIdSet(config.topics?.leave_out).has(other));
    return { is: isLeft ? "left_out" : "settled" };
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

const all =
  (ids: string[], edit: (config: FullHouseConfig, id: string) => FullHouseConfig) =>
  (config: FullHouseConfig): FullHouseConfig =>
    ids.reduce(edit, config);

/** The buttons of a line. How many there are never changes, so that nothing moves. */
export function choicesOf(subject: Subject, { is, isUsed }: LineState): Choice[] {
  const { type, question, ids, leads, leave } = subject;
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
  if (type === "device")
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
  discovery: Discovery,
  subject: Subject,
  { is, isUsed }: LineState,
  before: LineState,
): string {
  switch (is) {
    case "shown":
      if (before.is === "shown") return t(hass, isUsed ? "found_read_used" : "found_read_left");
      return placeText(hass, discovery, subject);
    case "left_out":
      return t(hass, "found_now_left_out");
    case "taken":
      return t(hass, "found_with_device");
    case "switch":
      return t(hass, "found_has_switch");
    case "no_switch":
      return t(hass, "found_no_switch");
    case "unsure":
      return t(hass, "found_unsure");
    case "settled":
      return t(hass, "found_settled");
  }
}

/** The page on which something is now. */
function placeText(
  hass: HomeAssistant,
  discovery: Discovery,
  { leads: [id = ""] }: Subject,
): string {
  const item = indexOf(discovery).rated.get(id);
  const ability: AbilityName = item?.ability ?? "person";
  const place = placeOf(discovery, topicOf(ability), item?.thing);
  return place
    ? `${t(hass, "found_now_in")}: ${t(hass, placeName(place))}`
    : t(hass, "found_now_without_tile");
}
