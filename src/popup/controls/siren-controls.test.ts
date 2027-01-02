import { afterEach, describe, expect, it } from "vitest";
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
import { SIREN } from "../../core/features";
import type { HomeAssistant } from "../../core/types";
import type { DeviceControls } from "./base-controls";

const ALL = SIREN.TURN_ON | SIREN.TURN_OFF | SIREN.TONES | SIREN.VOLUME;
const siren = (attributes: object = {}, state = "off"): FixtureEntity => ({
  id: "siren.a",
  state,
  attributes: { supported_features: ALL, available_tones: ["fire", "burglar"], ...attributes },
});

async function controls(
  entity: FixtureEntity,
): Promise<{ element: DeviceControls; calls: ServiceCall[]; hass: HomeAssistant }> {
  const hass = fixtureHass({}, [entity]);
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>("fh-siren-controls", { hass, entity: entity.id });
  return { element, calls, hass };
}

const press = async (element: DeviceControls, label: string): Promise<void> => {
  findAll(element, "button")
    .find((button) => textOf(button) === label)!
    .click();
  await element.updateComplete;
};
const setOff = async (element: DeviceControls): Promise<void> => {
  await press(element, "Switch on");
  await press(element, "Tap again to switch on");
};
const pick = (element: Element, tone: string): void => {
  const select = find<HTMLSelectElement>(element, 'select[aria-label="Tone"]');
  select.value = tone;
  select.dispatchEvent(new Event("change"));
};
const slide = (element: Element, value: number): boolean =>
  find(element, "fh-slider").dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
const sent = (calls: ServiceCall[]): unknown[] =>
  calls.map(({ domain, service, data }) => {
    expect(domain).toBe("siren");
    const rest = { ...data };
    delete rest.entity_id;
    return [service, rest];
  });

afterEach(() => document.body.replaceChildren());

describe("fh-siren-controls", () => {
  it("asks before it sets off the siren, and leaves tone and volume to it", async () => {
    const { element, calls } = await controls(siren());
    expect(textOf(find(element, ".row .value"))).toBe("");
    await press(element, "Switch on");
    expect(calls).toEqual([]);
    await press(element, "Tap again to switch on");
    expect(sent(calls)).toEqual([["turn_on", {}]]);
  });

  it("sets it off with the chosen tone and volume, which alone make no sound", async () => {
    const { element, calls } = await controls(siren());
    pick(element, "burglar");
    slide(element, 35);
    await element.updateComplete;
    expect(calls).toEqual([]);
    expect(findAll(element, ".value").map(textOf)).toEqual(["", "35 %"]);
    await setOff(element);
    expect(sent(calls)).toEqual([["turn_on", { tone: "burglar", volume_level: 0.35 }]]);
  });

  it("shows the names of tones with numbers and sends the number", async () => {
    const named = await controls(siren({ available_tones: { 1: "Fire", 2: "Burglar" } }));
    expect(findAll(named.element, "option").map(textOf)).toEqual(["–", "Fire", "Burglar"]);
    pick(named.element, "2");
    await setOff(named.element);
    expect(sent(named.calls)).toEqual([["turn_on", { tone: "2" }]]);

    const numbers = await controls(siren({ available_tones: [1, 2] }));
    pick(numbers.element, "2");
    await setOff(numbers.element);
    expect(sent(numbers.calls)).toEqual([["turn_on", { tone: 2 }]]);
  });

  it("sends no tone that is gone", async () => {
    const { element, calls, hass } = await controls(siren());
    pick(element, "burglar");
    element.hass = withState(hass, "siren.a", "off", { available_tones: ["fire", "flood"] });
    await element.updateComplete;
    await setOff(element);
    expect(sent(calls)).toEqual([["turn_on", {}]]);
  });

  it("keeps every control while it sounds, without effect, and forgets the question", async () => {
    const { element, calls, hass } = await controls(siren());
    await press(element, "Switch on");
    element.hass = withState(hass, "siren.a", "on");
    await element.updateComplete;
    await element.updateComplete;
    const all = findAll<HTMLButtonElement | FullHouseSlider>(element, "button, select, fh-slider");
    expect(all.map(({ localName }) => localName)).toEqual(["select", "fh-slider", "button"]);
    expect(all.every(({ disabled }) => disabled)).toBe(true);
    element.hass = withState(hass, "siren.a", "off");
    await element.updateComplete;
    await press(element, "Switch on");
    expect(calls).toEqual([]);
  });

  it("can silence one that does not say whether it sounds", async () => {
    const { element, calls } = await controls(siren({}, "unknown"));
    await press(element, "Switch off");
    expect(sent(calls)).toEqual([["turn_off", {}]]);
  });

  it("shows only what the siren supports", async () => {
    const plain = (await controls(siren({ supported_features: SIREN.TURN_ON }))).element;
    expect(findAll(plain, "button, select, fh-slider")).toHaveLength(1);
    for (const available_tones of [null, "fire", [], ["fire"]])
      expect(findAll((await controls(siren({ available_tones }))).element, "select")).toHaveLength(
        0,
      );
    const silent = SIREN.TURN_OFF | SIREN.TONES | SIREN.VOLUME;
    expect((await controls(siren({ supported_features: silent }))).element.hidden).toBe(true);
    expect((await controls(siren({}, "unavailable"))).element.hidden).toBe(true);
  });
});
