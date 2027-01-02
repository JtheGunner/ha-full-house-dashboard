import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import {
  find,
  findAll,
  mount,
  recordCalls,
  textOf,
  withState,
  type ServiceCall,
} from "../../../test/mount";
import type { FullHouseSlider } from "../../components/slider";
import { VALVE } from "../../core/features";
import type { HomeAssistant } from "../../core/types";
import type { DeviceControls } from "./base-controls";

const ALL = VALVE.OPEN | VALVE.CLOSE | VALVE.POSITION | VALVE.STOP;
const valve = (attributes: object = {}, state = "open"): FixtureEntity => ({
  id: "valve.a",
  state,
  attributes: { supported_features: ALL, current_position: 40, ...attributes },
});

async function controls(
  entity: FixtureEntity,
): Promise<{ element: DeviceControls; calls: ServiceCall[]; hass: HomeAssistant }> {
  const hass = fixtureHass({}, [entity]);
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>("fh-valve-controls", { hass, entity: entity.id });
  return { element, calls, hass };
}

const buttons = (element: Element): HTMLButtonElement[] =>
  findAll<HTMLButtonElement>(element, "button");
const press = async (element: DeviceControls, label: string): Promise<void> => {
  buttons(element)
    .find((button) => textOf(button) === label)!
    .click();
  await element.updateComplete;
};
const slider = (element: Element): FullHouseSlider => find(element, "fh-slider");
const sent = (calls: ServiceCall[]): unknown[] =>
  calls.map(({ domain, service, data }) => {
    expect(domain).toBe("valve");
    const rest = { ...data };
    delete rest.entity_id;
    return [service, rest];
  });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("fh-valve-controls", () => {
  it("moves and stops a valve", async () => {
    const { element, calls } = await controls(valve());
    slider(element).dispatchEvent(new CustomEvent("fh-change", { detail: { value: 70 } }));
    for (const label of ["Open", "Tap again to open", "Stop", "Close"]) await press(element, label);
    expect(sent(calls)).toEqual([
      ["set_valve_position", { position: 70 }],
      ["open_valve", {}],
      ["stop_valve", {}],
      ["close_valve", {}],
    ]);
  });

  it.each(["water", "gas", undefined])(
    "asks before it opens a valve of the class %s, but not to close",
    async (device_class) => {
      vi.useFakeTimers();
      const closed = valve({ device_class, current_position: 0 }, "closed");
      const { element, calls, hass } = await controls(closed);
      expect(slider(element).disabled).toBe(true);
      await press(element, "Open");
      expect(calls).toEqual([]);
      vi.advanceTimersByTime(5001);
      await element.updateComplete;
      await press(element, "Open");
      await press(element, "Tap again to open");
      expect(sent(calls)).toEqual([["open_valve", {}]]);

      element.hass = withState(hass, "valve.a", "open", { current_position: 100 });
      await element.updateComplete;
      expect(slider(element).disabled).toBe(false);
    },
  );

  it("closes a valve at once", async () => {
    const { element, calls } = await controls(valve({ device_class: "water" }));
    await press(element, "Close");
    expect(sent(calls)).toEqual([["close_valve", {}]]);
  });

  it("forgets the question when the valve moves", async () => {
    const closed = valve({ device_class: "gas", current_position: 0 }, "closed");
    const { element, calls, hass } = await controls(closed);
    await press(element, "Open");
    for (const state of ["open", "closed"]) {
      element.hass = withState(hass, "valve.a", state);
      await element.updateComplete;
    }
    await element.updateComplete;
    await press(element, "Open");
    expect(calls).toEqual([]);
  });

  it("has a button that asks for a valve that only knows positions", async () => {
    const only = { supported_features: VALVE.POSITION, current_position: 0 };
    const { element, calls } = await controls(valve(only, "closed"));
    await press(element, "Open");
    await press(element, "Tap again to open");
    expect(sent(calls)).toEqual([["set_valve_position", { position: 100 }]]);

    const unknown = await controls(valve({ ...only, current_position: null }, "unknown"));
    await press(unknown.element, "Close");
    expect(sent(unknown.calls)).toEqual([["set_valve_position", { position: 0 }]]);
  });

  it("disables the direction it cannot move any further", async () => {
    const disabled = async (state: string, attributes: object): Promise<boolean[]> => {
      const supported_features = VALVE.OPEN | VALVE.CLOSE;
      const { element } = await controls(valve({ supported_features, ...attributes }, state));
      return buttons(element).map((button) => button.disabled);
    };
    expect(await disabled("closed", { current_position: 0 })).toEqual([false, true]);
    expect(await disabled("open", { current_position: 100 })).toEqual([true, false]);
    expect(await disabled("open", { current_position: 50 })).toEqual([false, false]);
    expect(await disabled("open", { current_position: undefined })).toEqual([true, false]);
    expect(await disabled("unknown", { current_position: null })).toEqual([false, false]);
    const assumed = { current_position: undefined, assumed_state: true };
    expect(await disabled("closed", assumed)).toEqual([false, false]);
  });

  it("shows only what the valve supports", async () => {
    const { element } = await controls(valve({ supported_features: VALVE.CLOSE }));
    expect(buttons(element).map(textOf)).toEqual(["Close"]);
    expect(findAll(element, "fh-slider")).toHaveLength(0);
    expect((await controls(valve({ supported_features: 0 }))).element.hidden).toBe(true);
    expect((await controls(valve({}, "unavailable"))).element.hidden).toBe(true);
  });

  it("does not open a valve by the slider while its position is not known", async () => {
    const { element } = await controls(valve({ current_position: null }, "unknown"));
    expect(textOf(find(element, ".value"))).toBe("–");
    // It can be closed, so only its button may open it.
    expect(slider(element).disabled).toBe(true);
    expect(buttons(element).map(textOf)).toContain("Open");
  });
});
