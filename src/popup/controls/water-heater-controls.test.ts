import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, type ServiceCall } from "../../../test/mount";
import type { FullHouseDial } from "../../components/dial";
import { WATER_HEATER } from "../../core/features";
import type { DeviceControls } from "./base-controls";

const ALL = WATER_HEATER.TARGET | WATER_HEATER.MODE | WATER_HEATER.AWAY | WATER_HEATER.TURN_ON;
const boiler = (attributes: object = {}, state = "eco"): FixtureEntity => ({
  id: "water_heater.a",
  state,
  attributes: {
    supported_features: ALL,
    min_temp: 40,
    max_temp: 60,
    target_temp_step: 1,
    temperature: 55,
    current_temperature: 48,
    operation_list: ["eco", "off"],
    operation_mode: state,
    away_mode: "off",
    ...attributes,
  },
});

async function controls(
  entity: FixtureEntity,
): Promise<{ element: DeviceControls; calls: ServiceCall[] }> {
  const hass = fixtureHass({}, [entity]);
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>("fh-water-heater-controls", {
    hass,
    entity: entity.id,
  });
  return { element, calls };
}

const press = (element: Element, label: string): void =>
  find(element, `button[aria-label="${label}"]`).click();
const sent = (calls: ServiceCall[]): unknown[] =>
  calls.map(({ domain, service, data }) => {
    expect(domain).toBe("water_heater");
    const rest = { ...data };
    delete rest.entity_id;
    return [service, rest];
  });
const rows = (element: Element): string[] => findAll(element, ".caption").map(textOf);

afterEach(() => document.body.replaceChildren());

describe("fh-water-heater-controls", () => {
  it("sets temperature, mode and away mode", async () => {
    const { element, calls } = await controls(boiler());
    const dial = find<FullHouseDial>(element, "fh-dial");
    expect([dial.min, dial.max, dial.step, dial.note]).toEqual([40, 60, 1, "Now 48°"]);
    press(element, "Target temperature: Warmer");
    press(element, "Target temperature: Warmer");
    press(element, "Target temperature: Cooler");
    dial.dispatchEvent(new CustomEvent("fh-change", { detail: { value: 50 } }));
    const select = find<HTMLSelectElement>(element, 'select[aria-label="Mode"]');
    select.value = "off";
    select.dispatchEvent(new Event("change"));
    press(element, "Away mode");
    expect(sent(calls)).toEqual([
      ["set_temperature", { temperature: 56 }],
      ["set_temperature", { temperature: 57 }],
      ["set_temperature", { temperature: 56 }],
      ["set_temperature", { temperature: 50 }],
      ["set_operation_mode", { operation_mode: "off" }],
      ["set_away_mode", { away_mode: true }],
    ]);
  });

  describe("while it is off", () => {
    const { TARGET, MODE } = WATER_HEATER;
    const off = (attributes: object): ReturnType<typeof controls> =>
      controls(boiler(attributes, "off"));

    it("leaves the target alone where a switch or a mode turns it on", async () => {
      const bySwitch = await off({});
      expect(find<FullHouseDial>(bySwitch.element, "fh-dial").disabled).toBe(true);
      const byMode = await off({ supported_features: TARGET | MODE });
      expect(find<FullHouseDial>(byMode.element, "fh-dial").disabled).toBe(true);
      expect(findAll(byMode.element, "select")).toHaveLength(1);
    });

    it("offers a single mode as a button", async () => {
      const { element, calls } = await off({
        supported_features: TARGET | MODE,
        operation_list: ["eco"],
      });
      press(element, "eco");
      expect(sent(calls)).toEqual([["set_operation_mode", { operation_mode: "eco" }]]);
    });

    it("lets the target be set where nothing else turns it on", async () => {
      const { element, calls } = await off({ supported_features: TARGET });
      expect(find<FullHouseDial>(element, "fh-dial").disabled).toBe(false);
      press(element, "Target temperature: Warmer");
      expect(sent(calls)).toEqual([["set_temperature", { temperature: 56 }]]);
    });
  });

  it("ends the away mode", async () => {
    const { element, calls } = await controls(boiler({ away_mode: "on" }));
    const away = find(element, 'button[aria-label="Away mode"]');
    expect(away.getAttribute("aria-pressed")).toBe("true");
    away.click();
    expect(sent(calls)).toEqual([["set_away_mode", { away_mode: false }]]);
  });

  it("never leaves the limits", async () => {
    const { element, calls } = await controls(boiler({ temperature: 60 }));
    press(element, "Target temperature: Warmer");
    expect(sent(calls)).toEqual([["set_temperature", { temperature: 60 }]]);
  });

  it.each([
    ["off", {}, "off"],
    ["without a target", { temperature: null }, "eco"],
    ["without limits", { min_temp: null, max_temp: null }, "eco"],
  ])("keeps the ring %s, without effect", async (_, attributes, state) => {
    const { element } = await controls(boiler(attributes, state));
    expect(find<FullHouseDial>(element, "fh-dial").disabled).toBe(true);
    const steps = findAll<HTMLButtonElement>(element, ".dial-row button");
    expect(steps.map(({ disabled }) => disabled)).toEqual([true, true]);
    expect(find<HTMLSelectElement>(element, "select").disabled).toBe(false);
  });

  it("only shows a range, because Home Assistant cannot set one", async () => {
    const range = { temperature: null, target_temp_low: 45, target_temp_high: 55 };
    const { element, calls } = await controls(boiler({ ...range, supported_features: 0 }));
    expect(rows(element)).toEqual(["Target temperature45° – 55°", "Now 48°"]);
    expect(findAll(element, "button, select, fh-dial")).toHaveLength(0);
    expect(calls).toEqual([]);
  });

  it("only shows the temperatures of a device without features", async () => {
    const { element } = await controls(boiler({ supported_features: 0 }));
    expect(rows(element)).toEqual(["Target temperature55°", "Now 48°"]);
    expect(findAll(element, "button, select, fh-dial")).toHaveLength(0);
  });

  it("works while its state is unknown and shows nothing while it is not available", async () => {
    const unknown = (await controls(boiler({ operation_mode: null }, "unknown"))).element;
    expect(find<FullHouseDial>(unknown, "fh-dial").disabled).toBe(false);
    expect(textOf(find(unknown, "option[selected]"))).toBe("–");
    expect((await controls(boiler({}, "unavailable"))).element.hidden).toBe(true);
  });
});
