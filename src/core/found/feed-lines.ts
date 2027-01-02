/** The switches that feed lamps, where no question can make one light of them. */
import { t } from "../i18n";
import { friendlyName } from "../names";
import { relationsOf } from "../relations/store";
import type { Context, FoundLine } from "./lines";
import { isWithheld } from "./private";

/**
 * A pair is two lights, one of each, in one room. Whatever else the past tells of a lamp and its
 * switch is only said: a switch that is no light, one for several lamps, or one without a room.
 */
export function feedLines(context: Context): FoundLine[] {
  const { hass, config, discovery } = context;
  const pairs = config.light_pairs ?? {};
  const paired = new Set(Object.values(pairs));
  const isThere = (id: string): boolean =>
    hass.states[id] !== undefined && !isWithheld(context, id);
  const isOpen = (feeder: string, lamp: string): boolean =>
    isThere(feeder) &&
    isThere(lamp) &&
    // The lamps of a switch that the user keeps apart, and a lamp that is paired, have their answer.
    pairs[feeder] !== false &&
    !paired.has(lamp) &&
    !discovery.pairable.some(({ switchId, lampId }) => switchId === feeder && lampId === lamp);
  return (relationsOf(hass) ?? [])
    .filter(({ relation, a, b, shown }) => relation === "feeds" && shown && isOpen(a, b))
    .map(({ a: switchId, b: lampId }): FoundLine => {
      const text = t(hass, "found_fed_by", {
        device: friendlyName(hass.states[switchId], switchId),
      });
      return {
        key: `feeds ${switchId} ${lampId}`,
        group: "feeds",
        name: friendlyName(hass.states[lampId], lampId),
        text,
        icon: "mdi:power-plug-outline",
        kind: `feeds ${switchId} ${lampId}`,
        things: "found_field_sources",
        shared: text,
        isPrivate: true,
      };
    });
}
