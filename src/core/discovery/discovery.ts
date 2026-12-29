import { entityIdSet, type FullHouseConfig, type TopicsConfig } from "../config";
import { LEADING_DOMAINS, screenLights, type Home } from "../home-model";
import type { HomeAssistant } from "../types";
import {
  understand,
  type AbilityName,
  type Doubt,
  type Found,
  type Question,
  type WearPart,
} from "./abilities";
import { takeInventory, type Fact, type Inventory, type Thing } from "./inventory";
import { decide, topicItems, type Layout, type Tile, type TopicItems } from "./layout";
import { rate, type Rated } from "./rating";

export interface Discovery {
  layout: Layout;
  /** What Household and Security know, whether they have a tile or not. */
  items: TopicItems;
  /**
   * Everything that was recognised, also what is not shown. A doubt that the user left out is here
   * with the reason `left_out`, under the ability it could have, without `program` or `parts`.
   */
  rated: Rated[];
  /** Open questions only. */
  doubts: Doubt[];
  /** How many entities have no ability, by integration, the most first. */
  rest: { platform: string; count: number }[];
  /** Switches that probably give a machine its power and must not be switched off by accident. */
  sockets: ReadonlySet<string>;
}

/** The ability that a doubt is about. */
const ASKED_ABILITY: Record<Question, AbilityName> = {
  left_or_used: "wears",
  part_of_building: "opens",
  is_program: "program",
};

const discoveries = new WeakMap<Home, Discovery>();

/** Cached per `Home` object, which `homeOf` renews only when registries or entities change. */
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
export const areaOfMachine = ({ program, thing }: Rated): string | undefined =>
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

/** The parts of a device that wear out, unless the user left them out. */
export const partsOf = ({ rated }: Pick<Discovery, "rated">, thing: Thing): WearPart[] =>
  rated.flatMap((item) => (item.isShown && item.thing === thing ? (item.parts ?? []) : []));

function discover(hass: HomeAssistant, config: FullHouseConfig, home: Home): Discovery {
  const { topics } = config;
  const inventory = takeInventory(hass, config.hide);
  const { found, doubts } = understand(inventory, topics);
  const leftOut = entityIdSet(topics?.leave_out);
  const dismissed = doubts
    .filter(({ entity }) => leftOut.has(entity))
    .map(({ thing, entity, question }) => ({
      ability: ASKED_ABILITY[question],
      thing,
      entities: [entity],
    }));
  // Rated apart, so that a machine that is none does not take the parts of its device along.
  const rated = [...rate(found, inventory, topics), ...rate(dismissed, inventory, topics)];
  return {
    layout: decide(rated, {
      inventory,
      home,
      screens: screenLights(hass),
      topics,
      rooms: config.rooms,
    }),
    items: topicItems(rated, topics),
    rated,
    doubts: doubts.filter(({ entity }) => !leftOut.has(entity)),
    rest: restOf(inventory, found, doubts),
    sockets: socketsOf(inventory, rated, topics),
  };
}

function restOf({ things }: Inventory, found: Found[], doubts: Doubt[]): Discovery["rest"] {
  const known = new Set([
    ...found.flatMap(({ entities }) => entities),
    ...doubts.map(({ entity }) => entity),
  ]);
  const counts = new Map<string, number>();
  for (const { facts } of things)
    for (const { id, platform } of facts)
      if (!known.has(id)) counts.set(platform, (counts.get(platform) ?? 0) + 1);
  return [...counts]
    .map(([platform, count]) => ({ platform, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Nothing in Home Assistant connects a socket with its machine. So every socket that measures power
 * counts where a machine is: in the same area, or without an area like the machine.
 */
function socketsOf({ things }: Inventory, rated: Rated[], topics?: TopicsConfig): Set<string> {
  const areas = new Set(machinesOf({ rated }).map(({ thing }) => thing.areaId));
  // Also one that the user left out has a switch of its own, not a socket.
  const machines = rated.filter(({ program }) => program).map(({ thing }) => thing);
  const switchable = entityIdSet(topics?.switchable);
  const isSocket = (facts: Fact[]): boolean =>
    facts.some(({ domain, deviceClass }) => domain === "sensor" && deviceClass === "power") &&
    !facts.some(({ domain }) => LEADING_DOMAINS.includes(domain));
  return new Set(
    things
      .filter((thing) => !machines.includes(thing) && isSocket(thing.facts))
      .flatMap(({ facts }) => facts)
      .filter(
        ({ id, domain, category, areaId }) =>
          domain === "switch" && !category && areas.has(areaId) && !switchable.has(id),
      )
      .map(({ id }) => id),
  );
}
