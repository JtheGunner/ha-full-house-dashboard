import { afterEach, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import type { FullHouseConfig } from "../core/config";
import type { Relation } from "../core/relations/types";
import { homeOf } from "./base-card";

const known = vi.hoisted(() => ({ relations: undefined as Relation[] | undefined }));
vi.mock("../core/relations/store", () => ({ relationsOf: () => known.relations }));
afterEach(() => (known.relations = undefined));

it("draws a device in its room as soon as it is found out, and only then anew", () => {
  const config: FullHouseConfig = { type: "custom:full-house" };
  const hass = fixtureHass({ hall: "Hall" }, [
    { id: "light.lost", device: "lost" },
    { id: "light.hall", device: "hall", area: "hall" },
  ]);
  const lightsOf = (): string[] => homeOf({ ...hass }, config).rooms[0]!.lights;
  expect(lightsOf()).toEqual(["light.hall"]);
  const together = { relation: "same_room", a: "light.lost", b: "light.hall" } as const;
  known.relations = [{ ...together, confidence: 0.9, shown: true, isSure: true }];
  expect(lightsOf()).toHaveLength(2);
  expect(homeOf({ ...hass }, config)).toBe(homeOf({ ...hass }, config));
});
