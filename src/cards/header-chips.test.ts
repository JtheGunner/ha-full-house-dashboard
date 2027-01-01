import type { LitElement } from "lit";
import { afterEach, expect, it } from "vitest";
import { findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import type { HomeAssistant } from "../core/types";

type Card = LitElement & { hass: HomeAssistant | undefined };

afterEach(() => document.body.replaceChildren());

it("makes no chip another one when one comes before it", async () => {
  const hass = topicHass(
    [
      { id: "light.lamp", state: "on", area: "kitchen" },
      {
        id: "binary_sensor.leak",
        state: "off",
        area: "kitchen",
        attributes: { device_class: "moisture" },
      },
    ],
    { kitchen: "Kitchen" },
  );
  const element = await mount<Card>("fh-header-card", {
    hass,
    config: { type: "", hide_chips: ["hints"], dashboard: { type: "custom:full-house" } },
  });
  const lights = (): HTMLElement =>
    findAll(element, ".chip").find((chip) => /lights? on/.test(textOf(chip)))!;
  const before = lights();
  expect(before).toBeDefined();
  element.hass = withState(hass, "binary_sensor.leak", "on");
  await element.updateComplete;
  expect(findAll(element, ".chip").map(textOf)[0]).toContain("1 problem");
  expect(lights()).toBe(before);
});
