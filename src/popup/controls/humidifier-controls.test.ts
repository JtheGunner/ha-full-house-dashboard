import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, type ServiceCall } from "../../../test/mount";
import type { FullHouseSlider } from "../../components/slider";
import { HUMIDIFIER } from "../../core/features";
import type { DeviceControls } from "./base-controls";

const humidifier = (attributes: object = {}, state = "on"): FixtureEntity => ({
  id: "humidifier.a",
  state,
  attributes: {
    supported_features: HUMIDIFIER.MODES,
    min_humidity: 30,
    max_humidity: 80,
    humidity: 50,
    current_humidity: 41.6,
    available_modes: ["normal", "sleep"],
    mode: "normal",
    ...attributes,
  },
});

async function controls(
  entity: FixtureEntity,
): Promise<{ element: DeviceControls; calls: ServiceCall[] }> {
  const hass = fixtureHass({}, [entity]);
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>("fh-humidifier-controls", {
    hass,
    entity: entity.id,
  });
  return { element, calls };
}

const slider = (element: Element): FullHouseSlider => find(element, "fh-slider");
const slide = (element: Element, value: number): boolean =>
  slider(element).dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
const rows = (element: Element): string[] => findAll(element, ".caption").map(textOf);

afterEach(() => document.body.replaceChildren());

describe("fh-humidifier-controls", () => {
  it("sets target humidity and mode", async () => {
    const { element, calls } = await controls(humidifier());
    expect(rows(element)).toEqual(["Target humidity50 %", "Mode", "Humidity42 %"]);
    expect([slider(element).min, slider(element).max]).toEqual([30, 80]);
    slide(element, 60);
    const select = find<HTMLSelectElement>(element, 'select[aria-label="Mode"]');
    select.value = "sleep";
    select.dispatchEvent(new Event("change"));
    const entity_id = "humidifier.a";
    expect(calls).toEqual([
      { domain: "humidifier", service: "set_humidity", data: { entity_id, humidity: 60 } },
      { domain: "humidifier", service: "set_mode", data: { entity_id, mode: "sleep" } },
    ]);
  });

  it("sends and shows only what the steps of the device allow", async () => {
    const { element, calls } = await controls(humidifier({ target_humidity_step: 5 }));
    slide(element, 63);
    await element.updateComplete;
    expect(calls.map(({ data }) => data?.humidity)).toEqual([65]);
    expect(rows(element)[0]).toBe("Target humidity65 %");
    expect(slider(element).value).toBe(65);
  });

  it("keeps every control while it is off, without effect", async () => {
    const { element } = await controls(humidifier({ humidity: undefined }, "off"));
    expect(rows(element)[0]).toBe("Target humidity–");
    expect(slider(element).disabled).toBe(true);
    expect(find<HTMLSelectElement>(element, "select").disabled).toBe(true);
  });

  it.each([
    ["no target", { humidity: null }],
    ["a target that is no number", { humidity: "50" }],
    ["limits that leave nothing to choose", { min_humidity: 50, max_humidity: 50 }],
  ])("has no effect with %s", async (_, attributes) => {
    const { element } = await controls(humidifier(attributes));
    expect(slider(element).disabled).toBe(true);
  });

  it("offers no mode without the feature or a list", async () => {
    for (const attributes of [{ supported_features: 0 }, { available_modes: null }]) {
      const { element } = await controls(humidifier(attributes));
      expect(findAll(element, "select")).toHaveLength(0);
    }
  });

  it("works while its state is unknown and shows nothing while it is not available", async () => {
    expect(slider((await controls(humidifier({}, "unknown"))).element).disabled).toBe(false);
    expect((await controls(humidifier({}, "unavailable"))).element.hidden).toBe(true);
  });
});
