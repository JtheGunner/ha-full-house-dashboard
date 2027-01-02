import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, type ServiceCall } from "../../../test/mount";
import { MOWER } from "../../core/features";
import type { DeviceControls } from "./base-controls";

const ALL = MOWER.START | MOWER.PAUSE | MOWER.DOCK | MOWER.STOP;
const mower = (state: string, supported_features: number = ALL): FixtureEntity => ({
  id: "lawn_mower.a",
  state,
  device: "mower",
  attributes: { supported_features },
});

async function controls(
  entity: FixtureEntity,
  others: FixtureEntity[] = [],
): Promise<{ element: DeviceControls; calls: ServiceCall[] }> {
  const hass = fixtureHass({}, [entity, ...others]);
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>("fh-mower-controls", { hass, entity: entity.id });
  return { element, calls };
}

/** The buttons in their order, those without effect in brackets. */
const buttons = (element: Element): string[] =>
  findAll<HTMLButtonElement>(element, "button").map((button) => {
    const label = button.getAttribute("aria-label")!;
    return button.disabled ? `(${label})` : label;
  });

afterEach(() => document.body.replaceChildren());

describe("fh-mower-controls", () => {
  it.each([
    ["docked", ["Start", "(Stop)", "(Return to dock)"]],
    ["mowing", ["Pause", "Stop", "Return to dock"]],
    ["paused", ["Start", "Stop", "Return to dock"]],
    ["returning", ["Pause", "Stop", "(Return to dock)"]],
    ["idle", ["Start", "(Stop)", "Return to dock"]],
    ["error", ["Start", "(Stop)", "Return to dock"]],
    ["unknown", ["Start", "Stop", "Return to dock"]],
    ["unavailable", []],
  ])("offers while %s: %j", async (state, expected) => {
    expect(buttons((await controls(mower(state))).element)).toEqual(expected);
  });

  it.each([
    ["docked", "Start", "start_mowing"],
    ["mowing", "Pause", "pause"],
    ["mowing", "Stop", "stop"],
    ["mowing", "Return to dock", "dock"],
  ])("%s, %s calls %s", async (state, label, service) => {
    const { element, calls } = await controls(mower(state));
    find(element, `button[aria-label="${label}"]`).click();
    expect(calls).toEqual([{ domain: "lawn_mower", service, data: { entity_id: "lawn_mower.a" } }]);
  });

  it("shows only what the mower supports", async () => {
    const shown = async (state: string, features: number) =>
      buttons((await controls(mower(state, features))).element);
    expect(await shown("mowing", MOWER.START)).toEqual(["(Start)"]);
    expect(await shown("docked", MOWER.PAUSE)).toEqual(["(Start)"]);
    expect(await shown("mowing", MOWER.DOCK)).toEqual(["Return to dock"]);
    expect((await controls(mower("mowing", 0))).element.hidden).toBe(true);
  });

  it("reads the battery of the device", async () => {
    const { element } = await controls(mower("docked"), [
      {
        id: "sensor.battery",
        state: "87",
        device: "mower",
        attributes: { device_class: "battery" },
      },
    ]);
    expect(textOf(find(element, ".caption"))).toBe("Battery87 %");
  });
});
