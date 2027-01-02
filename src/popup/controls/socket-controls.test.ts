import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../../test/mount";
import { withSocket } from "../../../test/washer";
import type { SocketControls } from "./socket-controls";

const SOCKET = "switch.plug";
const setup = async (state: string) => {
  const hass = withSocket(state);
  const calls = recordCalls(hass);
  const element = await mount<SocketControls>("fh-socket-controls", { hass, entity: SOCKET });
  const button = (): HTMLElement => find(element, "button");
  const press = async (): Promise<void> => {
    button().click();
    await element.updateComplete;
  };
  return { hass, calls, element, button, press };
};
const call = (service: string) => ({ domain: "switch", service, data: { entity_id: SOCKET } });

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("fh-socket-controls", () => {
  it("switches off only with a second press", async () => {
    const { calls, button, press } = await setup("on");
    expect(textOf(button())).toBe("Switch off");
    await press();
    expect(calls).toEqual([]);
    expect(textOf(button())).toBe("Tap again to switch off");
    expect(button().classList.contains("ask")).toBe(true);
    await press();
    expect(calls).toEqual([call("turn_off")]);
    expect(textOf(button())).toBe("Switch off");
  });

  it("forgets the first press after five seconds", async () => {
    const { calls, element, button, press } = await setup("on");
    await press();
    vi.advanceTimersByTime(5000);
    await element.updateComplete;
    expect(textOf(button())).toBe("Switch off");
    await press();
    expect(calls).toEqual([]);
  });

  it("switches on with one press", async () => {
    const { calls, button, press } = await setup("off");
    expect(textOf(button())).toBe("Switch on");
    await press();
    expect(calls).toEqual([call("turn_on")]);
  });

  it("does not take a press from before it was switched elsewhere for the first one", async () => {
    const { hass, calls, element, press } = await setup("on");
    await press();
    for (const state of ["off", "on"]) {
      element.hass = withState(hass, SOCKET, state);
      await element.updateComplete;
    }
    await press();
    expect(calls).toEqual([]);
  });

  it("keeps the button, and with it the focus, and says the question", async () => {
    const { hass, element, button, press } = await setup("on");
    const before = button();
    expect(textOf(find(element, '[role="status"]'))).toBe("");
    await press();
    expect(button()).toBe(before);
    expect(textOf(find(element, '[role="status"]'))).toBe("Tap again to switch off");
    // The label that is not shown reserves its space.
    expect(button().dataset.other).toBe("Switch off");
    element.hass = withState(hass, SOCKET, "off");
    await element.updateComplete;
    expect(button()).toBe(before);
  });

  it("leaves no timer behind", async () => {
    const { element, press } = await setup("on");
    await press();
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("a group of the socket of a machine and a valve", () => {
  const GROUP = "switch.leaving";
  const group = async (state: string) => {
    const hass = withSocket(
      "on",
      { id: "switch.water_valve" },
      { id: GROUP, state, attributes: { entity_id: [SOCKET, "switch.water_valve"] } },
    );
    const calls = recordCalls(hass);
    const element = await mount<SocketControls>("fh-socket-controls", { hass, entity: GROUP });
    const press = async (index = 0): Promise<void> => {
      findAll<HTMLElement>(element, "button")[index]!.click();
      await element.updateComplete;
    };
    return { hass, calls, element, press };
  };
  const services = (calls: { service: string }[]): string[] => calls.map(({ service }) => service);

  it("asks before it opens the valve, and before it cuts the machine off", async () => {
    for (const [state, service] of [
      ["off", "turn_on"],
      ["on", "turn_off"],
    ] as const) {
      const { hass, calls, element, press } = await group(state);
      await press();
      expect(calls).toEqual([]);
      // A value of something else does not take the first press back.
      element.hass = withState(hass, "switch.water_valve", "on");
      await element.updateComplete;
      await press();
      expect(services(calls)).toEqual([service]);
    }
  });

  it("can be switched off while nobody knows whether the valve is open", async () => {
    const { calls, press } = await group("unknown");
    await press(1);
    expect(calls).toEqual([]);
    await press(1);
    expect(services(calls)).toEqual(["turn_off"]);
  });
});
