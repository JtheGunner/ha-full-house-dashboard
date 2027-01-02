import { areaIdOf } from "../assumed-rooms";
import {
  entityIdSet,
  PAGE_FIELDS,
  type FullHouseConfig,
  type NamedTopic,
  type TopicName,
} from "../config";
import type { Question } from "../discovery/abilities";
import { ASKED_ABILITY, type Discovery } from "../discovery/discovery";
import type { Thing } from "../discovery/inventory";
import { topicOf } from "../discovery/layout";
import { isMe, isUnnamed } from "../discovery/personal";
import { SHOWN_FROM, type Rated } from "../discovery/rating";
import { t, type LocaleKey } from "../i18n";
import { friendlyName, nameOfDevice, nameOnDevice } from "../names";
import { roomName } from "../topics/security";
import type { SourceChecks } from "../topics/presence";
import type { HomeAssistant } from "../types";
import { distinctParts } from "../upkeep";
import { stateOf, type LineState, type Subject } from "./choices";
import { nameOfTopic } from "../page-names";
import { closedTo, type Closed } from "./closed";
import { feedLines } from "./feed-lines";
import { isPageField } from "./field-choices";
import { fieldLines } from "./field-lines";
import { MACHINE_ICONS, MACHINE_NAMES, refusedMachineLines } from "./machine-lines";
import { presenceLines } from "./people";
import { roomLines } from "./room-lines";
import {
  indexOf,
  isBrowser,
  isMissingInToday,
  isWhole,
  placeName,
  placeOf,
  type Index,
  type Place,
} from "./places";
import { isOnUnnamed } from "./private";
import {
  abilityIcon,
  abilityText,
  PART_THINGS,
  QUESTIONS,
  reasonText,
  SOCKET_ICON,
  THINGS,
  firstOf,
  type LeftReason,
} from "./words";

export type FoundGroup =
  "suggested" | "rooms" | "shown" | "unsure" | "feeds" | "sockets" | "left_out";

/** A line of the page "What was found". */
export interface FoundLine {
  key: string;
  group: FoundGroup;
  topic?: TopicName;
  /** The page that shows it now; missing where no tile or list of a topic has it. */
  place?: Place;
  name: string;
  text: string;
  /** The longest that the text can become while the page is open, which keeps that space. */
  longest?: string;
  icon: string;
  /** The same for lines of the same kind and reason, which can stand together. */
  kind: string;
  /** What several of them are together, with their number. */
  things: LocaleKey;
  /** What applies to all of them. */
  shared: string;
  /** What the buttons change; without it there is nothing to choose. */
  subject?: Subject;
  /** What applied when the text was written. */
  before?: LineState;
  /** Only administrators may see it, and the person whom it is about. */
  isPrivate?: boolean;
  /** The person whom it is about, if it is about one. */
  owner?: string;
  /** Whether the name of an integration is in it, which Home Assistant has to load. */
  hasIntegration?: boolean;
  /** Whether it is a browser that shows the dashboard, which no tile and no page is for. */
  isBrowser?: boolean;
}

/** All lines in their order. `offered` keeps what was suggested, and gets what is now. */
export function foundIn(
  hass: HomeAssistant,
  config: FullHouseConfig,
  discovery: Discovery,
  checks: SourceChecks,
  offered: Map<string, string> = new Map(),
  now = new Date(),
): FoundLine[] {
  const closed = closedTo(hass, config, discovery);
  const context: Context = {
    hass,
    closed,
    config,
    discovery,
    index: indexOf(discovery),
    chosen: entityIdSet(config.topics?.show),
    offered,
    now,
  };
  const hidden = new Set(config.topics?.hide);
  const { tiles } = discovery.layout;
  const topics: TopicName[] =
    tiles[0]?.topic === "household"
      ? ["today", "household", "security"]
      : ["today", "security", "household"];
  const places: (Place | undefined)[] = [
    "today",
    ...tiles.map(({ topic }) => topic),
    ...discovery.layout.fieldTiles.map(({ topic }) => topic),
    "activity",
    "people",
    "fields",
  ];
  const lines = [
    ...ratedLines(context).filter(({ topic }) => !hidden.has(topic!)),
    ...presenceLines(hass, discovery, checks),
    ...doubtLines(context).filter(({ topic }) => !hidden.has(topic!)),
    ...[...discovery.sockets, ...discovery.switchable].map((id) => socketLine(context, id)),
    ...topics
      .filter((topic) => hidden.has(topic) && hasAny(discovery, topic))
      .map((topic) => hiddenLine(context, topic)),
    ...PAGE_FIELDS.filter(
      (name) =>
        !closed.isField(name) &&
        hidden.has(name) &&
        discovery.fields.fields.some((field) => field.name === name),
    ).map((name) => hiddenLine(context, name)),
    ...(discovery.layout.isActivityHidden && discovery.personal.length > 0
      ? [{ ...hiddenLine(context, "activity"), isPrivate: true }]
      : []),
    ...withoutTopic(context),
    ...fieldLines(context),
    ...roomLines(context),
    ...feedLines(context),
    ...refusedMachineLines(context),
  ];
  const isForUser = ({ isPrivate, owner, subject }: FoundLine): boolean =>
    hass.user?.is_admin === true ||
    isMe(hass, owner) ||
    !(
      isPrivate ||
      (subject?.thing && isUnnamed(hass, discovery, subject.thing.id)) ||
      subject?.ids.some((id) => isOnUnnamed(hass, discovery, id))
    );
  const groups: FoundGroup[] = [
    "suggested",
    "rooms",
    "shown",
    "unsure",
    "feeds",
    "sockets",
    "left_out",
  ];
  const rank = ({ group, topic, place }: FoundLine): number =>
    groups.indexOf(group) * 100 +
    (group === "shown" ? places.indexOf(place) * 10 + topics.indexOf(topic!) : 0);
  return lines
    .filter(isForUser)
    .map((line) =>
      line.group === "shown" && !line.place && line.topic
        ? { ...line, place: placeOf(discovery, line.topic, line.subject?.thing) }
        : line,
    )
    .sort((a, b) => rank(a) - rank(b))
    .map((line) =>
      line.subject ? { ...line, before: stateOf(hass, config, discovery, line.subject) } : line,
    );
}

/** What the lines are made of. */
export interface Context {
  hass: HomeAssistant;
  config: FullHouseConfig;
  discovery: Discovery;
  index: Index;
  chosen: ReadonlySet<string>;
  closed: Closed;
  offered: Map<string, string>;
  now: Date;
}

const unique = (texts: string[]): string[] => [...new Set(texts)];
const join = (texts: (string | undefined | false)[]): string => texts.filter(Boolean).join(" · ");

/** One line per device, unless the user can tell its parts apart. */
function ratedLines(context: Context): FoundLine[] {
  const { discovery, index } = context;
  const devices = new Map<string, Rated[]>();
  const lines: FoundLine[] = [];
  for (const item of discovery.recognised.flatMap((entry) => splitAnswered(context, entry))) {
    const question = questionOf(context, item);
    if (question) {
      lines.push(questionLine(context, item, question));
      continue;
    }
    const { ability, thing, entities, isShown } = item;
    const topic = topicOf(ability);
    const own = topic === "today" ? entities[0] : "";
    const isTaken = !isShown && index.leftWhole.has(thing.id) && goesWithDevice(item);
    const key = [topic, thing.id, own, isShown, isTaken || leftReason(context, item)].join(" ");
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

/** Whether something is left out with its device, see `rate`. */
const goesWithDevice = ({ ability }: Rated): boolean => isMain({ ability }) || ability === "wears";

/** Whether an ability stands for its device. */
const isMain = ({ ability }: Pick<Rated, "ability">): boolean =>
  ability === "program" || ability === "cleans";

/** An answered part keeps a line of its own. */
const isPartLeftOut = ({ parts, reasons }: Rated): boolean =>
  reasons.includes("left_out") && (parts ?? []).some(({ isAnswered }) => !isAnswered);

/** The question that a decision of the user has answered, as far as it can still be seen. */
function questionOf(
  { index, discovery }: Context,
  { ability, parts, program, thing }: Rated,
): Question | undefined {
  // A machine that was left out together with its parts is one line with them.
  if (ability === "program")
    return program ||
      discovery.recognised.some((item) => item.thing === thing && isPartLeftOut(item))
      ? undefined
      : "is_program";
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

/** No choice could bring it back. */
const isTodayGone = ({ layout }: Discovery, { ability }: Rated): boolean =>
  layout.isTodayGone === true && topicOf(ability) === "today";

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
  if (isTodayGone(discovery, item)) return "today_gone";
  if (item.isShown) return isMissingInToday(discovery, item) ? "default_list" : undefined;
  return order.find((reason) => (item.reasons as string[]).includes(reason));
}

/** What of it is only shown because the user says so, see `understand` and `rate`. */
function needWord({ ability, asked, entities, parts, points, program }: Rated): string[] {
  if (asked) return program ? [program.state] : entities;
  const answered = (parts ?? []).filter(({ isAnswered }) => isAnswered);
  if (answered.length > 0) return answered.map(({ sensor }) => sensor);
  return ability !== "danger" && points < SHOWN_FROM ? entities.slice(0, 1) : [];
}

/**
 * The parts of a machine that only the user made one. Left out, it is no machine any more, so its
 * parts do not go with it by themselves.
 */
const partsAlong = ({ recognised }: Discovery, { asked, program, thing }: Rated): Rated[] =>
  asked && program
    ? recognised.filter((item) => item.thing === thing && item.isShown && item.ability === "wears")
    : [];

function deviceLine(context: Context, items: Rated[]): FoundLine {
  const { hass, discovery, chosen } = context;
  // The main ability first: it stands for the device.
  const [main, ...others] = [...items].sort((a, b) => Number(isMain(b)) - Number(isMain(a)));
  const { thing, ability } = main!;
  const topic = topicOf(ability);
  const along = partsAlong(discovery, main!);
  const lead = main!.program?.state ?? main!.entities[0]!;
  const isShown = main!.isShown && !isMissingInToday(discovery, main!);
  const isGone = isTodayGone(discovery, main!);
  const reason = leftReason(context, main!);
  const whole = isWhole(main!);
  // A part that was left out before its device would else come back with it.
  const meant = whole && !main!.isShown ? items.filter(({ parts }) => !parts) : items;
  const ids = unique([...meant, ...along].flatMap(({ entities }) => entities));
  // What is left out as a whole says no more than what it is.
  const told = whole && !isShown ? [main!] : [main!, ...others];
  const what = unique(told.map((item) => abilityText(hass, item)));
  const isChosen = ids.some((id) => chosen.has(id));
  const why = isShown
    ? isChosen && t(hass, "found_chosen")
    : reason && reasonText(hass, context.config, reason);
  // Which calendars that concerns is only known when their events arrive. A chosen one keeps all.
  const note = isShown && ability === "events" && !isChosen && t(hass, "found_counting");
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
      ...unique(told.map((item) => withParts(hass, item))),
      isShown && areaOf(context, thing, lead),
      note,
      why,
    ]),
    icon: abilityIcon(ability, lead),
    kind: [topic, isShown, ...items.map((item) => item.ability), reason, note].join(" "),
    things: THINGS[ability],
    shared: join([...what, note, !isShown && why]),
    // Said here as well, because a line without a subject no longer knows its device.
    isPrivate: isUnnamed(hass, discovery, thing.id),
    subject: isGone
      ? undefined
      : {
          type: "device",
          thing,
          ids,
          leads: unique([lead, ...[...meant, ...along].flatMap(needWord)]),
          // The parts of a real machine go with it, see `rate`.
          leave: whole
            ? unique([
                lead,
                ...[...others.filter(({ ability }) => ability !== "wears"), ...along].flatMap(
                  ({ entities }) => entities,
                ),
              ])
            : ids,
        },
  };
}

/** Names the parts, so that a device of which only one was left out can be told apart. */
function withParts(hass: HomeAssistant, item: Rated): string {
  const text = abilityText(hass, item);
  if (!item.parts) return text;
  const names = distinctParts(hass, item.parts).map(({ sensor }) => nameOnDevice(hass, sensor));
  return `${text}: ${firstOf(hass, names, "parts_and_more")}`;
}

function doubtLines({ hass, discovery, index }: Context): FoundLine[] {
  return discovery.doubts
    .filter(({ thing, question }) => question !== "left_or_used" || !index.leftWhole.has(thing.id))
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
  const machine = config.topics?.machines?.[id];
  const area = areaIdOf(hass, id, discovery.assumedAreas);
  return {
    key: `socket ${id}`,
    group: "sockets",
    name: friendlyName(hass.states[id], id),
    text: join([shared, machine && t(hass, MACHINE_NAMES[machine]), roomName(hass, config, area)]),
    icon: machine ? MACHINE_ICONS[machine] : SOCKET_ICON,
    kind: `socket ${hasSwitch}`,
    things: "found_socket_list",
    shared,
    subject: { type: "socket", ids: [id], leads: [id], leave: [id] },
  };
}

const hasAny = ({ recognised, doubts }: Discovery, topic: TopicName): boolean =>
  recognised.some(({ ability }) => topicOf(ability) === topic) ||
  doubts.some(({ question }) => topicOf(ASKED_ABILITY[question]) === topic);

function hiddenLine({ hass, config }: Context, topic: TopicName | NamedTopic): FoundLine {
  const text = t(hass, "found_topic_hidden");
  return {
    key: `hidden ${topic}`,
    group: "left_out",
    name:
      isPageField(topic) || topic === "activity"
        ? nameOfTopic(hass, config, topic)
        : placeName(hass, config, topic),
    text,
    icon: "mdi:eye-off-outline",
    kind: `hidden ${topic}`,
    things: "found_devices",
    shared: text,
  };
}

/** What the user wants to see in vain. An entity that does not exist has nothing to say here. */
function withoutTopic({ hass, config, discovery, index, chosen, closed }: Context): FoundLine[] {
  const hidden = entityIdSet(config.hide);
  const text = t(hass, "found_no_topic");
  return [...chosen]
    .filter(
      (id) =>
        hass.states[id] &&
        !hidden.has(id) &&
        !isBrowser(hass, id) &&
        !closed.isEntity(id) &&
        !index.rated.has(id) &&
        !index.doubts.has(id) &&
        !discovery.people.includes(id) &&
        !discovery.presence.asked.includes(id) &&
        !discovery.presence.companions.some((companion) => companion.id === id),
    )
    .map((id) => ({
      key: `none ${id}`,
      group: "left_out",
      name: friendlyName(hass.states[id], id),
      text,
      icon: "mdi:help-circle-outline",
      kind: "none",
      things: "found_entities",
      shared: text,
      isPrivate: isOnUnnamed(hass, discovery, id),
    }));
}

/** Where the dashboard builds itself without any topic, what was found stays where it is, which has to be said. */
export const isAlone = ({ layout }: Discovery, lines: FoundLine[]): boolean =>
  layout.tiles.length === 0 &&
  lines.some(
    ({ group, topic }) => group === "shown" && (topic === "household" || topic === "security"),
  );
