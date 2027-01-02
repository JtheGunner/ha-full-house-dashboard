import { areaIdOf, type AssumedAreas } from "../assumed-rooms";
import { groupMembers } from "../groups";
import { entityIdSet, type FullHouseConfig, type TopicsConfig } from "../config";
import { browsersOf, screenLights, type Home } from "../home-model";
import { pairableIn, type PairableLights } from "../light-pairs";
import { isValveSwitch } from "../press";
import { domainOf } from "../state";
import { relationsOf } from "../relations/store";
import type { HomeAssistant } from "../types";
import { confirmedPlugs, machinesBehind, type MachineBehind } from "./plug-machines";
import {
  understand,
  type AbilityName,
  type Doubt,
  type Found,
  type Question,
  type WearPart,
} from "./abilities";
import { findDates } from "./dates";
import { fieldItemsOf, fieldTilesOf, type FieldItems } from "./field-topics";
import { entitiesOf, findFields, type Fields } from "./fields";
import { takeInventory, type Fact, type Inventory, type Thing } from "./inventory";
import { decide, idsInRooms, topicItems, type Layout, type Tile, type TopicItems } from "./layout";
import { findPresence, sourcesOf, type Presence } from "./people";
import {
  hasPageValues,
  isHiddenValue,
  personalDevicesOf,
  personalIds,
  privateOwnersOf,
  type PrivateOwners,
  type PersonalDevice,
} from "./personal";
import { rate, type Rated } from "./rating";

/** What an integration has beyond that, also by device. */
export interface RestOfPlatform {
  platform: string;
  count: number;
  things: { thing: Thing; count: number }[];
}

export interface Discovery {
  layout: Layout;
  /** As in `Home`. */
  assumedAreas?: AssumedAreas;
  /** What Household and Security know, whether they have a tile or not. */
  items: TopicItems;
  /** The same for the pages of fields of life. */
  fieldItems: FieldItems;
  /** What Security would know if it was not hidden: without it, nothing may claim that all is well. */
  building: Rated[];
  /**
   * Everything that was recognised, also what is not shown. A doubt that the user left out is here
   * with the reason `left_out`, under the ability it could have, without `program` or `parts`.
   */
  recognised: Rated[];
  /** The same without what the user must not see of a device of a person, see `isHiddenValue`. */
  rated: Rated[];
  /** Open questions only. */
  doubts: Doubt[];
  /** Fields of life that sensors speak of, with the choices of the user. */
  fields: Fields;
  /** Devices that tell about one person, whose values only that person sees. */
  personal: PersonalDevice[];
  /** What tells about a person, and whose it is, see `isHiddenValue`. */
  privateOwners: PrivateOwners;
  /** What rooms, topics or the header show. */
  shown: ReadonlySet<string>;
  /**
   * How many entities have neither an ability nor a field that is decided, by integration, the most
   * first.
   */
  rest: RestOfPlatform[];
  /** Switches that probably give a machine its power and must not be switched off by accident. */
  sockets: ReadonlySet<string>;
  /** Those among them that the user wants to switch all the same; `sockets` lacks them. */
  switchable: string[];
  /** Everybody, also whom the user left out. */
  people: string[];
  /** What can tell where they are. */
  presence: Presence;
  /** Plugs with a machine behind them, as their past tells: to be asked about, and answered with no. */
  plugs: { open: MachineBehind[]; refused: MachineBehind[] };
  /** Lamps that a switch in their room probably gives its power, not decided by the user yet. */
  pairable: PairableLights[];
  /** Browsers that show the dashboard and are left out: the player of each, else its first entity. */
  browsers: string[];
}

/** The ability that a doubt is about. */
export const ASKED_ABILITY: Record<Question, AbilityName> = {
  left_or_used: "wears",
  part_of_building: "opens",
  is_program: "program",
};

const discoveries = new WeakMap<Home, Discovery>();

/**
 * Cached per `Home` object, which `homeOf` renews only when registries, entities or the user change:
 * what it knows of a device of a person depends on who looks.
 */
export function discoveryOf(hass: HomeAssistant, config: FullHouseConfig, home: Home): Discovery {
  const cached = discoveries.get(home);
  if (cached) return cached;
  const discovery = discover(hass, config, home);
  discoveries.set(home, discovery);
  return discovery;
}

/** The machines that count, without those the user left out. */
export const machinesOf = ({ rated }: Pick<Discovery, "rated">): Rated[] =>
  rated.filter(({ isShown, program }) => isShown && program);

/** The machine whose state the entity tells. */
export const machineFor = (discovery: Discovery, entityId: string): Rated | undefined =>
  machinesOf(discovery).find(({ program }) => program?.state === entityId);

/** The area of a machine is that of the entity its card stands for. */
export const areaOfMachine = ({
  program,
  thing,
}: Pick<Rated, "program" | "thing">): string | undefined =>
  thing.facts.find(({ id }) => id === program?.state)?.areaId;

/**
 * What the tile of a topic speaks of. The layout can change without a new generation of the
 * dashboard, because entities from YAML are in no registry. The tile and its page are still there
 * then, so it goes on speaking of its topic.
 */
export function tileFor(
  { layout, items }: Pick<Discovery, "layout" | "items">,
  topic: Tile["topic"],
): Tile | undefined {
  const tile = layout.tiles.find((item) => item.topic === topic);
  if (tile) return tile;
  const household = topic === "security" ? [] : items.household;
  const security = topic === "household" ? [] : items.security;
  return household.length + security.length > 0 ? { topic, household, security } : undefined;
}

/** The levels of parts that a device tells, unless the user left them out. */
export const partsOf = ({ rated }: Pick<Discovery, "rated">, thing: Thing): WearPart[] =>
  rated.flatMap((item) => (item.isShown && item.thing === thing ? (item.parts ?? []) : []));

function discover(hass: HomeAssistant, config: FullHouseConfig, home: Home): Discovery {
  const { topics } = config;
  const browsers = browsersOf(hass, topics);
  // As if the user had hidden them, so that nothing here ever counts them.
  const inventory = takeInventory(hass, [...(config.hide ?? []), ...browsers], home.assumedAreas);
  const { found: understood, doubts } = understand(inventory, topics);
  const found = [...understood, ...findDates(hass, inventory)];
  const leftOut = entityIdSet(topics?.leave_out);
  const dismissed = doubts
    .filter(({ entity }) => leftOut.has(entity))
    .map(({ thing, entity, question }) => ({
      ability: ASKED_ABILITY[question],
      thing,
      entities: [entity],
      asked: question,
    }));
  const switchable = entityIdSet(topics?.switchable);
  // Rated apart, so that a machine that is none does not take the parts of its device along.
  const recognised = [...rate(found, inventory, topics), ...rate(dismissed, inventory, topics)];
  const near = socketsOf(hass, inventory, recognised, topics);
  // A valve asks before it opens and closes at once, the other way round than a socket. A group that
  // the user called one has a machine as well.
  const isValveItself = (id: string): boolean =>
    groupMembers(hass, id) === undefined && isValveSwitch(hass, id);
  const direct = [...new Set([...near, ...confirmedPlugs(config)])].filter(
    (id) => !isValveItself(id),
  );
  const guarded = direct.filter((id) => !switchable.has(id));
  const visible = new Set(inventory.things.flatMap(({ facts }) => facts.map(({ id }) => id)));
  const sockets = [...direct, ...groupsWith(hass, inventory, guarded)].filter((id) =>
    visible.has(id),
  );
  const presence = findPresence(hass, inventory, topics);
  const { household, security } = topicItems(recognised);
  const shown = new Set([
    ...idsInRooms(home),
    ...[...household, ...security].flatMap(({ entities }) => entities),
    ...(home.weather ? [home.weather] : []),
  ]);
  const fields = findFields({ inventory, found, doubts, shown, topics });
  const fieldItems = fieldItemsOf(inventory, fields, topics);
  const isActivityHidden = topics?.hide?.includes("activity") === true;
  const personal = personalDevicesOf(hass, inventory, fields, topics);
  const privateOwners = privateOwnersOf(hass, inventory, fields, topics);
  const rated = seenOf(recognised, (id) => !isHiddenValue(hass, { privateOwners }, id));
  // What is hidden or of a person by now tells nothing any more, and is not asked about.
  const isOpen = (id: string): boolean =>
    visible.has(id) &&
    !privateOwners.all.has(id) &&
    !privateOwners.all.has(hass.entities[id]?.device_id ?? id);
  const relations = relationsOf(hass)?.filter(
    // Behind a plug is a kind of machine, and no entity.
    ({ relation, a, b }) => isOpen(a) && (relation === "machine" || isOpen(b)),
  );
  // What is protected anyway, or has its switch by choice, needs no answer.
  const behind = machinesBehind(hass, relations).filter(
    ({ switchId }) =>
      isOpen(switchId) &&
      !near.includes(switchId) &&
      !isValveItself(switchId) &&
      !switchable.has(switchId),
  );
  const answerOf = ({ switchId }: MachineBehind) => topics?.machines?.[switchId];
  return {
    layout: {
      ...decide(rated, {
        inventory,
        home,
        screens: screenLights(hass),
        topics,
        rooms: config.rooms,
      }),
      fieldTiles: fieldTilesOf(fieldItems),
      companions: presence.companions.filter(({ isShown }) => isShown).map(({ id }) => id),
      hasActivity: !isActivityHidden && hasActivity(personal),
      ...(isActivityHidden && { isActivityHidden }),
    },
    items: topicItems(rated, topics),
    ...(home.assumedAreas && { assumedAreas: home.assumedAreas }),
    fieldItems,
    building: topicItems(rated).security,
    recognised,
    rated,
    doubts: doubts.filter(({ entity }) => !leftOut.has(entity)),
    fields,
    personal,
    privateOwners,
    shown,
    rest: restOf(inventory, found, doubts, presence, fields, personal),
    sockets: new Set(sockets.filter((id) => !switchable.has(id))),
    switchable: sockets.filter((id) => switchable.has(id)),
    people: found.filter(({ ability }) => ability === "person").flatMap(({ entities }) => entities),
    presence,
    plugs: {
      open: behind.filter((plug) => answerOf(plug) === undefined),
      refused: behind.filter((plug) => answerOf(plug) === false),
    },
    pairable: pairableIn(hass, config, home.rooms, relations),
    browsers: nameBrowsers(hass, browsers, entityIdSet(config.hide)),
  };
}

/** What the user may see of everything that was recognised. */
const seenOf = (rated: Rated[], isSeen: (id: string) => boolean): Rated[] =>
  rated.flatMap((item) => {
    if (item.entities.every(isSeen)) return [item];
    const entities = item.entities.filter(isSeen);
    const isGone = item.program?.state !== undefined && !isSeen(item.program.state);
    if (entities.length === 0 || isGone) return [];
    const parts = item.parts?.filter(({ sensor }) => isSeen(sensor));
    return [{ ...item, entities, ...(parts && { parts }) }];
  });

/** Whether the page Activity has something to show to anybody. */
export const hasActivity = (personal: PersonalDevice[]): boolean =>
  personal.some((device) => device.owner !== undefined && hasPageValues(device));

/** One entity for each browser. What is hidden anyway is not worth a word. */
function nameBrowsers(
  hass: HomeAssistant,
  browsers: ReadonlySet<string>,
  hidden: ReadonlySet<string>,
): string[] {
  const named = new Map<string, string>();
  for (const id of browsers) {
    const entry = hass.entities[id]!;
    if (entry.hidden || hidden.has(id) || !hass.states[id]) continue;
    const device = entry.device_id ?? id;
    const known = named.get(device);
    const isBetter = domainOf(id) === "media_player" && domainOf(known ?? "") !== "media_player";
    if (known === undefined || isBetter) named.set(device, id);
  }
  return [...named.values()];
}

function restOf(
  { things }: Inventory,
  found: Found[],
  doubts: Doubt[],
  { persons, asked, dismissed, companions }: Presence,
  { fields }: Fields,
  personal: PersonalDevice[],
): Discovery["rest"] {
  const known = new Set([
    ...found.flatMap(({ entities }) => entities),
    ...doubts.map(({ entity }) => entity),
    ...persons.flatMap(sourcesOf),
    ...asked,
    ...dismissed,
    ...companions.map(({ id }) => id),
    // An open field may be no question at the moment, and then nothing else on the page has it.
    ...fields
      .filter(({ status }) => status !== "open")
      .flatMap(({ sources }) => sources.flatMap(entitiesOf)),
    ...personal.flatMap(personalIds),
  ]);
  // The same is true for a device of which nobody knows yet whose it is.
  for (const device of personal)
    if (device.owner === undefined) for (const id of personalIds(device)) known.delete(id);
  const platforms = new Map<string, Map<Thing, number>>();
  for (const thing of things)
    for (const { id, platform } of thing.facts) {
      if (known.has(id)) continue;
      const counts = platforms.get(platform) ?? new Map<Thing, number>();
      platforms.set(platform, counts.set(thing, (counts.get(thing) ?? 0) + 1));
    }
  return [...platforms]
    .map(([platform, counts]) => ({
      platform,
      count: [...counts.values()].reduce((sum, count) => sum + count, 0),
      things: [...counts].map(([thing, count]) => ({ thing, count })),
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * The switches that may cut a running program off. A machine that measures its own power has one of
 * its own. Nothing in Home Assistant connects any other socket with its machine. So every socket that
 * measures power counts that is in the area of a machine, and every one while the area of either is
 * not known.
 *
 * Hiding something never takes the protection away: a machine runs, and a socket gives it its power,
 * whether their sensors are shown or not. Hidden switches are in the result, because a visible group
 * can switch them.
 *
 * Only the areas of Home Assistant count: an assumed one may be wrong.
 */
function socketsOf(
  hass: HomeAssistant,
  inventory: Inventory,
  rated: Rated[],
  topics?: TopicsConfig,
): string[] {
  const { things, withHidden } = inventory;
  // Also those that the user left out: they run as before.
  const machines = [...rated, ...understand({ ...inventory, things: withHidden }, topics).found]
    .filter(({ program }) => program)
    // The entity of a machine can have another area than its device.
    .map(({ thing, program }) => {
      const ofThing =
        hass.devices[thing.id]?.area_id ??
        thing.facts.map(({ id }) => areaIdOf(hass, id)).find(Boolean);
      return { id: thing.id, areas: [ofThing, areaIdOf(hass, program!.state) ?? ofThing] };
    });
  if (machines.length === 0) return [];
  const machineIds = new Set(machines.map(({ id }) => id));
  const areas = new Set(machines.flatMap((machine) => machine.areas));
  const isNear = (areaId: string | undefined): boolean =>
    areaId === undefined || areas.has(undefined) || areas.has(areaId);
  const visible = new Map(things.map((thing) => [thing.id, thing]));
  const complete = new Map(withHidden.map((thing) => [thing.id, thing]));
  const all = [
    ...things.map((thing) => complete.get(thing.id) ?? thing),
    ...withHidden.filter(({ id }) => !visible.has(id)),
  ];
  return all.flatMap(({ id, facts }) => {
    const isMachine = machineIds.has(id);
    // The switch of the machine itself ends its program, whether it measures power or not.
    if (!facts.some(isPower))
      return isMachine ? facts.filter(isPowerSwitch).map((fact) => fact.id) : [];
    if (!isMachine && visible.get(id)?.facts.some(isConsumer)) return [];
    return facts
      .filter(({ domain, category }) => domain === "switch" && !category)
      .filter((fact) => isMachine || isNear(areaIdOf(hass, fact.id)))
      .map((fact) => fact.id);
  });
}

const isPowerSwitch = ({ id, domain, category, key }: Fact): boolean =>
  domain === "switch" && !category && /(^|_)power$/.test(key || id);

/** The groups of switches that switch one of these, also through another group. */
function groupsWith(hass: HomeAssistant, { things }: Inventory, sockets: string[]): string[] {
  if (sockets.length === 0) return [];
  const known = new Set(sockets);
  const switchesOne = (id: string, seen: ReadonlySet<string> = new Set()): boolean => {
    const members = groupMembers(hass, id);
    if (!members || seen.has(id)) return false;
    const path = new Set([...seen, id]);
    return members.some((member) => known.has(member) || switchesOne(member, path));
  };
  return things
    .flatMap(({ facts }) => facts)
    .filter(({ id, domain }) => domain === "switch" && !known.has(id) && switchesOne(id))
    .map(({ id }) => id);
}

/**
 * Kinds of devices that only use power. A light, a fan, a cover or a lock says less: a socket can
 * have a night light, and Home Assistant can show one channel of a relay as any of them.
 */
const CONSUMER_DOMAINS = [
  "climate",
  "media_player",
  "vacuum",
  "lawn_mower",
  "humidifier",
  "camera",
];
const isConsumer = ({ domain, category }: Fact): boolean =>
  !category && CONSUMER_DOMAINS.includes(domain);
const isPower = ({ domain, deviceClass }: Fact): boolean =>
  domain === "sensor" && deviceClass === "power";
