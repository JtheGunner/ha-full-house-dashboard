import { afterEach, describe, expect, it } from "vitest";
import { find, mount } from "../../test/mount";
import type { FullHouseSwitch } from "./switch";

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
