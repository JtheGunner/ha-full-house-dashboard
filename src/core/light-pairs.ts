import { areaIdOf, type AssumedAreas } from "./assumed-rooms";
import { groupMembers } from "./groups";
import type { FullHouseConfig } from "./config";
import type { Home, Room } from "./home-model";
import {
  chooseLampValues,
  chosenFor,
  forgetLampValues,
  isAway,
  isStarting,
  type LampValues,
} from "./lamp-values";
import type { Relation } from "./relations/types";
import { canDim } from "./state";
import type { HassEntityState, HomeAssistant } from "./types";

/**
 * Lamps by the smart switches that give them their power. Such a pair is one light: it has the id of
 * the switch and the name of the lamp.
 */
export type LightPairs = Record<string, string>;
export type WithPairs = Pick<Home, "lightPairs">;

/** The pairs that count now; one with a hidden or missing part rests until that part is back. */
export function activePairs(
  hass: HomeAssistant,
  config: Pick<FullHouseConfig, "light_pairs">,
  isShown: (id: string) => boolean,
): LightPairs {
  const pairs = Object.entries(config.light_pairs ?? {}).filter(
    (pair): pair is [string, string] =>
      typeof pair[1] === "string" &&
      isShown(pair[0]) &&
      isShown(pair[1]) &&
      canShareRoom(hass, pair[0], pair[1]),
  );
  return Object.fromEntries(pairs);
}

/** Whether two lights can be one: not while Home Assistant has them in different areas. */
export function canShareRoom(hass: HomeAssistant, first: string, second: string): boolean {
  const [one, other] = [areaIdOf(hass, first), areaIdOf(hass, second)];
  return !one || !other || one === other;
}

/**
 * A pair is in one room. A part without an area of its own takes that of the other part, else one
 * that is assumed for either, that of the switch first.
 */
export function sharedAreas(
  hass: HomeAssistant,
  pairs: LightPairs,
  assumed: AssumedAreas,
): AssumedAreas {
  return Object.fromEntries(
    Object.entries(pairs).flatMap(([switchId, lampId]) => {
      const area =
        areaIdOf(hass, switchId) ??
        areaIdOf(hass, lampId) ??
        areaIdOf(hass, switchId, assumed) ??
        areaIdOf(hass, lampId, assumed);
      if (!area) return [];
      return [switchId, lampId]
        .filter((id) => !areaIdOf(hass, id))
        .map((id): [string, string] => [id, area]);
    }),
  );
}

/** The id under which an entity is shown: a lamp is part of the light of its switch. */
export const shownId = ({ lightPairs }: WithPairs, id: string): string =>
  Object.keys(lightPairs).find((switchId) => lightPairs[switchId] === id) ?? id;

/** The entity and, for a pair, both parts: first the switch, then the lamp. */
export function partsOfLight(home: WithPairs, id: string): [string, string?] {
  const switchId = shownId(home, id);
  const lampId = home.lightPairs[switchId];
  return lampId ? [switchId, lampId] : [id];
}

/** Without the second part of a pair, for lists that the user has made. */
export function withoutDoubles<T extends string | { entity: string }>(
  home: WithPairs,
  items: T[],
): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const [shown, lamp] = partsOfLight(home, typeof item === "string" ? item : item.entity);
    if (!lamp) return true;
    const isNew = !seen.has(shown);
    seen.add(shown);
    return isNew;
  });
}

/** The state of an entity as it is shown. For a pair, that of the switch with what the lamp adds. */
export interface ShownState extends HassEntityState {
  /** The lamp of a pair, and whether it answers; "awaited" while it may still be starting. */
  lamp?: { id: string; is: "there" | "awaited" | "away" };
  /** What the user has chosen and the lamp has not taken over yet. */
  chosen?: LampValues;
}

/** What only a lamp that is on has. */
const LIT_ATTRIBUTES = new Set([
  "brightness",
  "color_mode",
  "color_temp",
  "color_temp_kelvin",
  "effect",
  "hs_color",
  "rgb_color",
  "rgbw_color",
  "rgbww_color",
  "xy_color",
]);

/** What was chosen, as the attributes of a lamp that has taken it over. */
function attributesOf({ brightness_pct, color_temp_kelvin, hs_color }: LampValues): object {
  const isColor = color_temp_kelvin !== undefined || hs_color !== undefined;
  return {
    ...(brightness_pct !== undefined && { brightness: (brightness_pct / 100) * 255 }),
    ...(isColor && {
      color_mode: hs_color ? "hs" : "color_temp",
      color_temp_kelvin,
      hs_color,
      // Only the lamp knows how it mixes the colour.
      rgb_color: undefined,
    }),
  };
}

/** The state of an entity as it is shown; both ids of a pair give the same. */
export function shownState(
  hass: HomeAssistant,
  home: WithPairs,
  id: string,
): ShownState | undefined {
  const [switchId, lampId] = partsOfLight(home, id);
  const switched = hass.states[switchId];
  const lamp = lampId ? hass.states[lampId] : undefined;
  if (!lampId || !switched || !lamp) return switched;
  const isOn = switched.state === "on" && lamp.state !== "off";
  const chosen = chosenFor(hass, lampId);
  const own = Object.entries(switched.attributes).filter(([name]) => !LIT_ATTRIBUTES.has(name));
  const reported = Object.entries(lamp.attributes).filter(
    ([name]) => isOn || !LIT_ATTRIBUTES.has(name),
  );
  return {
    ...switched,
    state: switched.state === "on" && !isOn ? "off" : switched.state,
    attributes: {
      ...Object.fromEntries([...own, ...reported]),
      friendly_name: lamp.attributes.friendly_name || lampId,
      ...attributesOf(chosen),
    },
    lamp: {
      id: lampId,
      is: !isAway(lamp) ? "there" : isStarting(switched) ? "awaited" : "away",
    },
    chosen,
  };
}

/**
 * What has to be switched: always the switch. A lamp that was turned off on its own, such as by
 * voice, would stay dark with power alone.
 */
export function switchedParts(
  hass: HomeAssistant,
  { entity_id, lamp }: ShownState,
  on: boolean,
): string[] {
  const isDark = on && lamp && hass.states[lamp.id]?.state === "off";
  return isDark ? [entity_id, lamp.id] : [entity_id];
}

/** Switches a pair. */
export function switchPair(hass: HomeAssistant, state: ShownState, on: boolean): void {
  if (!on && state.lamp) forgetLampValues([state.lamp.id]);
  for (const entity_id of switchedParts(hass, state, on))
    void hass.callService("light", on ? "turn_on" : "turn_off", { entity_id });
}

/** Switches off a list of lights; what waits for their lamps is not sent any more. */
export function switchAllOff(hass: HomeAssistant, home: WithPairs, ids: string[]): void {
  forgetLampValues(ids.flatMap((id) => home.lightPairs[id] ?? []));
  void hass.callService("light", "turn_off", { entity_id: ids });
}

/** Changes brightness or colour, which also turns the light on. */
export function adjustLight(hass: HomeAssistant, state: ShownState, data: LampValues): void {
  const { entity_id, lamp } = state;
  if (!lamp) {
    void hass.callService("light", "turn_on", { entity_id, ...data });
    return;
  }
  if (state.state !== "on") void hass.callService("light", "turn_on", { entity_id });
  chooseLampValues(hass, { switchId: entity_id, lampId: lamp.id }, data);
}

/** A switch and a lamp that are probably one light. */
export interface PairableLights {
  roomId: string;
  switchId: string;
  lampId: string;
  /** Whether the past of both says so, and not only that there are no others in the room. */
  isFromPast?: true;
}

function isSwitchOnly(state: HassEntityState | undefined): boolean {
  const modes = state?.attributes.supported_color_modes;
  return Array.isArray(modes) && modes.length > 0 && modes.every((mode) => mode === "onoff");
}

/**
 * What the past says: with this switch the lamp vanished and returned. A switch that feeds several
 * lamps makes no pair, because a pair has one lamp.
 */
function feedersOf(relations: readonly Relation[]): { switchId: string; lampId: string }[] {
  const feeds = relations.filter(({ relation, shown }) => relation === "feeds" && shown);
  return feeds
    .filter(({ a }) => feeds.filter((other) => other.a === a).length === 1)
    .map(({ a, b }) => ({ switchId: a, lampId: b }));
}

/**
 * Pairs that the past of the lights tells. In the other rooms, those with exactly one light that only switches and exactly one lamp that does more, on different
 * devices. With more of either, nothing would tell which belong together.
 */
export function pairableIn(
  hass: HomeAssistant,
  config: Pick<FullHouseConfig, "light_pairs">,
  rooms: Pick<Room, "id" | "lights" | "lightMembers">[],
  relations: readonly Relation[] = [],
): PairableLights[] {
  const settled = new Set<string | false>(Object.entries(config.light_pairs ?? {}).flat());
  const isGroup = (id: string): boolean =>
    groupMembers(hass, id) !== undefined || hass.entities[id]?.platform === "group";
  const feeders = feedersOf(relations);
  // Where the past knows the switch of a lamp, or the lamp of a switch, nothing is guessed.
  const known = new Set(
    relations
      .filter(({ relation, shown }) => relation === "feeds" && shown)
      .flatMap(({ a, b }) => [a, b]),
  );
  return rooms.flatMap(({ id: roomId, lights, lightMembers }): PairableLights[] => {
    const all = new Set([...lights, ...Object.values(lightMembers).flat()]);
    const open = [...all].filter((id) => !settled.has(id) && !isGroup(id));
    const told = feeders.filter(
      ({ switchId, lampId }) =>
        open.includes(switchId) && open.includes(lampId) && isSwitchOnly(hass.states[switchId]),
    );
    if (told.length > 0) return told.map((pair) => ({ roomId, ...pair, isFromPast: true }));
    const [switchId, ...otherSwitches] = open.filter((id) => isSwitchOnly(hass.states[id]));
    const [lampId, ...otherLamps] = open.filter((id) => canDim(hass.states[id]));
    if (!switchId || !lampId || otherSwitches.length > 0 || otherLamps.length > 0) return [];
    if (known.has(switchId) || known.has(lampId)) return [];
    const device = hass.entities[switchId]?.device_id;
    const other = hass.entities[lampId]?.device_id;
    return device && other && device !== other ? [{ roomId, switchId, lampId }] : [];
  });
}
