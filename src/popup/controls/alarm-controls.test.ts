import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import {
  find,
  findAll,
  mount,
  recordCalls,
  textOf,
  withState,
  type ServiceCall,
} from "../../../test/mount";
import { ALARM } from "../../core/features";
import type { HomeAssistant } from "../../core/types";
import type { DeviceControls } from "./base-controls";

const ID = "alarm_control_panel.a";
const TRIGGER = 8;
const ALL = Object.values(ALARM).reduce<number>((sum, bit) => sum | bit, TRIGGER);
const PIN = { code_format: "number", code_arm_required: true };
const OPEN = { code_format: null, code_arm_required: false };

async function alarm(
  state: string,
  attributes: object,
  callWS?: () => Promise<unknown>,
): Promise<{ element: DeviceControls; calls: ServiceCall[]; hass: HomeAssistant }> {
  const hass = fixtureHass({}, [
    { id: ID, state, attributes: { supported_features: ALL, ...attributes } },
  ]);
  const calls = recordCalls(hass);
  hass.callWS = callWS as HomeAssistant["callWS"];
  const element = await mount<DeviceControls>("fh-alarm-controls", { hass, entity: ID });
  await settled(element);
  return { element, calls, hass };
}

async function settled(element: DeviceControls): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await element.updateComplete;
}

const button = (element: Element, label: string): HTMLButtonElement =>
  findAll<HTMLButtonElement>(element, "button").find(
    (item) => (item.getAttribute("aria-label") ?? textOf(item)) === label,
  )!;
const tap = async (element: DeviceControls, ...buttons: string[]): Promise<void> => {
  for (const label of buttons) {
    button(element, label).click();
    await element.updateComplete;
  }
};
const field = (element: Element): HTMLInputElement =>
  find<HTMLInputElement>(element, ".code input");
const type = async (element: DeviceControls, text: string): Promise<void> => {
  field(element).value = text;
  field(element).dispatchEvent(new Event("input"));
  await element.updateComplete;
};
const sent = (calls: ServiceCall[]): unknown[] =>
  calls.map(({ domain, service, data }) => {
    expect([domain, data?.entity_id]).toEqual(["alarm_control_panel", ID]);
    const rest = { ...data };
    delete rest.entity_id;
    return [service, rest];
  });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("fh-alarm-controls", () => {
  it.each([
    ["armed_home", "alarm_arm_home"],
    ["armed_away", "alarm_arm_away"],
    ["armed_night", "alarm_arm_night"],
    ["armed_vacation", "alarm_arm_vacation"],
    ["armed_custom_bypass", "alarm_arm_custom_bypass"],
  ])("arms %s without a code where none is asked for", async (mode, service) => {
    const { element, calls } = await alarm("disarmed", OPEN);
    await tap(element, mode);
    expect(sent(calls)).toEqual([[service, {}]]);
    expect(findAll(element, ".code")).toHaveLength(0);
  });

  it("shows only the modes it has, and never offers to set off the alarm", async () => {
    const one = await alarm("disarmed", { ...OPEN, supported_features: ALARM.ARM_AWAY | TRIGGER });
    const names = findAll(one.element, "button").map(
      (item) => item.getAttribute("aria-label") ?? textOf(item),
    );
    expect(names).toEqual(["armed_away", "Disarm"]);
    const none = await alarm("disarmed", { ...OPEN, supported_features: undefined });
    expect(findAll(none.element, "button").map(textOf)).toEqual(["Disarm"]);
  });

  it("asks before it disarms without a code", async () => {
    const { element, calls } = await alarm("armed_away", OPEN);
    await tap(element, "Disarm");
    expect(calls).toEqual([]);
    await tap(element, "Tap again to disarm");
    expect(sent(calls)).toEqual([["alarm_disarm", {}]]);
  });

  it("takes disarming before another mode, and shows the one it is in", async () => {
    const { element } = await alarm("armed_away", OPEN);
    expect(button(element, "armed_home").disabled).toBe(true);
    expect(button(element, "armed_away").getAttribute("aria-pressed")).toBe("true");
    expect(button(element, "Disarm").disabled).toBe(false);
  });

  it.each([
    ["disarmed", true, false],
    ["disarming", false, false],
    ["arming", false, true],
    ["pending", false, true],
    ["triggered", false, true],
    ["unknown", true, true],
  ])("while it is %s: arm %s, disarm %s", async (state, canArm, canDisarm) => {
    const { element } = await alarm(state, OPEN);
    expect(!button(element, "armed_away").disabled).toBe(canArm);
    expect(!button(element, "Disarm").disabled).toBe(canDisarm);
  });

  it("disarms with the code of the number pad and forgets it at once", async () => {
    const { element, calls } = await alarm("triggered", PIN);
    expect(button(element, "Disarm").disabled).toBe(true);
    await tap(element, "1", "2", "9", "Delete last digit", "0");
    expect(field(element).type).toBe("password");
    await tap(element, "Disarm");
    expect(sent(calls)).toEqual([["alarm_disarm", { code: "120" }]]);
    expect(field(element).value).toBe("");
    expect(button(element, "Disarm").disabled).toBe(true);
  });

  it("takes digits only from the keyboard where the code is a number", async () => {
    const { element, calls } = await alarm("disarmed", PIN);
    await type(element, "a1b2");
    await tap(element, "armed_night");
    expect(sent(calls)).toEqual([["alarm_arm_night", { code: "12" }]]);
  });

  it("has a field without a pad where the code is a text", async () => {
    const { element, calls } = await alarm("armed_home", { ...PIN, code_format: "text" });
    expect(findAll(element, ".pad")).toHaveLength(0);
    await type(element, "open sesame");
    await tap(element, "Disarm");
    expect(sent(calls)).toEqual([["alarm_disarm", { code: "open sesame" }]]);
  });

  it("arms without a code where only disarming needs one, and keeps the pad, faint", async () => {
    const { element, calls } = await alarm("disarmed", { ...PIN, code_arm_required: false });
    expect(field(element).disabled).toBe(true);
    expect(button(element, "1").disabled).toBe(true);
    await tap(element, "armed_home");
    expect(sent(calls)).toEqual([["alarm_arm_home", {}]]);
  });

  it("needs a code to arm also where Home Assistant names no format", async () => {
    const { element } = await alarm("disarmed", { code_format: null, code_arm_required: true });
    expect(button(element, "armed_home").disabled).toBe(true);
    expect(field(element).disabled).toBe(false);
  });

  it("asks for no code where Home Assistant has one itself", async () => {
    const answer = async () => ({ options: { alarm_control_panel: { default_code: "4711" } } });
    const { element, calls } = await alarm("armed_home", PIN, answer);
    expect(findAll(element, ".code")).toHaveLength(0);
    await tap(element, "Disarm");
    expect(calls).toEqual([]);
    await tap(element, "Tap again to disarm");
    expect(sent(calls)).toEqual([["alarm_disarm", {}]]);
    expect(Object.values(element)).not.toContain("4711");
  });

  it("holds back what follows until it knows, but not for ever", async () => {
    vi.useFakeTimers();
    const { element } = await alarm("armed_home", PIN, () => new Promise(() => undefined));
    expect(element.hasAttribute("loading")).toBe(true);
    expect(findAll(element, ".code")).toHaveLength(0);
    vi.advanceTimersByTime(3000);
    await settled(element);
    expect(element.hasAttribute("loading")).toBe(false);
    expect(findAll(element, ".code")).toHaveLength(1);
  });

  it("copes without an entry in the registry", async () => {
    const { element } = await alarm("armed_home", PIN, () => Promise.reject(new Error("no")));
    expect(findAll(element, ".code")).toHaveLength(1);
  });

  it("forgets a code nobody uses, and one of an alarm system that is gone", async () => {
    vi.useFakeTimers();
    const { element, hass } = await alarm("armed_home", PIN);
    await tap(element, "1");
    vi.advanceTimersByTime(30_000);
    await element.updateComplete;
    expect(field(element).value).toBe("");
    expect(button(element, "Disarm").disabled).toBe(true);
    await tap(element, "1");
    element.hass = withState(hass, ID, "unavailable");
    await element.updateComplete;
    expect(element.hidden).toBe(true);
    element.hass = hass;
    await element.updateComplete;
    expect(field(element).value).toBe("");
    expect(button(element, "Disarm").disabled).toBe(true);
  });
});
