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
  const settled = new Set<string | false>(Object.entries(config.light_pairs ?? {}).flat());
  const asked = new Set(discovery.pairable.flatMap(({ switchId, lampId }) => [switchId, lampId]));
  const isOpen = (id: string): boolean =>
    hass.states[id] !== undefined && !settled.has(id) && !asked.has(id) && !isWithheld(context, id);
  return (relationsOf(hass) ?? [])
    .filter(({ relation, a, b, shown }) => relation === "feeds" && shown && isOpen(a) && isOpen(b))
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
