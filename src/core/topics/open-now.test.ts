import { describe, expect, it } from "vitest";
import { detector, single } from "../../../test/homes/parts";
import { find, mount, textOf } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import type { FixtureEntity } from "../../../test/fixture";
import type { FullHouseConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { openNow, openOrUnsureNow } from "./open-now";

const AREAS = { hall: "Hall" };
const SHOWN: FullHouseConfig = { type: "x" };
const HIDDEN: FullHouseConfig = { type: "x", topics: { hide: ["security"] } };

const door = (name: string, state: string, area = "hall"): FixtureEntity => ({
  ...detector("door", name, area),
  state,
});
const lamp = single("light", "lamp", "hall");
const lock = single("lock", "front", "hall", { state: "unlocked" });

/** A contact that may belong to the home or to the device, such as a fridge, in no room. */
const fridge = (state: string): FixtureEntity[] => [
  { ...detector("door", "fridge"), state },
  { id: "number.fridge_target", device: "fridge", state: "4" },
];
const FRIDGE = "binary_sensor.fridge";

const openOf = (hass: HomeAssistant, config: FullHouseConfig): ReturnType<typeof openNow> => {
  const home = buildHome(hass, config);
  return openNow(hass, config, home, discoveryOf(hass, config, home));
};

const vouchedOf = (
  hass: HomeAssistant,
  config: FullHouseConfig,
): ReturnType<typeof openOrUnsureNow> => {
  const home = buildHome(hass, config);
  return openOrUnsureNow(hass, config, home, discoveryOf(hass, config, home));
};

const homeWith = (...entities: FixtureEntity[]): HomeAssistant =>
  topicHass([lamp, ...entities], AREAS);

const chipOf = async (hass: HomeAssistant, dashboard: FullHouseConfig): Promise<string> => {
  const header = await mount("fh-header-card", { hass, config: { type: "", dashboard } });
  return textOf(find(header, ".chips"));
};

describe("openNow", () => {
  const hass = homeWith(
    door("patio", "on"),
    door("cellar", "off"),
    door("attic", "unavailable"),
    lock,
  );

  it("counts what stands open and what cannot be reached, with the topic Security", async () => {
    expect(openOf(hass, SHOWN)).toEqual({
      open: ["binary_sensor.patio", "lock.front"],
      silent: ["binary_sensor.attic"],
      total: 4,
    });
    expect(await chipOf(hass, SHOWN)).toContain("2 open");
  });

  it("counts the contacts of the rooms while the topic is hidden", async () => {
    expect(openOf(hass, HIDDEN)).toEqual({
      open: ["binary_sensor.patio"],
      silent: ["binary_sensor.attic"],
      total: 3,
    });
    expect(await chipOf(hass, HIDDEN)).toContain("1 open");
  });

  it.each([
    ["on", { open: [FRIDGE], silent: [], total: 1 }],
    ["off", { open: [], silent: [], total: 1 }],
    ["unavailable", { open: [], silent: [FRIDGE], total: 1 }],
  ])("counts an unsure contact that is %s", (state, expected) => {
    expect(openOf(homeWith(...fridge(state)), SHOWN)).toEqual(expected);
  });

  it.each(["on", "unavailable"])(
    "leaves an unsure contact that is %s out of the header's numbers while the topic is hidden",
    (state) => {
      const hass = homeWith(door("cellar", "off"), ...fridge(state));
      expect(openOf(hass, HIDDEN)).toEqual({ open: [], silent: [], total: 1 });
    },
  );

  it("is empty in a home without contacts", () => {
    expect(openOf(homeWith(), SHOWN)).toEqual({ open: [], silent: [], total: 0 });
    expect(openOf(homeWith(), HIDDEN)).toEqual({ open: [], silent: [], total: 0 });
  });
});

describe("openOrUnsureNow", () => {
  it.each([
    ["on", { open: [FRIDGE], silent: [] }],
    ["off", { open: [], silent: [] }],
    ["unavailable", { open: [], silent: [FRIDGE] }],
  ])("has an unsure contact that is %s, whether the topic is shown or not", (state, expected) => {
    const hass = homeWith(door("cellar", "off"), ...fridge(state));
    for (const config of [SHOWN, HIDDEN])
      expect(vouchedOf(hass, config)).toEqual({ ...expected, hasContacts: true });
  });

  it("names an unsure contact in a room once", () => {
    const [contact, other] = fridge("on") as [FixtureEntity, FixtureEntity];
    const hass = homeWith({ ...contact, area: "hall" }, { ...other, area: "hall" });
    for (const config of [SHOWN, HIDDEN]) expect(vouchedOf(hass, config).open).toEqual([FRIDGE]);
  });

  it("has contacts where the only one is unsure, and none in a home without any", () => {
    expect(vouchedOf(homeWith(...fridge("off")), HIDDEN).hasContacts).toBe(true);
    expect(vouchedOf(homeWith(), HIDDEN).hasContacts).toBe(false);
  });
});
