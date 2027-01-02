import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { adminOf, AREAS, configOf, deviceNamed, pageOf } from "../../../test/found";
import { many, reading } from "../../../test/homes/parts";
import { person } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import { restOf, type RestSource } from "./rest";
import { waitingIn } from "./waiting";

const NOW = new Date("2026-12-30T12:00:00Z");
const OLD = { updated: "2026-12-01T12:00:00Z" };
type Rest = Partial<FixtureEntity>;
const sensor = (device: string, key: string, more: Rest = {}): FixtureEntity => ({
  id: `sensor.${device}_${key}`,
  device,
  key,
  platform: `mystery_${device}`,
  ...more,
});
const classed = (device: string, ...classes: string[]): FixtureEntity[] =>
  classes.map((name) => sensor(device, name, { attributes: { device_class: name } }));
const all = (entities: FixtureEntity[], more: Rest): FixtureEntity[] =>
  entities.map((entity) => ({ ...entity, ...more }));

/** Nobody knows whose it is. */
const SCALE = [
  sensor("scale", "body_fat"),
  sensor("scale", "sleep"),
  person("ada", "home"),
  person("ben", "home"),
];
const METERS = many(3, (index) =>
  reading("power", `plug_${index}`, undefined, { platform: "mystery_plugs" }),
);
const POLLEN = [sensor("station", "pollen")];
const BASIN = classed("basin", "ph", "water");
const TANK = classed("tank", "volume_storage");

const hassOf = (entities: FixtureEntity[], language = "en"): HomeAssistant =>
  fixtureHass(AREAS, entities, language);
function sourcesIn(hass: HomeAssistant, topics?: TopicsConfig): RestSource[] {
  const { discovery, lines } = pageOf(hass, configOf(topics));
  const waiting = waitingIn(hass, discovery, lines, new Map(), NOW);
  return restOf(hass, discovery, undefined, waiting)?.sources ?? [];
}
/** What the rest says of each integration, or of each device of a carrier. */
const told = (
  entities: FixtureEntity[],
  topics?: TopicsConfig,
): Record<string, string | undefined> =>
  Object.fromEntries(
    sourcesIn(adminOf(hassOf(entities)), topics).flatMap(({ id, waits, devices }) =>
      devices ? devices.map((device) => [device.id, device.waits]) : [[id, waits]],
    ),
  );

describe("what waits in the rest", () => {
  it("has no current value", () => {
    expect(told(all(SCALE, OLD))).toEqual({ mystery_scale: "Health · No current value" });
    expect(told(all(TANK, OLD))).toEqual({
      mystery_tank: "Measures fill level, fits no topic · No current value",
    });
  });

  it("comes after other questions", () => {
    expect(told([...SCALE, ...METERS, ...POLLEN, ...TANK])).toEqual({
      mystery_scale: undefined,
      mystery_plugs: undefined,
      mystery_station: undefined,
      mystery_tank: "Measures fill level, fits no topic · Other questions come first",
    });
  });

  it("is shown elsewhere", () => {
    const hass = adminOf(hassOf(TANK));
    const found = pageOf(hass, configOf()).discovery;
    const discovery = { ...found, shown: new Set([TANK[0]!.id]) };
    const waiting = waitingIn(hass, discovery, [], new Map(), NOW);
    expect(restOf(hass, discovery, undefined, waiting)?.sources).toMatchObject([
      { waits: "Measures fill level, fits no topic · Already shown elsewhere" },
    ]);
  });

  it("is like something that was left out", () => {
    const tanks = ["one", "two"].flatMap((name) =>
      all(classed(name, "volume_storage"), { platform: "mqtt" }),
    );
    expect(told(tanks, { sources: { one: "leave_out" } })).toEqual({
      one: undefined,
      two: "Measures fill level, fits no topic · Settled by another choice",
    });
  });

  it("says nothing of what is a question, was decided or has no meaning", () => {
    const thing = sensor("thing", "x");
    expect(told([...SCALE, thing])).toEqual({ mystery_scale: undefined, mystery_thing: undefined });
    expect(told([...all(SCALE, OLD), thing], { owners: { scale: "person.ada" } })).toEqual({
      mystery_thing: undefined,
    });
    expect(told([...all(SCALE, OLD), thing], { fields: { health: "leave_out" } })).toEqual({
      mystery_thing: undefined,
    });
  });

  it("is named at the device of a carrier, which comes first", () => {
    const carried = all([...SCALE, ...many(3, (index) => sensor("car", `x${index}`))], {
      platform: "mqtt",
      ...OLD,
    });
    const [mqtt] = sourcesIn(adminOf(hassOf(carried)));
    expect(mqtt).toMatchObject({
      id: "mqtt",
      count: 5,
      waits: "Health · No current value",
      devices: [
        { id: "scale", count: 2, waits: "Health · No current value" },
        { id: "car", count: 3 },
      ],
    });
  });

  it("names several fields of an integration in one line, by their reason", () => {
    const own = (entities: FixtureEntity[]) => all(entities, { platform: "acme", ...OLD });
    expect(told(own([...SCALE, ...METERS]))).toEqual({
      acme: "Health, Energy · No current value",
    });
    const mixed = [
      ...own([...SCALE, ...classed("tank", "volume_storage", "ph")]),
      ...BASIN,
      ...METERS,
      ...POLLEN,
      ...classed("pool", "water").map((entity) => ({ ...entity, platform: "acme" })),
    ];
    expect(told(mixed)).toMatchObject({
      acme: "Health · Measures pH and fill level, fits no topic · No current value; Measures water use, fits no topic · Other questions come first",
    });
  });

  it("is only told to administrators, and private things are not even counted", () => {
    const plugs = all(METERS, OLD);
    const guest = sourcesIn(hassOf([...all(SCALE, OLD), ...plugs]));
    expect(guest).toEqual([{ id: "mystery_plugs", name: "mystery_plugs", count: 3 }]);
  });

  it("speaks German", () => {
    const [scale] = sourcesIn(adminOf(hassOf(all(SCALE, OLD), "de")));
    expect(scale!.waits).toBe("Gesundheit · Kein aktueller Wert");
  });
});

it("tells of thousands without a delay", () => {
  const carried = many(4000, (index) =>
    all(deviceNamed(`Meter ${index}`, classed(`meter_${index}`, index % 2 ? "water" : "gas")), {
      platform: "mqtt",
      ...OLD,
    }),
  );
  const hass = adminOf(hassOf(carried));
  const { discovery, lines } = pageOf(hass);
  const times = many(5, () => {
    const start = performance.now();
    const waiting = waitingIn(hass, discovery, lines, new Map(), NOW);
    expect(restOf(hass, discovery, undefined, waiting)!.sources[0]!.devices).toHaveLength(4000);
    return [performance.now() - start];
  });
  expect(Math.min(...times)).toBeLessThan(100);
});
