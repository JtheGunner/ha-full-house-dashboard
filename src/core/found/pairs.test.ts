import { describe, expect, it } from "vitest";
import { fixtureHass, lampWithSwitch, LIGHT_PAIRS, PAIR } from "../../../test/fixture";
import { adminOf, AREAS, configOf, pageOf, press, written, type Page } from "../../../test/found";
import { many, reading } from "../../../test/homes/parts";
import { withState } from "../../../test/mount";
import type { FullHouseConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { leaveAllOut } from "./field-choices";
import { suggestionsOf, waitsFor, watchedForSuggestions } from "./suggestions";

const { switchId, lampId } = PAIR;
const KEY = `pair ${switchId}`;
const NAME = "Lamp and switch · Hall";

const home = (): HomeAssistant => adminOf(fixtureHass(AREAS, lampWithSwitch("hall")));
const discoveryIn = (hass: HomeAssistant, config: FullHouseConfig = configOf()) =>
  discoveryOf(hass, config, buildHome(hass, config));
const suggested = (hass: HomeAssistant, offered?: Map<string, string>): string[] =>
  suggestionsOf(hass, discoveryIn(hass), new Date(), offered).map(({ key }) => key);

describe("a lamp and its switch as a suggestion", () => {
  it("asks once the lamp is gone while the switch is off", () => {
    const hass = home();
    expect(suggested(hass)).toEqual([KEY]);
    expect(suggested(withState(hass, switchId, "on"))).toEqual([]);
    expect(suggested(withState(hass, lampId, "off"))).toEqual([]);
    expect(suggested(withState(hass, lampId, "unknown"))).toEqual([]);
    expect(watchedForSuggestions(discoveryIn(hass))).toEqual([switchId, lampId]);
  });

  it("stays once it was asked, and is no part of the rest", () => {
    const hass = withState(home(), switchId, "on");
    expect(suggested(hass, new Map([[KEY, KEY]]))).toEqual([KEY]);
    expect(waitsFor(hass, discoveryIn(hass), new Set(), new Date(), new Map())).toEqual([]);
  });

  it("is for administrators, and one of three at most", () => {
    expect(suggested({ ...home(), user: { is_admin: false } })).toEqual([]);
    const lamps = Object.fromEntries(
      many(4, (index): [string, string][] => [[`room${index}`, `Room ${index}`]]),
    );
    const entities = Object.keys(lamps).flatMap((area) =>
      lampWithSwitch(area).map((entity) => ({
        ...entity,
        id: `${entity.id}_${area}`,
        device: `${entity.device}_${area}`,
      })),
    );
    const meters = many(3, (index) => reading("power", `meter_${index}`));
    expect(suggested(adminOf(fixtureHass(lamps, [...entities, ...meters])))).toHaveLength(3);
  });
});

describe("the line of a lamp and its switch", () => {
  const question = "Does Wall switch give Arc lamp its power? Connected, they are one light.";
  const lineOf = (page: Page): string | undefined =>
    written(page).find((line) => line.startsWith("suggested"));
  const pairsAfter = (label: string): FullHouseConfig["light_pairs"] =>
    press(pageOf(home()), NAME, label).config.light_pairs;

  it("asks with both names and has two answers", () => {
    expect(lineOf(pageOf(home()))).toBe(`suggested: ${NAME} | ${question} [connect, keep_apart]`);
  });

  it("stores either answer", () => {
    expect(pairsAfter("connect")).toEqual(LIGHT_PAIRS);
    expect(pairsAfter("keep_apart")).toEqual({ [switchId]: false });
  });

  it("asks no more after an answer", () => {
    for (const light_pairs of [LIGHT_PAIRS, { [switchId]: false as const }])
      expect(lineOf(pageOf(home(), { ...configOf(), light_pairs }))).toBeUndefined();
  });

  it("stays apart when everything is left out, unless it was connected meanwhile", () => {
    const { subject } = pageOf(home()).lines.find(({ name }) => name === NAME)!;
    const change = leaveAllOut([subject!]);
    expect(change(configOf()).light_pairs).toEqual({ [switchId]: false });
    const connected = { ...configOf(), light_pairs: LIGHT_PAIRS };
    expect(change(connected)).toBe(connected);
  });
});
