import type { Subject } from "./types.ts";

/**
 * A dashboard of our cards as somebody arranges it by hand. The one that builds itself leaves most taps
 * to our own code; these are run by Home Assistant, which gets them with the event `hass-action`.
 */
export const HAND_MADE: NonNullable<Subject["handMade"]> = {
  full_house: {
    moment: {
      enabled: true,
      height: "large",
      // A card of Home Assistant inside ours, whose details open our popup.
      otherwise: {
        cards: [
          {
            type: "tile",
            entity: "light.living_bulb_2",
            tap_action: { action: "toggle" },
            hold_action: { action: "more-info" },
          },
        ],
      },
    },
  },
  views: [
    {
      title: "By hand",
      cards: [
        {
          type: "custom:fh-entity-card",
          entity: "light.kitchen_counter",
          tap_action: { action: "toggle" },
        },
        {
          type: "custom:fh-room-card",
          room: "schlafzimmer",
          tap_action: { action: "navigate", navigation_path: "/profile" },
          buttons: [
            { entity: "light.bedroom_ceiling", tap_action: { action: "toggle" } },
            { entity: "fan.bedroom_fan", tap_action: { action: "more-info" } },
          ],
        },
        {
          type: "custom:fh-entity-card",
          entity: "sensor.living_temperature",
          tap_action: {
            action: "perform-action",
            perform_action: "light.turn_on",
            target: { entity_id: "light.entrance_lamp" },
          },
        },
        {
          type: "custom:fh-entity-card",
          entity: "cover.living_curtain",
          hide_control: true,
          tap_action: { action: "more-info" },
        },
        { type: "custom:fh-moment-card" },
      ],
    },
  ],
};
