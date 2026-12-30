import type { FullHouseConfig } from "../config";
import { t } from "../i18n";
import type { PairableLights } from "../light-pairs";
import { connectLights, keepLightsApart } from "../light-pairs-edit";
import type { HomeAssistant } from "../types";
import type { Choice, LineState, Subject } from "./choices";

/** No other line is about these lights, so no entity stands for the question. */
export const pairSubject = (pair: PairableLights): Subject => ({
  type: "pair",
  pair,
  ids: [],
  leads: [],
  leave: [],
  isSuggestion: true,
});

/** Whether a lamp and its switch are one light by now. */
export function pairStateOf(
  hass: HomeAssistant,
  { light_pairs = {} }: FullHouseConfig,
  { switchId, lampId }: PairableLights,
): LineState {
  if (!hass.states[switchId] || !hass.states[lampId]) return { is: "settled" };
  if (light_pairs[switchId] === lampId) return { is: "accepted" };
  if (light_pairs[switchId] === false) return { is: "left_out" };
  const taken = Object.entries(light_pairs).flat();
  const isTaken = taken.includes(switchId) || taken.includes(lampId);
  return { is: isTaken ? "settled" : "suggested" };
}

export const pairChoicesOf = (
  { switchId, lampId }: PairableLights,
  { is }: LineState,
): Choice[] => [
  {
    label: "connect",
    isPressed: is === "accepted",
    isDisabled: is === "settled",
    change: (config) => connectLights(config, switchId, lampId),
  },
  {
    label: "keep_apart",
    isPressed: is === "left_out",
    isDisabled: is === "settled",
    change: (config) => keepLightsApart(config, switchId),
  },
];

/** What to say after a choice. */
export function pairText(hass: HomeAssistant, { is }: LineState): string {
  if (is === "settled") return t(hass, "found_settled");
  return t(hass, is === "accepted" ? "found_connected" : "found_apart");
}
