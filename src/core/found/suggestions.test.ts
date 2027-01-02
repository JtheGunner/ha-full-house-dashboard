import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { AREAS, configOf } from "../../../test/found";
import { many, reading, single } from "../../../test/homes/parts";
import { person } from "../../../test/presence";
import type { FullHouseConfig } from "../config";
import { discoveryOf, type Discovery } from "../discovery/discovery";
import type { FieldName } from "../discovery/meanings";
import { buildHome } from "../home-model";
import { chooseField, chooseOwner, chooseSource } from "../topics-edit";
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

/** A scale of one of two people. */
const health = [
  sensor("scale", "body_fat"),
  sensor("scale", "sleep"),
  person("alex", "home"),
  person("robin", "home"),
];
const energy = many(3, (index) => reading("power", `meter_${index}`));
const environment = [sensor("station", "pollen")];
const media = [single("media_player", "music", undefined, { platform: "music", service: true })];
const pool = ["ph", "volume_flow_rate"].map((name) =>
  sensor("pool", name, { attributes: { device_class: name } }),
);
const tank = [sensor("tank", "level", { attributes: { device_class: "volume_storage" } })];
const everything = [...tank, ...pool, ...media, ...environment, ...energy, ...health];

interface Asked {
  config?: FullHouseConfig;
  /** The keys of what the page has shown. */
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
  { config = configOf(), offered = new Set(), isAdmin, change = (found) => found }: Asked = {},
): string[] {
  const hass = homeOf(entities, isAdmin);
  const discovery = change(discoveryOf(hass, config, buildHome(hass, config)));
  const keys = new Map([...offered].map((key) => [key, key]));
  return suggestionsOf(hass, discovery, NOW, keys).map(({ key }) => key);
}

describe("suggestionsOf", () => {
  it("names the device of somebody or the source", () => {
    const hass = homeOf([...health, ...pool]);
    const discovery = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
    expect(suggestionsOf(hass, discovery, NOW)).toEqual([
      { key: "source scale", device: discovery.personal[0] },
      { key: "source pool", sources: [discovery.fields.candidates[0]] },
    ]);
  });

  it.each([
    ["source scale", health, 23 * HOUR, 25 * HOUR],
    ["field environment", environment, 6 * DAY, 8 * DAY],
  ])("offers no %s that is outdated or unknown", (key, entities, fresh, old) => {
    expect(keysOf(all(entities, { updated: ago(fresh) }))).toEqual([key]);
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
    expect(of()).toEqual(["source scale", "field energy", "field environment"]);
    let config = chooseSource(configOf(), "scale", "leave_out");
    expect(of(config)).toEqual(["field energy", "field environment", "field media"]);
    for (const name of ["energy", "environment"] as const)
      config = chooseField(config, name, "show");
    expect(of(config)).toEqual(["field media", "source pool", "source tank"]);
    expect(of(chooseSource(config, "pool", "leave_out"))).toEqual(["field media", "source tank"]);
  });

  it("offers nothing to somebody who is no administrator", () => {
    expect(keysOf(everything, { isAdmin: false })).toEqual([]);
    expect(keysOf(everything, { isAdmin: false, offered: new Set(["source scale"]) })).toEqual([]);
    const hass = { ...homeOf(everything), user: undefined };
    const discovery = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
    expect(suggestionsOf(hass, discovery, NOW)).toEqual([]);
  });

  it("offers no clear or left-out field, and no device whose owner is known", () => {
    const steps = sensor("watch", "steps");
    const code = ["stars", "open_issues", "latest_release"].map((key) => sensor("code", key));
    const config = configOf({
      fields: { environment: "leave_out" },
      owners: { scale: "person.alex", watch: "person.alex" },
    });
    expect(keysOf([steps, ...code, ...health, ...environment], { config })).toEqual([]);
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
    const offered = new Set(["source scale", "source pool"]);
    const unknown = all([...health, ...pool], { state: "unknown" });

    it("stays while its values are unknown, but not once it is decided", () => {
      expect(keysOf(unknown)).toEqual([]);
      expect(keysOf(unknown, { offered })).toEqual(["source scale", "source pool"]);
      const config = chooseSource(
        chooseOwner(configOf(), "scale", "person.alex"),
        "pool",
        "leave_out",
      );
      expect(keysOf(unknown, { offered, config })).toEqual([]);
    });

    it("keeps its place when something more important comes", () => {
      expect(keysOf(everything, { offered: new Set(["source tank"]) })).toEqual([
        "source scale",
        "field energy",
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

  it.each(["mqtt", "esphome", "template", "zha", ""])(
    "are one suggestion also when %j only carries them",
    (platform) => {
      const meters = `alike ${platform} water`;
      expect(keysOf([...water(300, platform), ...tank])).toEqual([meters, "source tank"]);
      expect(keysOf([...water(300, platform), ...all(tank, { platform })])).toEqual([
        meters,
        "source tank",
      ]);
    },
  );

  it("are one suggestion as helpers without a device", () => {
    const helpers = ["daily", "weekly", "monthly"].map((key) => ({
      ...sensor("water", key, {
        platform: "utility_meter",
        attributes: { device_class: "water" },
      }),
      device: undefined,
    }));
    expect(keysOf([...helpers, ...tank])).toEqual(["alike utility_meter water", "source tank"]);
  });

  it("have all their sources in it", () => {
    const hass = homeOf(water(300, "mqtt"));
    const { fields, ...found } = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
    const [suggestion] = suggestionsOf(hass, { ...found, fields }, NOW);
    expect(suggestion!.sources).toEqual(fields.candidates);
  });

  it("are no question any more once one was left out, also when a new one comes", () => {
    const config = chooseSource(configOf(), "meter_1", "leave_out");
    expect(keysOf(water(1, "mqtt"), { config })).toEqual([]);
    expect(keysOf([...water(3, "mqtt"), ...tank], { config })).toEqual(["source tank"]);
    const further = sensor("meter_3", "gas", {
      platform: "mqtt",
      attributes: { device_class: "gas" },
    });
    expect(keysOf([...water(3, "mqtt"), further], { config })).toEqual(["source meter_3"]);
  });

  it("are current as long as one of them is", () => {
    const [first, ...others] = water(3, "mqtt");
    const old = all(others, { updated: ago(8 * DAY) });
    expect(keysOf([first!, ...old])).toEqual(["alike mqtt water"]);
    expect(keysOf(all([first!, ...old], { state: "unknown" }))).toEqual([]);
  });

  it("are asked about without those that are shown elsewhere", () => {
    const hass = homeOf(water(3, "mqtt"));
    const discovery = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
    const shown = new Set(["sensor.meter_2_water"]);
    const [suggestion] = suggestionsOf(hass, { ...discovery, shown }, NOW);
    expect(suggestion!.sources!.map(({ id }) => id)).toEqual(["meter_1", "meter_3"]);
  });

  it("stay offered when a second one comes or goes", () => {
    const old = { state: "unknown" };
    const one = new Set(["source meter_1"]);
    expect(keysOf(all(water(2, "mqtt"), old), { offered: one })).toEqual(["source meter_1"]);
    const both = new Set(["alike mqtt water"]);
    expect(keysOf(all(water(1, "mqtt"), old), { offered: both })).toEqual(["alike mqtt water"]);
  });

  describe("whose suggestion was offered", () => {
    const old = { state: "unknown" };
    const socket = single("switch", "plug", undefined, { platform: "acme" });

    it("keep it when they become one for the whole integration, and when they are parted", () => {
      const one = new Set(["source meter_2"]);
      expect(keysOf(all(water(2, "acme"), old), { offered: one })).toEqual(["source meter_2"]);
      const acme = new Set(["source acme"]);
      const parted = [...all(water(2, "acme"), old), socket];
      expect(keysOf(parted, { offered: acme })).toEqual(["source acme"]);
    });

    it("keep only one line for it when they are parted by what they measure", () => {
      const gas = sensor("boiler", "gas", {
        platform: "acme",
        attributes: { device_class: "gas" },
      });
      const offered = new Set(["source acme"]);
      expect(keysOf([...water(2, "acme"), gas, socket, ...tank], { offered })).toEqual([
        "source acme",
        "source tank",
      ]);
    });

    it("never share a key", () => {
      const offered = new Map([
        ["alike mqtt water", "source meter_1"],
        ["source meter_1", "source meter_1"],
      ]);
      const flow = sensor("meter_1", "flow", {
        platform: "mqtt",
        attributes: { device_class: "volume_flow_rate" },
      });
      const hass = homeOf([...water(3, "mqtt"), flow]);
      const discovery = discoveryOf(hass, configOf(), buildHome(hass, configOf()));
      const found = suggestionsOf(hass, discovery, NOW, offered);
      expect(found).toHaveLength(2);
      expect(new Set(found.map(({ key }) => key)).size).toBe(2);
      const kept = found.find(({ key }) => key === "source meter_1");
      expect(kept!.sources!.map(({ id }) => id)).toEqual(["meter_2", "meter_3"]);
    });
  });

  describe("with values of two integrations", () => {
    const gas = (device: string, platform: string): FixtureEntity =>
      sensor(device, "gas", { platform, attributes: { device_class: "gas" } });
    const both = [...water(1, "mqtt"), gas("meter_1", "other")];
    const config = chooseSource(configOf(), "meter_1", "leave_out");

    it("answer for each integration only with what it measures itself", () => {
      expect(keysOf([...both, gas("a", "mqtt")], { config })).toEqual(["source a"]);
      expect(keysOf([...both, gas("a", "other")], { config })).toEqual([]);
      const second = both.map((entity) => ({
        ...entity,
        id: `${entity.id}_2`,
        device: "meter_2",
      }));
      expect(keysOf([...both, ...second], { config })).toEqual([]);
    });

    it("are not alike when the values come from the other one", () => {
      const swapped = [
        ...all(water(1, "other"), { id: "sensor.b_water", device: "b" }),
        gas("b", "mqtt"),
      ];
      expect(keysOf([...both, ...swapped])).toEqual(["source meter_1", "source b"]);
    });
  });

  describe("of different kinds", () => {
    const kinds = (platform: string, ...classes: string[]): FixtureEntity[] =>
      classes.flatMap((name) =>
        many(2, (index) =>
          sensor(`${name}_${index}`, "value", { platform, attributes: { device_class: name } }),
        ),
      );
    const four = kinds("mqtt", "water", "gas", "ph", "monetary");

    it("take turns with another integration", () => {
      expect(keysOf(four)).toEqual(["alike mqtt water", "alike mqtt gas", "alike mqtt ph"]);
      expect(keysOf([...four, ...tank])).toEqual([
        "alike mqtt water",
        "alike mqtt gas",
        "source tank",
      ]);
      expect(keysOf([...four, ...kinds("zha", "volume", "precipitation"), ...tank])).toEqual([
        "alike mqtt water",
        "alike zha volume",
        "source tank",
      ]);
    });

    it("have had their turn with what was offered", () => {
      const offered = new Set(["alike mqtt ph", "alike mqtt monetary"]);
      expect(keysOf([...four, ...tank], { offered })).toEqual([
        "alike mqtt ph",
        "alike mqtt monetary",
        "source tank",
      ]);
    });

    it("come after the fields", () => {
      expect(keysOf([...four, ...health, ...energy, ...tank])).toEqual([
        "source scale",
        "field energy",
        "alike mqtt water",
      ]);
    });
  });

  it("are not asked about together after one of them was left out", () => {
    const config = chooseSource(configOf(), "meter_1", "leave_out");
    expect(keysOf(water(300, "mystery_meters"), { config })).toEqual([]);
  });

  describe("beside a socket", () => {
    const socket = single("switch", "plug", undefined, { platform: "mystery_meters" });
    const mixed = [...water(300, "mystery_meters"), socket, ...tank];

    const METERS = "alike mystery_meters water";

    it("are one suggestion, and one kind at a time", () => {
      expect(keysOf(mixed)).toEqual([METERS, "source tank"]);
      const gas = sensor("gas", "use", {
        platform: "mystery_meters",
        attributes: { device_class: "gas" },
      });
      expect(keysOf([...mixed, gas])).toEqual([METERS, "source tank"]);
      const config = chooseSource(configOf(), "gas", "environment");
      expect(keysOf([...mixed, gas], { config })).toEqual([METERS, "source tank"]);
      const without = chooseSource(configOf(), "meter_1", "leave_out");
      expect(keysOf([...mixed, gas], { config: without })).toEqual(["source tank", "source gas"]);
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
          METERS,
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

    it("take a place beside a field of the same integration", () => {
      const meters = many(3, (index) =>
        reading("power", `plug_${index}`, undefined, { platform: "mystery_meters" }),
      );
      expect(keysOf([...mixed, ...meters])).toEqual(["field energy", METERS, "source tank"]);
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
