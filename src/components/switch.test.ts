import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, mount, recordCalls } from "../../test/mount";
import { deviceSwitch, type FullHouseSwitch } from "./switch";

const isOn = async (element: FullHouseSwitch): Promise<string | null> => {
  await element.updateComplete;
  return find(element, "button").getAttribute("aria-checked");
};

afterEach(() => document.body.replaceChildren());

describe("fh-switch", () => {
  it("moves at once and reports what was chosen", async () => {
    const element = await mount<FullHouseSwitch>("fh-switch", { checked: true, device: "light.a" });
    const chosen: boolean[] = [];
    element.addEventListener("fh-toggle", (event) =>
      chosen.push((event as CustomEvent<{ on: boolean }>).detail.on),
    );
    find(element, "button").click();
    expect(await isOn(element)).toBe("false");
    find(element, "button").click();
    expect(await isOn(element)).toBe("true");
    expect(chosen).toEqual([false, true]);
  });

  it("does not carry a choice over to another device", async () => {
    const element = await mount<FullHouseSwitch>("fh-switch", { checked: true, device: "light.a" });
    find(element, "button").click();
    expect(await isOn(element)).toBe("false");
    element.device = "light.group";
    expect(await isOn(element)).toBe("true");
  });
});

describe("the switch of a device", () => {
  const tapTwice = async (id: string): Promise<string[]> => {
    const hass = fixtureHass({}, [{ id, state: "on" }]);
    const calls = recordCalls(hass);
    const place = document.body.appendChild(document.createElement("div"));
    render(deviceSwitch(hass, hass.states[id], "Device"), place);
    const element = place.querySelector<FullHouseSwitch>("fh-switch")!;
    await element.updateComplete;
    find(element, "button").click();
    await element.updateComplete;
    find(element, "button").click();
    return calls.map(({ service }) => service);
  };

  it("never opens a valve, waters or starts an engine, also before Home Assistant says it is off", async () => {
    for (const id of ["switch.water_valve", "switch.irrigation", "switch.engine"])
      expect(await tapTwice(id)).toEqual(["turn_off"]);
  });

  it("switches anything else on again", async () =>
    expect(await tapTwice("switch.pump")).toEqual(["turn_off", "turn_on"]));
});
