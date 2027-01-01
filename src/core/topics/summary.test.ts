import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { HOMES } from "../../../test/homes";
import { offline } from "../../../test/homes/changes";
import { largeHome } from "../../../test/homes/large-home";
import { detector, machine, many, single, unregistered } from "../../../test/homes/parts";
import { itemsOf, topicHass } from "../../../test/topics";
import { limit } from "../../../test/speed";
import { discoveryOf } from "../discovery/discovery";
import type { Tile } from "../discovery/layout";
import { buildHome } from "../home-model";
import type { HomeAssistant } from "../types";
import { householdOf } from "./household";
import { securityOf } from "./security";
import {
  countOf,
  summaryOf,
  untoldOf,
  type ShownHints,
  type Summary,
  type Untold,
} from "./summary";

const NOW = new Date("2026-12-29T18:20:00Z");
const CONFIG = { type: "x" };
const AREAS = { kitchen: "Kitchen", hall: "Hall" };

const named = (entity: FixtureEntity, state: string, name: string): FixtureEntity => ({
  ...entity,
  state,
  attributes: { ...entity.attributes, friendly_name: name },
});
const PARTS: Record<string, (state: string) => FixtureEntity> = {
  smoke: (state) => named(detector("smoke", "smoke", "hall"), state, "Smoke detector"),
  leak: (state) => named(detector("moisture", "leak", "kitchen"), state, "Leak"),
  door: (state) => named(detector("door", "door", "kitchen"), state, "Kitchen door"),
  other: (state) => named(detector("window", "other", "hall"), state, "Hall window"),
  hatch: (state) => named(detector("door", "hatch"), state, "Hatch"),
  alarm: (state) => named(single("alarm_control_panel", "alarm"), state, "Alarm system"),
};
const partsOf = (states: Record<string, string>): FixtureEntity[] =>
  Object.entries(states).map(([name, state]) => PARTS[name]!(state));
const plants = (needs: number, fine = 1): FixtureEntity[] => [
  ...many(needs, (index) => unregistered(`plant.dry_${index}`, "problem")),
  ...many(fine, (index) => unregistered(`plant.good_${index}`, "ok")),
];
const washer = (state: string): FixtureEntity[] => [
  {
    id: "sensor.washer",
    device: "washer",
    deviceName: "Washer",
    state,
    attributes: { device_class: "enum", options: ["off", "running", "finished"] },
  },
];

function tileOf(
  topic: Tile["topic"],
  entities: FixtureEntity[],
  language?: string,
): [HomeAssistant, Tile] {
  const hass = topicHass(entities, AREAS, language);
  const items = itemsOf(hass, { show: ["sensor.washer"] });
  const of = (...abilities: string[]) => items.filter(({ ability }) => abilities.includes(ability));
  const tile: Tile = {
    topic,
    household: of("program", "cleans", "wears", "care"),
    security: of("opens", "guards", "danger"),
  };
  return [hass, tile];
}
function summary(
  topic: Tile["topic"],
  entities: FixtureEntity[],
  language?: string,
  shownHints?: ShownHints,
): Summary {
  const [hass, tile] = tileOf(topic, entities, language);
  return summaryOf(hass, CONFIG, tile, NOW, [], shownHints);
}
const security = (states: Record<string, string>, language?: string): Summary =>
  summary("security", partsOf(states), language);

describe("the number in the bar", () => {
  const count = (entities: FixtureEntity[]): [number, boolean] => {
    const [hass, tile] = tileOf("home", entities);
    const { count, isWarning } = countOf(hass, CONFIG, tile, NOW);
    return [count, isWarning];
  };

  it.each<[Record<string, string>, number, boolean]>([
    [{ door: "on", other: "on" }, 2, false],
    [{ smoke: "on", leak: "on", door: "on" }, 3, true],
    [{ alarm: "triggered" }, 1, true],
    [{ alarm: "pending" }, 1, false],
    [{ alarm: "armed_away", door: "off", smoke: "off" }, 0, false],
    [
      { door: "unavailable", other: "unknown", smoke: "unavailable", alarm: "unavailable" },
      0,
      false,
    ],
  ])("counts %j as %i", (states, expected, isWarning) => {
    expect(count(partsOf(states))).toEqual([expected, isWarning]);
  });

  it("adds what needs the user", () => {
    expect(count([...partsOf({ door: "on" }), ...plants(2), ...washer("finished")])).toEqual([
      4,
      false,
    ]);
    expect(count([...plants(0), ...washer("running")])).toEqual([0, false]);
  });
});

describe("the tile Security", () => {
  it.each<[Record<string, string>, string, string]>([
    [{ smoke: "on", door: "on" }, "Smoke", "Hall · 1 open"],
    [{ smoke: "on", leak: "on" }, "Smoke", "Hall · Water: Kitchen"],
    [{ alarm: "triggered" }, "Alarm", "Triggered"],
    [{ door: "on", other: "unavailable" }, "1 open", "Kitchen · 1 not reachable"],
    [{ hatch: "on", door: "on", other: "off" }, "2 open", "Kitchen, Hatch"],
    [{ door: "on", alarm: "armed_away" }, "1 open", "Kitchen · Armed away"],
    [{ door: "unavailable" }, "1 not reachable", "Kitchen door"],
    [{ door: "unknown", smoke: "unavailable" }, "2 not reachable", "Kitchen door, Smoke detector"],
    [{ door: "off", smoke: "unavailable" }, "1 not reachable", "Smoke detector"],
    [{ door: "off" }, "All closed", "1 watched"],
    [{ door: "off", smoke: "off", alarm: "disarmed" }, "All closed", "1 watched · Disarmed"],
    [{ smoke: "off", leak: "off" }, "No danger", "2 watched"],
    [{ alarm: "armed_away" }, "Armed away", "Alarm system"],
    [{ alarm: "pending" }, "Pending", "Alarm system"],
    [{ alarm: "pending", door: "off", smoke: "off" }, "Pending", "Alarm system"],
    [{ alarm: "pending", door: "on" }, "Pending", "Alarm system · 1 open"],
    [{ alarm: "pending", smoke: "on" }, "Smoke", "Hall · Pending"],
  ])("%j says %s, %s", (states, figure, line) => {
    expect(security(states)).toMatchObject({ figure, line });
  });

  it("warns of danger only, and is quiet when there is nothing to say", () => {
    const look = (states: Record<string, string>): boolean[] => {
      const { isWarning, isQuiet } = security(states);
      return [isWarning, isQuiet];
    };
    expect(look({ smoke: "on", door: "on" })).toEqual([true, false]);
    expect(look({ door: "on" })).toEqual([false, false]);
    expect(look({ door: "unavailable" })).toEqual([false, false]);
    expect(look({ door: "off" })).toEqual([false, true]);
    expect(look({ door: "off", alarm: "pending" })).toEqual([false, false]);
  });

  it("speaks German", () => {
    expect(security({ door: "off" }, "de").figure).toBe("Alles zu");
    expect(security({ smoke: "off" }, "de").figure).toBe("Keine Gefahr");
    expect(security({ door: "on", other: "unavailable" }, "de")).toMatchObject({
      figure: "1 offen",
      line: "Kitchen · 1 nicht erreichbar",
    });
  });
});

describe("an open door whose lock cannot be reached", () => {
  it("is open, and the tile mentions the lock", () => {
    const front = [
      single("lock", "front", "hall", { state: "unavailable" }),
      { ...detector("door", "front", "hall"), id: "binary_sensor.contact", state: "on" },
    ];
    expect(summary("security", front)).toMatchObject({
      figure: "1 open",
      line: "Hall · 1 not reachable",
    });
  });
});

describe("a tile for both topics", () => {
  const line = (entities: FixtureEntity[], language?: string): string =>
    summary("home", [...partsOf({ door: "on" }), ...entities], language).line;

  it("names what needs the user behind what is more urgent", () => {
    expect(line(washer("finished"))).toBe("Kitchen · needs you: Washer");
    const several = [...washer("finished"), ...plants(1)];
    expect(line(several)).toBe("Kitchen · need you: Washer, plant.dry_1");
    expect(line(washer("finished"), "de")).toBe("Kitchen · braucht dich: Washer");
    expect(line(several, "de")).toBe("Kitchen · brauchen dich: Washer, plant.dry_1");
    expect(line(washer("off"))).toBe("Kitchen");
  });

  it("speaks of one name when two devices share it", () => {
    const ferns = many(2, (index) => named(unregistered(`plant.fern_${index}`), "problem", "Fern"));
    expect(line(ferns)).toBe("Kitchen · needs you: Fern");
  });
});

describe("the tile Household", () => {
  const household = (needs: number, language?: string): string =>
    summary("household", plants(needs), language).figure;

  it("counts what needs the user", () => {
    expect([household(3), household(1), household(0)]).toEqual([
      "3 need you",
      "1 needs you",
      "All done",
    ]);
    expect([household(3, "de"), household(1, "de"), household(0, "de")]).toEqual([
      "3 brauchen dich",
      "1 braucht dich",
      "Alles erledigt",
    ]);
  });

  it("is not done while a part of a device cannot be reached", () => {
    const bed = ["ok", "unavailable"].map((state, index) =>
      single("plant", `herb_${index}`, "kitchen", { device: "bed", deviceName: "Herbs", state }),
    );
    expect(summary("household", bed)).toMatchObject({ figure: "1 not reachable", line: "Herbs" });
  });

  it("names the devices, the most urgent first", () => {
    const { line, isWarning } = summary("household", [...plants(1), ...washer("finished")]);
    expect(line).toBe("Washer, plant.dry_1");
    expect(isWarning).toBe(false);
  });
});

describe("a shared tile", () => {
  const shared = (state: string, door: string, topic: Tile["topic"] = "home"): Summary =>
    summary(topic, [...washer(state), ...partsOf({ door })]);

  it("says the most urgent of all", () => {
    expect(shared("finished", "off").figure).toBe("1 needs you");
    expect(shared("off", "off")).toMatchObject({ figure: "All good", isQuiet: true });
    expect(shared("finished", "on")).toMatchObject({
      figure: "1 open",
      line: "Kitchen · needs you: Washer",
    });
    expect(shared("finished", "on", "security").figure).toBe("1 open");
  });

  it("keeps the words of its topic when another one is only a section", () => {
    expect(shared("off", "off", "security").figure).toBe("All closed");
    expect(shared("off", "off", "household").figure).toBe("All done");
  });

  it("is not good while the alarm system is pending", () => {
    const alarm = PARTS.alarm!("pending");
    expect(summary("home", [...washer("off"), alarm]).figure).toBe("Pending");
  });

  it("fits what is there", () => {
    expect(summary("home", plants(0)).figure).toBe("All done");
    expect(summary("home", partsOf({ door: "off" })).figure).toBe("All closed");
  });

  it("counts a device once that belongs to both", () => {
    const leak = { ...detector("moisture", "washer"), state: "unavailable" };
    const { figure } = summary("home", [...washer("unavailable"), leak]);
    expect(figure).toBe("1 not reachable");
  });
});

describe("what no tile says", () => {
  const untold = (entities: FixtureEntity[]): Untold | undefined => {
    const hass = topicHass(entities, AREAS);
    const discovery = discoveryOf(hass, CONFIG, buildHome(hass, CONFIG));
    return untoldOf(hass, CONFIG, discovery, [], NOW);
  };
  const topicOf = (entities: FixtureEntity[]): string | undefined => untold(entities)?.topic;
  const healthy = machine("dryer", "miele", "kitchen").map((part) => ({ ...part, state: "off" }));
  const silent = machine("dryer", "miele", "kitchen").map((part) => ({
    ...part,
    state: "unavailable",
  }));
  const windows = partsOf({ door: "unavailable", other: "unavailable" });

  it("belongs to the topic that reports, not to one that only has devices", () => {
    expect(topicOf([...healthy, ...windows])).toBe("security");
    expect(topicOf([...silent, ...partsOf({ door: "off" })])).toBe("household");
  });

  it("belongs to neither when both report", () => {
    expect(topicOf([...silent, ...windows])).toBe("home");
    expect(topicOf([...plants(1), ...windows])).toBe("home");
  });

  it("knows what its figure says of the building, not what stands behind it", () => {
    // In the order of their rooms.
    const ids = ["binary_sensor.other", "binary_sensor.door"];
    expect(untold(windows)).toMatchObject({ figure: "2 not reachable", saidSilent: ids });
    expect(untold([...silent, ...windows])).toMatchObject({
      figure: "3 not reachable",
      saidSilent: ids,
    });
    expect(untold([...plants(1), ...windows])).toMatchObject({
      figure: "1 needs you",
      saidSilent: [],
    });
    const alarm = PARTS.alarm!("pending");
    expect(untold([alarm, ...windows])).toMatchObject({ figure: "Pending", saidSilent: [] });
  });
});

describe("where the hints are shown", () => {
  const beside = (entities: FixtureEntity[], hasHints = true, language?: string): Summary =>
    summary("household", entities, language, { hasHints });

  it("a tile says what the card does not, such as that a machine is finished", () => {
    const home = [...washer("finished"), ...plants(2)];
    expect(beside(home)).toMatchObject({ figure: "1 needs you", line: "Washer" });
    expect(summary("household", home).figure).toBe("3 need you");
  });

  it("a tile neither repeats the hints nor claims that all is done", () => {
    expect(beside(plants(2))).toMatchObject({ figure: "3 watched", line: "", isQuiet: true });
    expect(beside(plants(2), true, "de").figure).toBe("3 überwacht");
    // The hint is about something else, such as a battery.
    expect(beside(plants(0, 2)).figure).toBe("2 watched");
    expect(beside(plants(0, 2), false).figure).toBe("All done");
  });

  it("a shared tile does not claim that all is good", () => {
    const home = [...plants(0, 2), ...partsOf({ door: "off" })];
    expect(summary("home", home, "en", { hasHints: true }).figure).toBe("3 watched");
    expect(summary("home", home, "en", { hasHints: false }).figure).toBe("All good");
  });

  it("a tile still says what cannot be reached, without the devices that have a hint", () => {
    const silent = washer("unavailable");
    expect(beside([...silent, ...plants(1)])).toMatchObject({
      figure: "1 not reachable",
      line: "Washer",
    });
  });

  it("a tile still warns of a danger and says what is open", () => {
    const states = { smoke: "on", door: "on" };
    const tile = summary("security", partsOf(states), "en", { hasHints: true });
    expect(tile).toMatchObject({ figure: "Smoke", line: "Hall · 1 open", isWarning: true });
    const closed = summary("security", partsOf({ door: "off" }), "en", { hasHints: true });
    expect(closed.figure).toBe("All closed");
  });

  it("the chip for devices leaves out what the hints say", () => {
    const untold = (entities: FixtureEntity[]): Untold | undefined => {
      const hass = topicHass(entities, AREAS);
      const discovery = discoveryOf(hass, CONFIG, buildHome(hass, CONFIG));
      return untoldOf(hass, CONFIG, discovery, [], NOW, true);
    };
    expect(untold(plants(1))).toBeUndefined();
    const silent = partsOf({ door: "unavailable" });
    expect(untold([...plants(1), ...silent])).toMatchObject({
      figure: "1 not reachable",
      entities: ["binary_sensor.door"],
    });
  });
});

describe("in every home", () => {
  const tilesOf = (hass: HomeAssistant): Tile[] =>
    discoveryOf(hass, CONFIG, buildHome(hass, CONFIG)).layout.tiles;

  it.each(Object.keys(HOMES))("%s says nothing is good while all is offline or gone", (name) => {
    const home = HOMES[name]!();
    for (const hass of [offline(home), { ...home, states: {} }])
      for (const tile of tilesOf(home)) {
        const { figure, isQuiet } = summaryOf(hass, CONFIG, tile, NOW);
        expect(figure).toMatch(/^\d+ not reachable$/);
        expect(isQuiet).toBe(false);
      }
  });

  it("takes less than a millisecond with 4000 entities", () => {
    const hass = largeHome(3700);
    const tiles = tilesOf(hass);
    expect(tiles.length).toBeGreaterThan(0);
    const run = (): number => {
      const start = performance.now();
      for (const tile of tiles) {
        summaryOf(hass, CONFIG, tile, NOW);
        householdOf(hass, CONFIG, tile.household, NOW);
        securityOf(hass, CONFIG, tile.security, []);
      }
      return performance.now() - start;
    };
    const times = Array.from({ length: 60 }, run);
    // The fastest, because a busy computer only ever adds time.
    expect(Math.min(...times)).toBeLessThan(limit(1));
  });
});
