import type { LitElement } from "lit";
import { afterEach, expect, it } from "vitest";
import { findAll, mount, textOf, withState } from "../../test/mount";
import { topicHass } from "../../test/topics";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { FullHousePopup } from "../popup/popup";

type Card = LitElement & { hass: HomeAssistant | undefined };

afterEach(() => {
  document.body.replaceChildren();
  forgetDashboards();
});

it("heads the list of what no tile says with the name of Security", async () => {
  const full_house = { topics: { names: { security: "Safety" } } };
  const saved = { full_house, views: [{ cards: [{ type: "custom:fh-header-card" }] }] };
  const alarm = { id: "alarm_control_panel.alarm", state: "pending", area: "kitchen" };
  const hass: HomeAssistant = {
    ...topicHass([alarm], { kitchen: "Kitchen" }),
    callWS: (() => Promise.resolve(saved)) as unknown as HomeAssistant["callWS"],
  };
  const element = await mount<Card>("fh-header-card", { hass, config: { type: "" } });
  await new Promise((done) => setTimeout(done));
  await element.updateComplete;
  findAll(element, ".chip")
    .find((chip) => textOf(chip).includes("Pending"))!
    .click();
  const popup = document.querySelector<FullHousePopup>("fh-popup")!;
  expect(popup.stack.at(-1)).toMatchObject({ title: "Safety" });
});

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
