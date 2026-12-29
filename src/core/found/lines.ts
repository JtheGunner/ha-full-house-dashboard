import { entityIdSet, type FullHouseConfig, type TopicName } from "../config";
import type { AbilityName, Question } from "../discovery/abilities";
import { ASKED_ABILITY, type Discovery } from "../discovery/discovery";
import type { Thing } from "../discovery/inventory";
import { topicOf, type Tile } from "../discovery/layout";
import { SHOWN_FROM, type Rated } from "../discovery/rating";
import { t, type LocaleKey } from "../i18n";
import { friendlyName, nameOfDevice, nameOnDevice } from "../names";
import { bringBack, leaveOutThing, makeSwitchable, showThing } from "../topics-edit";
import { roomName } from "../topics/security";
import { TOPIC_LOOKS } from "../topics/summary";
import type { HomeAssistant } from "../types";
import {
  abilityIcon,
  abilityText,
  PART_THINGS,
  QUESTIONS,
  reasonText,
  SOCKET_ICON,
  THINGS,
  type LeftReason,
} from "./words";

export type Place = Tile["topic"] | "today";
export type FoundGroup = "shown" | "unsure" | "sockets" | "left_out";

/** A line of the page "What was found". */
export interface FoundLine {
  key: string;
  group: FoundGroup;
  topic?: TopicName;
  /** The page that shows it now; missing where it is only in its room. */
  place?: Place;
  name: string;
  text: string;
  icon: string;
  /** The same for lines of the same kind and reason, which can stand together. */
  kind: string;
  /** What such lines are together, and what applies to all of them. */
  things: LocaleKey;
  shared: string;
  /** What the buttons change; without it there is nothing to choose. */
  subject?: Subject;
  /** What applied when the text was written. */
  before?: LineState;
}

export interface Subject {
  type: "device" | "question" | "socket";
  question?: Question;
  thing?: Thing;
  /** Everything the line stands for; of these, whatever was left out comes back together. */
  ids: string[];
  /** One for each ability, which is enough to show it. */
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

/** Where to find an entity again, built once per discovery. */
interface Index {
  rated: Map<string, Rated>;
  doubts: ReadonlySet<string>;
  /** Devices that are left out with everything on them. */
  leftWhole: ReadonlySet<string>;
}

const indexes = new WeakMap<Discovery, Index>();

function indexOf(discovery: Discovery): Index {
  const known = indexes.get(discovery);
  if (known) return known;
  const index: Index = {
    rated: new Map(discovery.rated.flatMap((item) => item.entities.map((id) => [id, item]))),
    doubts: new Set(discovery.doubts.map(({ entity }) => entity)),
    leftWhole: new Set(
      discovery.rated
        .filter((item) => isWhole(item) && item.reasons.includes("left_out"))
        .map(({ thing }) => thing.id),
    ),
  };
  indexes.set(discovery, index);
  return index;
}

/** Whether a device is left out as a whole with it, see `rate`. */
const isWhole = ({ ability, program }: Rated): boolean =>
  ability === "cleans" || program !== undefined;

/** Small topics share a tile, so the page of a topic may have another name. */
const placeOf = ({ layout }: Discovery, topic: TopicName): Place | undefined =>
  topic === "today"
    ? layout.today && "today"
    : layout.tiles.find((tile) => tile[topic].length > 0)?.topic;

/** The list of a new installation counts, but is not enough for Today. */
const isMissingInToday = ({ layout }: Discovery, { ability }: Rated): boolean =>
  topicOf(ability) === "today" && !layout.today;

/** All lines in their order. */
export function foundIn(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
): FoundLine[] {
  const context: Context = {
    hass,
    config,
    discovery,
    index: indexOf(discovery),
    chosen: entityIdSet(config.topics?.show),
  };
  const hidden = new Set(config.topics?.hide);
  const { tiles } = discovery.layout;
  const topics: TopicName[] =
    tiles[0]?.topic === "household"
      ? ["today", "household", "security"]
      : ["today", "security", "household"];
  const places: (Place | undefined)[] = ["today", ...tiles.map(({ topic }) => topic)];
  const lines = [
    ...ratedLines(context).filter(({ topic }) => !hidden.has(topic!)),
    ...(hidden.has("security") ? [] : peopleLines(context)),
    ...doubtLines(context).filter(({ topic }) => !hidden.has(topic!)),
    ...[...discovery.sockets, ...discovery.switchable].map((id) => socketLine(context, id)),
    ...topics
      .filter((topic) => hidden.has(topic) && hasAny(discovery, topic))
      .map((topic) => hiddenLine(hass, topic)),
    ...withoutTopic(context),
  ];
  const groups: FoundGroup[] = ["shown", "unsure", "sockets", "left_out"];
  const rank = ({ group, topic, place }: FoundLine): number =>
    groups.indexOf(group) * 100 +
    (group === "shown" ? places.indexOf(place) * 10 + topics.indexOf(topic!) : 0);
  return lines
    .map((line) =>
      line.group === "shown" ? { ...line, place: placeOf(discovery, line.topic!) } : line,
    )
    .sort((a, b) => rank(a) - rank(b))
    .map((line) =>
      line.subject ? { ...line, before: stateOf(hass, config, discovery, line.subject) } : line,
    );
}

interface Context {
  hass: HomeAssistant;
  config: FullHouseConfig;
  discovery: Discovery;
  index: Index;
  chosen: ReadonlySet<string>;
}

const join = (texts: (string | undefined | false)[]): string => texts.filter(Boolean).join(" · ");

/** One line per device, unless the user can tell its parts apart. */
function ratedLines(context: Context): FoundLine[] {
  const { discovery, index } = context;
  const devices = new Map<string, Rated[]>();
  const lines: FoundLine[] = [];
  for (const item of discovery.rated.flatMap((entry) => splitAnswered(context, entry))) {
    const question = questionOf(context, item);
    if (question) {
      lines.push(questionLine(context, item, question));
      continue;
    }
    const { ability, thing, entities, isShown } = item;
    const topic = topicOf(ability);
    const own = topic === "today" ? entities[0] : "";
    const taken = index.leftWhole.has(thing.id) && item.reasons.includes("left_out");
    const key = [topic, thing.id, own, isShown, taken || leftReason(context, item)].join(" ");
    devices.set(key, [...(devices.get(key) ?? []), item]);
  }
  return [...lines, ...[...devices.values()].map((items) => deviceLine(context, items))];
}

/** A level whose meaning the user has given is a line of its own, where that can be changed. */
function splitAnswered({ index }: Context, item: Rated): Rated[] {
  const { parts, thing } = item;
  if (!parts || index.leftWhole.has(thing.id)) return [item];
  const others = parts.filter(({ isAnswered }) => !isAnswered);
  const pick = (some: typeof parts): Rated => ({
    ...item,
    parts: some,
    entities: some.map(({ sensor }) => sensor),
  });
  return [
    ...parts.filter(({ isAnswered }) => isAnswered).map((part) => pick([part])),
    ...(others.length > 0 ? [pick(others)] : []),
  ];
}

/** The question that a decision of the user has answered, as far as it can still be seen. */
function questionOf(
  { index }: Context,
  { ability, parts, program, thing }: Rated,
): Question | undefined {
  if (ability === "program") return program ? undefined : "is_program";
  if (ability !== "wears" || index.leftWhole.has(thing.id)) return undefined;
  return !parts || parts[0]?.isAnswered ? "left_or_used" : undefined;
}

const areaOf = ({ hass, config }: Context, thing: Thing, id: string): string | undefined => {
  const fact = thing.facts.find((other) => other.id === id);
  return roomName(hass, config, fact?.areaId ?? thing.areaId);
};

const askedSubject = (thing: Thing, id: string, question: Question): Subject => ({
  type: "question",
  question,
  thing,
  ids: [id],
  leads: [id],
  leave: [id],
});

/** What was in question and has an answer now. */
function questionLine(context: Context, item: Rated, question: Question): FoundLine {
  const { hass } = context;
  const { thing, ability, isShown, parts } = item;
  const id = item.entities[0]!;
  const meaning = parts?.[0]?.isUsed ? "found_read_used" : "found_read_left";
  const shared = t(hass, isShown ? "found_part" : "found_by_user");
  return {
    key: `asked ${id}`,
    group: isShown ? "shown" : "left_out",
    topic: topicOf(ability),
    name: friendlyName(hass.states[id], id),
    text: isShown ? join([shared, t(hass, meaning), areaOf(context, thing, id)]) : shared,
    icon: abilityIcon(ability),
    kind: `${question} ${isShown}`,
    things: question === "left_or_used" ? PART_THINGS : THINGS[ability],
    shared,
    subject: askedSubject(thing, id, question),
  };
}

/** Why something is not shown, the reason that explains most first. */
function leftReason({ discovery }: Context, item: Rated): LeftReason | undefined {
  const order: LeftReason[] = [
    "left_out",
    "too_many",
    "only_counts",
    "device_schedule",
    "mirror",
    "service",
  ];
  if (item.isShown) return isMissingInToday(discovery, item) ? "default_list" : undefined;
  return order.find((reason) => (item.reasons as string[]).includes(reason));
}

/** Whether something is only shown because the user says so, see `rate`. */
const needsWord = ({ ability, points }: Rated): boolean =>
  ability !== "danger" && points < SHOWN_FROM;

function deviceLine(context: Context, items: Rated[]): FoundLine {
  const { hass, discovery, chosen } = context;
  // The main ability first: it stands for the device.
  const [main, ...others] = [...items].sort((a, b) => Number(isWhole(b)) - Number(isWhole(a)));
  const { thing, ability } = main!;
  const topic = topicOf(ability);
  const ids = items.flatMap(({ entities }) => entities);
  const lead = main!.program?.state ?? main!.entities[0]!;
  const isShown = main!.isShown && !isMissingInToday(discovery, main!);
  const reason = leftReason(context, main!);
  const whole = isWhole(main!);
  // What is left out as a whole says no more than what it is.
  const told = whole && !isShown ? [main!] : [main!, ...others];
  const what = [...new Set(told.map((item) => abilityText(hass, item)))];
  const why = isShown
    ? ids.some((id) => chosen.has(id)) && t(hass, "found_chosen")
    : reason && reasonText(hass, reason);
  const isOne = ids.length === 1 || !lead.startsWith("binary_sensor.");
  const name =
    topic === "household" || !isOne
      ? nameOfDevice(hass, lead)
      : friendlyName(hass.states[lead], lead);
  return {
    key: `${topic} ${isShown} ${lead}`,
    group: isShown ? "shown" : "left_out",
    topic,
    name,
    text: join([
      ...told.map((item) => withParts(hass, item)),
      isShown && areaOf(context, thing, lead),
      why,
    ]),
    icon: abilityIcon(ability, lead),
    kind: [topic, isShown, ...items.map((item) => item.ability), reason].join(" "),
    things: THINGS[ability],
    shared: join([...what, !isShown && why]),
    subject: {
      type: "device",
      thing,
      ids,
      // What has enough points on its own comes back without a word.
      leads: [lead, ...others.filter(needsWord).map(({ entities }) => entities[0]!)],
      // Its parts go with a device that is left out as a whole.
      leave: whole
        ? [
            lead,
            ...others
              .filter(({ ability }) => ability !== "wears")
              .flatMap(({ entities }) => entities),
          ]
        : ids,
    },
  };
}

const MAX_PARTS = 4;

/** Names the parts, so that a device of which only one was left out can be told apart. */
function withParts(hass: HomeAssistant, item: Rated): string {
  const text = abilityText(hass, item);
  if (!item.parts) return text;
  const names = item.parts.map(({ sensor }) => nameOnDevice(hass, sensor));
  const more = names.length - MAX_PARTS;
  const rest = more > 0 ? ` ${t(hass, "and_more").replace("{count}", String(more))}` : "";
  return `${text}: ${names.slice(0, MAX_PARTS).join(", ")}${rest}`;
}

/** Without Security there is no place for people, and no choice either. */
function peopleLines({ hass, discovery, chosen }: Context): FoundLine[] {
  const { people, layout } = discovery;
  const hasPlace = placeOf(discovery, "security") !== undefined;
  return people.map((id) => {
    const isShown = layout.people.includes(id);
    const why = !hasPlace
      ? "found_with_security"
      : !isShown
        ? "found_by_user"
        : chosen.has(id) && "found_chosen";
    const shared = join([t(hass, "found_person"), !isShown && why && t(hass, why)]);
    return {
      key: `person ${id}`,
      group: isShown ? "shown" : "left_out",
      topic: "security",
      name: friendlyName(hass.states[id], id),
      text: join([t(hass, "found_person"), why && t(hass, why)]),
      icon: abilityIcon("person"),
      kind: `person ${isShown}`,
      things: THINGS.person,
      shared,
      subject: hasPlace ? { type: "device", ids: [id], leads: [id], leave: [id] } : undefined,
    };
  });
}

function doubtLines({ hass, discovery, index }: Context): FoundLine[] {
  return discovery.doubts
    .filter(({ thing }) => !index.leftWhole.has(thing.id))
    .map(({ thing, entity, question }) => {
      const ability = ASKED_ABILITY[question];
      const text = t(hass, QUESTIONS[question].text);
      return {
        key: `asked ${entity}`,
        group: "unsure",
        topic: topicOf(ability),
        name: friendlyName(hass.states[entity], entity),
        text,
        icon: abilityIcon(ability),
        kind: question,
        things: QUESTIONS[question].things,
        shared: text,
        subject: askedSubject(thing, entity, question),
      };
    });
}

function socketLine({ hass, config, discovery }: Context, id: string): FoundLine {
  const hasSwitch = !discovery.sockets.has(id);
  const shared = t(hass, hasSwitch ? "found_has_switch" : "found_no_switch");
  const entry = hass.entities[id];
  const area = entry?.area_id ?? hass.devices[entry?.device_id ?? ""]?.area_id ?? undefined;
  return {
    key: `socket ${id}`,
    group: "sockets",
    name: friendlyName(hass.states[id], id),
    text: join([shared, roomName(hass, config, area)]),
    icon: SOCKET_ICON,
    kind: `socket ${hasSwitch}`,
    things: "found_socket_list",
    shared,
    subject: { type: "socket", ids: [id], leads: [id], leave: [id] },
  };
}

const hasAny = ({ rated, doubts }: Discovery, topic: TopicName): boolean =>
  rated.some(({ ability }) => topicOf(ability) === topic) ||
  doubts.some(({ question }) => topicOf(ASKED_ABILITY[question]) === topic);

export const placeName = (place: Place): LocaleKey =>
  place === "today" ? "today" : TOPIC_LOOKS[place].name;

function hiddenLine(hass: HomeAssistant, topic: TopicName): FoundLine {
  const text = t(hass, "found_topic_hidden");
  return {
    key: `hidden ${topic}`,
    group: "left_out",
    name: t(hass, placeName(topic)),
    text,
    icon: "mdi:eye-off-outline",
    kind: `hidden ${topic}`,
    things: "devices",
    shared: text,
  };
}

/** What the user wants to see in vain. An entity that does not exist has nothing to say here. */
function withoutTopic({ hass, config, discovery, index, chosen }: Context): FoundLine[] {
  const hidden = entityIdSet(config.hide);
  const text = t(hass, "found_no_topic");
  return [...chosen]
    .filter(
      (id) =>
        hass.states[id] &&
        !hidden.has(id) &&
        !index.rated.has(id) &&
        !index.doubts.has(id) &&
        !discovery.people.includes(id),
    )
    .map((id) => ({
      key: `none ${id}`,
      group: "left_out",
      name: friendlyName(hass.states[id], id),
      text,
      icon: "mdi:help-circle-outline",
      kind: "none",
      things: "entities",
      shared: text,
    }));
}

/** Without any topic, what was found stays where it is, which has to be said. */
export const isAlone = ({ layout }: Discovery, lines: FoundLine[]): boolean =>
  layout.tiles.length === 0 &&
  lines.some(
    ({ group, topic, subject }) =>
      subject && group !== "left_out" && (topic === "household" || topic === "security"),
  );

export function stateOf(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  { type, question, thing, ids, leads }: Subject,
): LineState {
  const id = leads[0]!;
  if (type === "socket") return { is: discovery.sockets.has(id) ? "no_switch" : "switch" };
  const { rated, doubts, leftWhole } = indexOf(discovery);
  const item = rated.get(id);
  const isTaken = leftWhole.has(thing?.id ?? "") && !(item && isWhole(item));
  if (hass.states[id] === undefined) return { is: "settled" };
  if (discovery.people.includes(id)) {
    if (discovery.layout.people.includes(id)) return { is: "shown" };
    const isLeft = ids.some((other) => entityIdSet(config.topics?.leave_out).has(other));
    return { is: isLeft && placeOf(discovery, "security") ? "left_out" : "settled" };
  }
  if (isTaken) return { is: "taken" };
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
    const labels: [LocaleKey, LocaleKey] = ["switch_on_card", "no_switch_on_card"];
    const [label, other] = hasSwitch ? labels.reverse() : labels;
    return [
      { label: label!, other, change: (config) => makeSwitchable(config, ids[0]!, !hasSwitch) },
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
  const ability: AbilityName = indexOf(discovery).rated.get(id)?.ability ?? "person";
  const place = placeOf(discovery, topicOf(ability));
  return place
    ? `${t(hass, "found_now_in")}: ${t(hass, placeName(place))}`
    : t(hass, "found_now_in_room");
}

export interface Rest {
  title: string;
  /** The most first. */
  sources: { name: string; count: number }[];
}

/** What the topics do not use. It is counted only, and holds the devices of the rooms as well. */
export function restOf(hass: HomeAssistant, { rest }: Discovery): Rest | undefined {
  if (rest.length === 0) return undefined;
  const filled = (key: LocaleKey, count: number): string =>
    t(hass, key).replace("{count}", String(count));
  const named = rest.filter(({ platform }) => platform !== "");
  const sum = (list: typeof rest): number => list.reduce((total, { count }) => total + count, 0);
  const without = sum(rest) - sum(named);
  const count = named.length > 0 ? sum(named) : without;
  const words = [`${count} ${t(hass, count === 1 ? "further_value" : "further_values")}`];
  if (named.length > 0)
    words.push(filled(named.length === 1 ? "of_integration" : "of_integrations", named.length));
  if (named.length > 0 && without > 0) words.push(filled("and_without_integration", without));
  return {
    title: words.join(" "),
    sources: rest.map(({ platform, count }) => ({
      name: platform
        ? hass.localize?.(`component.${platform}.title`) || platform
        : t(hass, "without_integration"),
      count,
    })),
  };
}
