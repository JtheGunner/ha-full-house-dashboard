import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { AREAS, configOf } from "../../../test/found";
import { many, reading, single } from "../../../test/homes/parts";
import type { FullHouseConfig } from "../config";
import { discoveryOf, type Discovery } from "../discovery/discovery";
import type { FieldName } from "../discovery/meanings";
import { buildHome } from "../home-model";
import { chooseField, chooseSource } from "../topics-edit";
import type { HomeAssistant } from "../types";
import { isCurrent, suggestionsOf } from "./suggestions";

const NOW = new Date("2026-12-30T12:00:00Z");
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const ago = (duration: number): string => new Date(NOW.getTime() - duration).toISOString();

type Rest = Partial<FixtureEntity>;
const sensor = (device: string, key: string, rest: Rest = {}): FixtureEntity => ({
  id: `sensor.${device}_${key}`,
  device,
  key,
  platform: `mystery_${device}`,
  ...rest,
});
const all = (entities: FixtureEntity[], rest: Rest): FixtureEntity[] =>
  entities.map((entity) => ({ ...entity, ...rest }));

const health = [sensor("scale", "body_fat"), sensor("scale", "sleep")];
const development = ["stars", "open_issues", "latest_release"].map((key) =>
  sensor("code", key, { service: true }),
);
const energy = many(3, (index) => reading("power", `meter_${index}`));
const environment = [sensor("station", "pollen")];
const media = [single("media_player", "music", undefined, { platform: "music", service: true })];
const pool = ["ph", "volume_flow_rate"].map((name) =>
  sensor("pool", name, { attributes: { device_class: name } }),
);
const tank = [sensor("tank", "level", { attributes: { device_class: "volume_storage" } })];
const everything = [
  ...tank,
  ...pool,
  ...media,
  ...environment,
  ...energy,
  ...development,
  ...health,
];

interface Asked {
  config?: FullHouseConfig;
  offered?: ReadonlySet<string>;
  isAdmin?: boolean;
  change?: (discovery: Discovery) => Discovery;
}
const homeOf = (entities: FixtureEntity[], isAdmin = true): HomeAssistant => ({
  ...fixtureHass(AREAS, entities),
  user: { is_admin: isAdmin },
});
function keysOf(
  entities: FixtureEntity[],
  { config = configOf(), offered, isAdmin, change = (found) => found }: Asked = {},
): string[] {
  const hass = homeOf(entities, isAdmin);
  const discovery = change(discoveryOf(hass, config, buildHome(hass, config)));
  return suggestionsOf(hass, discovery, NOW, offered).map(({ key }) => key);
}

describe("suggestionsOf", () => {
  it("names the field or the source", () => {
    const hass = homeOf([...health, ...pool]);
    const discovery = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
    expect(suggestionsOf(hass, discovery, NOW)).toEqual([
      { key: "field health", field: discovery.fields.fields[0] },
      { key: "source pool", source: discovery.fields.candidates[0] },
    ]);
  });

  it.each([
    ["health", health, 23 * HOUR, 25 * HOUR],
    ["development", development, 6 * DAY, 8 * DAY],
  ])("offers no %s that is outdated or unknown", (name, entities, fresh, old) => {
    expect(keysOf(all(entities, { updated: ago(fresh) }))).toEqual([`field ${name}`]);
    expect(keysOf(all(entities, { updated: ago(old) }))).toEqual([]);
    for (const state of ["unknown", "unavailable"])
      expect(keysOf(all(entities, { updated: ago(fresh), state }))).toEqual([]);
  });

  it("offers a field with one current source, and no candidate that is outdated", () => {
    const old = { updated: ago(8 * DAY) };
    expect(keysOf([...energy.slice(0, 1), ...all(energy.slice(1), old)])).toEqual(["field energy"]);
    expect(keysOf(all(pool, old))).toEqual([]);
    expect(keysOf([...pool.slice(0, 1), ...all(pool.slice(1), old)])).toEqual(["source pool"]);
  });

  it("offers at most three, and the next one when one is decided", () => {
    const of = (config?: FullHouseConfig) => keysOf(everything, { config });
    expect(of()).toEqual(["field health", "field development", "field energy"]);
    let config = chooseField(configOf(), "health", "leave_out");
    expect(of(config)).toEqual(["field development", "field energy", "field environment"]);
    for (const name of ["development", "energy", "environment"] as const)
      config = chooseField(config, name, "show");
    expect(of(config)).toEqual(["field media", "source pool", "source tank"]);
    expect(of(chooseSource(config, "pool", "leave_out"))).toEqual(["field media", "source tank"]);
  });

  it("offers nothing to somebody who is no administrator", () => {
    expect(keysOf(everything, { isAdmin: false })).toEqual([]);
    expect(keysOf(everything, { isAdmin: false, offered: new Set(["field health"]) })).toEqual([]);
    const hass = { ...homeOf(everything), user: undefined };
    const discovery = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
    expect(suggestionsOf(hass, discovery, NOW)).toEqual([]);
  });

  it("offers no clear, accepted or left-out field", () => {
    const steps = sensor("watch", "steps");
    const config = configOf({ fields: { health: "show", development: "leave_out" } });
    expect(keysOf([steps, ...health, ...development], { config })).toEqual([]);
  });

  it("offers nothing that is shown elsewhere", () => {
    const radio = all(media, { area: "kitchen" });
    const lamp = single("light", "lamp", "kitchen");
    expect(keysOf([lamp, ...media])).toEqual(["field media"]);
    expect(keysOf([lamp, ...radio])).toEqual([]);
    const change = (discovery: Discovery) => ({ ...discovery, shown: new Set([pool[0]!.id]) });
    expect(keysOf([...pool, ...tank], { change })).toEqual(["source tank"]);
  });

  describe("what was offered", () => {
    const offered = new Set(["field health", "source pool"]);
    const unknown = all([...health, ...pool], { state: "unknown" });

    it("stays while its values are unknown, but not once it is decided", () => {
      expect(keysOf(unknown)).toEqual([]);
      expect(keysOf(unknown, { offered })).toEqual(["field health", "source pool"]);
      const config = chooseSource(chooseField(configOf(), "health", "show"), "pool", "leave_out");
      expect(keysOf(unknown, { offered, config })).toEqual([]);
    });

    it("keeps its place when something more important comes", () => {
      expect(keysOf(everything, { offered: new Set(["source tank"]) })).toEqual([
        "field health",
        "field development",
        "source tank",
      ]);
    });
  });
});

describe("many devices of one integration", () => {
  const water = (count: number, platform: string): FixtureEntity[] =>
    many(count, (index) =>
      sensor(`meter_${index}`, "water", { platform, attributes: { device_class: "water" } }),
    );

  it("are one suggestion and leave room for others", () => {
    expect(keysOf([...water(300, "mystery_meters"), ...tank])).toEqual([
      "source mystery_meters",
      "source tank",
    ]);
  });

  it("are suggested one by one when the integration only carries them", () => {
    expect(keysOf([...water(300, "mqtt"), ...tank])).toEqual([
      "source meter_1",
      "source meter_2",
      "source meter_3",
    ]);
  });

  it("are asked about after one was left out when the integration only carries them", () => {
    const config = chooseSource(configOf(), "meter_1", "leave_out");
    expect(keysOf(water(3, "mqtt"), { config })).toEqual(["source meter_2", "source meter_3"]);
  });

  it("are not asked about together after one of them was left out", () => {
    const config = chooseSource(configOf(), "meter_1", "leave_out");
    expect(keysOf(water(300, "mystery_meters"), { config })).toEqual([]);
  });

  describe("beside a socket", () => {
    const socket = single("switch", "plug", undefined, { platform: "mystery_meters" });
    const mixed = [...water(300, "mystery_meters"), socket, ...tank];

    it("take one place at a time", () => {
      expect(keysOf(mixed)).toEqual(["source meter_1", "source tank"]);
      const config = chooseSource(configOf(), "meter_1", "environment");
      expect(keysOf(mixed, { config })).toEqual(["source meter_2", "source tank"]);
    });

    describe("once one of them was left out", () => {
      const without = (id: string) => chooseSource(configOf(), id, "leave_out");
      const flow = (device: string): FixtureEntity =>
        sensor(device, "flow", {
          platform: "mystery_meters",
          attributes: { device_class: "volume_flow_rate" },
        });

      it("are not asked about any more, until that is taken back", () => {
        const config = without("meter_1");
        expect(keysOf(mixed, { config })).toEqual(["source tank"]);
        expect(keysOf(mixed, { config: chooseSource(config, "meter_1") })).toEqual([
          "source meter_1",
          "source tank",
        ]);
      });

      it("are still a question where they measure something further", () => {
        const entities = [...mixed, flow("meter_7")];
        expect(keysOf(entities, { config: without("meter_1") })).toEqual([
          "source meter_7",
          "source tank",
        ]);
        expect(keysOf(entities, { config: without("meter_7") })).toEqual(["source tank"]);
      });

      it("compare what is measured, whatever the keys say", () => {
        const named = mixed.map((entity) =>
          entity.device === "meter_1" ? { ...entity, key: "sleep_water" } : entity,
        );
        expect(keysOf(named, { config: without("meter_1") })).toEqual(["source tank"]);
      });

      it("know the integration also on a device that others add to", () => {
        const added = sensor("meter_1", "rate", {
          platform: "mystery_router",
          attributes: { device_class: "data_rate" },
        });
        expect(keysOf([added, ...mixed], { config: without("meter_1") })).toEqual(["source tank"]);
      });

      it("stay as long as they were offered before", () => {
        const offered = new Set(["source meter_2"]);
        expect(keysOf(mixed, { offered, config: without("meter_1") })).toEqual([
          "source meter_2",
          "source tank",
        ]);
      });
    });

    it("keep what was offered, and add no other as long as that is undecided", () => {
      const offered = new Set(["source meter_2"]);
      expect(keysOf(mixed, { offered })).toEqual(["source meter_2", "source tank"]);
      const both = new Set(["source meter_2", "source meter_5"]);
      expect(keysOf(mixed, { offered: both })).toEqual([
        "source meter_2",
        "source meter_5",
        "source tank",
      ]);
    });

    it("pass over one without a current value", () => {
      const [first, ...others] = mixed;
      expect(keysOf([{ ...first!, state: "unknown" }, ...others])).toEqual([
        "source meter_2",
        "source tank",
      ]);
    });

    it("take a place beside a field of the same integration", () => {
      const meters = many(3, (index) =>
        reading("power", `plug_${index}`, undefined, { platform: "mystery_meters" }),
      );
      expect(keysOf([...mixed, ...meters])).toEqual([
        "field energy",
        "source meter_1",
        "source tank",
      ]);
    });
  });
});

describe("isCurrent", () => {
  const isScaleCurrent = (entities: FixtureEntity[], field: FieldName | undefined = "health") => {
    const hass = homeOf(entities);
    const [source] = discoveryOf(hass, configOf(), buildHome(hass, configOf())).fields.fields.find(
      ({ name }) => name === "health",
    )!.sources;
    return isCurrent(hass, source!, field, NOW);
  };
  const fresh = all(health, { updated: ago(HOUR) });
  const old = all(health, { updated: ago(3 * DAY) });
  const sync = (state: string, key = "last_sync", device_class = "timestamp"): FixtureEntity =>
    sensor("scale", key, { state, category: "diagnostic", attributes: { device_class } });

  it("treats a value of unknown age as current", () => {
    expect(isScaleCurrent(health)).toBe(true);
    expect(isScaleCurrent(all(health, { updated: "never" }))).toBe(true);
  });

  it("asks for the last change where the last update is missing", () => {
    expect(isScaleCurrent(all(health, { changed: ago(25 * HOUR) }))).toBe(false);
    expect(isScaleCurrent(all(health, { changed: ago(25 * HOUR), updated: ago(HOUR) }))).toBe(true);
  });

  it("gives everything but activity and health a week", () => {
    expect(isScaleCurrent(old)).toBe(false);
    expect(isScaleCurrent(old, "activity")).toBe(false);
    expect(isScaleCurrent(old, "development")).toBe(true);
    const hass = homeOf(old);
    const { sources } = discoveryOf(hass, configOf(), buildHome(hass, configOf())).fields
      .fields[0]!;
    expect(isCurrent(hass, sources[0]!, undefined, NOW)).toBe(true);
  });

  it("believes the last synchronisation more than the update", () => {
    expect(isScaleCurrent([...fresh, sync(ago(2 * DAY))])).toBe(false);
    expect(isScaleCurrent([...old, sync(ago(HOUR))])).toBe(true);
    expect(isScaleCurrent([...old, sync(ago(HOUR), "device_last_synced")])).toBe(true);
    expect(isScaleCurrent([...old, sync("2026-12-30", "last_update", "date")])).toBe(true);
    expect(isScaleCurrent([...all(health, { state: "unknown" }), sync(ago(HOUR))])).toBe(false);
  });

  it("takes a date without a time for the end of that day", () => {
    const on = (date: string) => isScaleCurrent([...old, sync(date, "last_sync", "date")]);
    expect(on("2026-12-29")).toBe(true);
    expect(on("2026-12-27")).toBe(false);
  });

  it.each([
    ["last_sync", true],
    ["last_synced", true],
    ["last_synchronization", true],
    ["last_update", true],
    ["firmware_last_update", false],
    ["last_update_check", false],
    ["last_sync_time", true],
    ["last_sync_status_changed", true],
  ])("knows by the key whether %s is a synchronisation", (key, isSync) => {
    expect(isScaleCurrent([...old, sync(ago(HOUR), key)])).toBe(isSync);
  });

  it("takes a synchronisation in the future for one of now", () => {
    expect(isScaleCurrent([...old, sync(ago(-2 * DAY))])).toBe(true);
  });

  it.each(["unknown", "unavailable", "", "soon", "7"])(
    "asks for the update when the last synchronisation is %j",
    (state) => {
      expect(isScaleCurrent([...fresh, sync(state)])).toBe(true);
      expect(isScaleCurrent([...old, sync(state)])).toBe(false);
    },
  );

  it("does not take another time for a synchronisation", () => {
    expect(isScaleCurrent([...old, sync(ago(HOUR), "sleep_end")])).toBe(false);
    expect(isScaleCurrent([...old, sync(ago(HOUR), "last_sync_duration", "duration")])).toBe(false);
  });
});
