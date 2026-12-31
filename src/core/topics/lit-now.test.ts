import { describe, expect, it } from "vitest";
import { fixtureHass, lampWithSwitch, LIGHT_PAIRS, PAIR } from "../../../test/fixture";
import { withState } from "../../../test/mount";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { litNow } from "./lit-now";

const { switchId, lampId } = PAIR;
const SHELF = "light.shelf";

const hassWith = (on: boolean): HomeAssistant =>
  fixtureHass({ hall: "Hall" }, [
    ...lampWithSwitch("hall", { on }),
    { id: SHELF, state: "on", area: "hall" },
  ]);
const litIn = (hass: HomeAssistant, light_pairs?: Record<string, string>) =>
  litNow(hass, buildHome(hass, { type: "", light_pairs }));

describe("the lights that are on", () => {
  it("are those of the rooms", () => {
    expect(litIn(hassWith(true))).toEqual({ lit: [lampId, SHELF, switchId], total: 3 });
    expect(litIn(hassWith(false))).toEqual({ lit: [SHELF], total: 3 });
  });

  it("have a lamp and its switch once", () => {
    expect(litIn(hassWith(true), LIGHT_PAIRS)).toEqual({ lit: [SHELF, switchId], total: 2 });
    expect(litIn(hassWith(false), LIGHT_PAIRS)).toEqual({ lit: [SHELF], total: 2 });
  });

  it("leave out a lamp that was turned off while its switch is on", () => {
    const hass = withState(hassWith(true), lampId, "off");
    expect(litIn(hass, LIGHT_PAIRS)).toEqual({ lit: [SHELF], total: 2 });
  });
});
