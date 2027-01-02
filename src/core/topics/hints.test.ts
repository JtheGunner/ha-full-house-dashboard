import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { detector, level, reading, single, unregistered, vacuum } from "../../../test/homes/parts";
import { withState } from "../../../test/mount";
import { topicHass } from "../../../test/topics";
import { hoursAgo, NOW, washer, type Says } from "../../../test/washer";
import type { FullHouseConfig } from "../config";
import { discoveryOf } from "../discovery/discovery";
import { buildHome } from "../home-model";
import { asTitle } from "../i18n";
import { canHaveHints, hasHints, hintsOf, type Hint, type HintSource } from "./hints";
import { followReports, forgetLastReports } from "./last-report";

const AREAS = { bath: "Bathroom", hall: "Hall", kitchen: "Kitchen" };

type Settings = Partial<FullHouseConfig>;

function sourceOf(
  entities: FixtureEntity[],
  settings: Settings = {},
  language?: string,
): HintSource {
  const hass = topicHass(entities, AREAS, language);
  const config = { type: "x", ...settings };
  const home = buildHome(hass, config);
  return { hass, config, home, discovery: discoveryOf(hass, config, home), now: NOW };
}
const hints = (entities: FixtureEntity[], settings?: Settings, language?: string): Hint[] =>
  hintsOf(sourceOf(entities, settings, language));
const brief = (list: Hint[]): string[] =>
  list.map(({ name, text, value }) => [name, text, ...(value ? [value] : [])].join(" | "));

const battery = (name: string, state: string, area?: string): FixtureEntity =>
  reading("battery", name, area, { deviceName: asTitle(name), state, category: "diagnostic" });
const smoke = (state = "on", area = "hall"): FixtureEntity => ({
  ...detector("smoke", "smoke", area),
  deviceName: "Detector",
  state,
});
const ink = (state: string, name = "Black"): FixtureEntity =>
  level("marker", "printer", "hall", {
    id: `sensor.printer_${name.toLowerCase()}`,
    name,
    deviceName: "Printer",
    state,
  });
/** As Home Assistant's own integration describes a plant. */
const fern = (problem: string, attributes: Record<string, unknown> = {}): FixtureEntity => ({
  ...unregistered("plant.fern", "problem"),
  attributes: { friendly_name: "Fern", problem, ...attributes },
});
const machine = (says: Says): FixtureEntity[] => washer({ time: "42", ...says });
const robot = (state: string): FixtureEntity[] =>
  vacuum("robot", "hall").map((entity) => ({
    ...entity,
    deviceName: "Robot",
    state: entity.id === "vacuum.robot" ? state : "80",
  }));

describe("what becomes a hint", () => {
  it("has none for a browser that shows the dashboard, unless it is wanted", () => {
    const browser = { ...battery("browser", "8"), platform: "browser_mod" };
    const source = sourceOf([browser]);
    expect(hintsOf(source)).toEqual([]);
    expect(canHaveHints(source.home, source.discovery)).toBe(false);
    expect(brief(hints([browser], { topics: { show: [browser.id] } }))).toEqual([
      "Browser | Battery low | 8 %",
    ]);
  });

  it("collects danger, faults, upkeep, plants and batteries, the most urgent first", () => {
    const list = hints([
      battery("remote", "8", "hall"),
      fern("moisture low"),
      ink("5"),
      ...machine({ state: "off", due: ["Descale"] }),
      ...robot("error"),
      smoke(),
    ]);
    expect(brief(list)).toEqual([
      "Detector | Smoke | Hall",
      "Robot | Error",
      "Washing machine | Maintenance due",
      "Printer | Black due | 5 %",
      "Fern | Moisture too low",
      "Remote | Battery low | 8 %",
    ]);
    expect(list.map(({ isDanger }) => isDanger)).toEqual([true, false, false, false, false, false]);
  });

  it("sorts what is equally urgent by the order of the rooms", () => {
    const batteries = [battery("c", "5", "kitchen"), battery("n", "5"), battery("a", "5", "bath")];
    expect(hints(batteries).map(({ name }) => name)).toEqual(["A", "C", "N"]);
    const order = { room_order: ["kitchen", "bath"] };
    expect(hints(batteries, order).map(({ name }) => name)).toEqual(["C", "A", "N"]);
  });

  it("takes a machine that has stopped, not one that is finished", () => {
    expect(hints(machine({ state: "finished", changed: hoursAgo(1) }))).toEqual([]);
    expect(brief(hints(machine({ state: "interrupted", changed: hoursAgo(1) })))).toEqual([
      "Washing machine | Stopped",
    ]);
    expect(hints(machine({ state: "interrupted", changed: hoursAgo(13) }))).toEqual([]);
  });

  it("does not take what cannot be reached", () => {
    const silent = [
      battery("remote", "unavailable"),
      smoke("unavailable"),
      ...robot("unavailable"),
      fern("moisture unavailable"),
    ];
    expect(hints(silent)).toEqual([]);
  });

  it("does not take what services and computers report", () => {
    const technical = [
      single("sensor", "tickets", undefined, { state: "4", service: true }),
      { ...detector("problem", "server"), state: "on" },
      { ...detector("running", "virtual_machine"), state: "off" },
    ];
    expect(hints(technical)).toEqual([]);
  });

  it("speaks German", () => {
    const list = [ink("5"), ink("3", "Cyan"), battery("remote", "8"), fern("moisture low")];
    expect(brief(hints(list, {}, "de"))).toEqual([
      "Printer | Cyan 3 % und 1 weiteres",
      "Fern | Feuchtigkeit zu niedrig",
      "Remote | Batterie schwach | 8 %",
    ]);
    expect(brief(hints([ink("5")], {}, "de"))).toEqual(["Printer | Black fällig | 5 %"]);
  });
});

describe("a device with several reasons", () => {
  it("has one hint for each problem", () => {
    const list = hints(machine({ state: "interrupted", changed: hoursAgo(1), due: ["Descale"] }));
    expect(brief(list)).toEqual(["Washing machine | Stopped", "Washing machine | Maintenance due"]);
    expect(new Set(list.map(({ key }) => key)).size).toBe(2);
  });

  it("has one hint for all its parts, with the amount apart from the name", () => {
    const [hint] = hints([ink("5"), ink("3", "Cyan"), ink("4", "Yellow")]);
    expect(hint).toMatchObject({
      text: "Cyan 3 % and 2 more",
      pieces: [{ name: "Cyan", amount: "3 % and 2 more" }],
      brief: "Cyan, Yellow, and Black due",
    });
    expect(hint!.value).toBeUndefined();
  });

  it("has one hint for everything a plant lacks", () => {
    expect(brief(hints([fern("moisture low, conductivity low")]))).toEqual([
      "Fern | Moisture too low · Nutrients too low",
    ]);
  });

  it("has one hint for two detectors of the same danger", () => {
    expect(hints([smoke(), { ...smoke(), id: "binary_sensor.smoke_2" }])).toHaveLength(1);
  });
});

describe("two detectors of one device", () => {
  it("say what the one reports that can be reached", () => {
    const second = { ...smoke(), id: "binary_sensor.smoke_2" };
    const source = sourceOf([smoke(), second]);
    followReports(source.hass, ["binary_sensor.smoke"]);
    const hass = withState(source.hass, "binary_sensor.smoke", "unavailable");
    expect(brief(hintsOf({ ...source, hass }))).toEqual(["Detector | Smoke | Hall"]);
    forgetLastReports();
  });
});

describe("the battery of a plant", () => {
  const plant = single("plant", "palm", "hall", {
    state: "problem",
    deviceName: "Palm",
    attributes: { problem: "moisture low, battery low" },
  });

  it("is one hint with that of its sensor", () => {
    expect(brief(hints([plant, battery("palm", "4", "hall")]))).toEqual([
      "Palm | Moisture too low",
      "Palm | Battery low | 4 %",
    ]);
  });

  it("is found through the sensors that the plant names", () => {
    const own = fern("battery low", { sensors: { battery: "sensor.probe_battery" } });
    const list = hints([own, battery("probe", "4", "hall")]);
    expect(brief(list)).toEqual(["Fern | Battery low | 4 %"]);
    expect(list[0]!.entity).toBe("plant.fern");
  });

  it("is also there when no sensor tells its level", () => {
    expect(brief(hints([fern("battery low")]))).toEqual(["Fern | Battery low"]);
  });

  it("is left out with its sensor, and its sensor stays without the plant", () => {
    const leaving = (id: string): string[] =>
      brief(hints([plant, battery("palm", "4", "hall")], { hints: { leave_out: [id] } }));
    expect(leaving("sensor.palm_battery")).toEqual(["Palm | Moisture too low"]);
    expect(leaving("plant.palm")).toEqual(["Palm | Battery low | 4 %"]);
  });
});

describe("the popup of a hint", () => {
  const opened = (...entities: FixtureEntity[]): string => hints(entities)[0]!.entity;

  it("is that of the device, whichever part reports the battery", () => {
    const tamper = { ...detector("tamper", "door", "hall"), id: "binary_sensor.door_tamper" };
    const door = detector("door", "door", "hall");
    expect(opened(tamper, door, battery("door", "8", "hall"))).toBe("binary_sensor.door");
    const contact = { ...detector("door", "gate"), id: "binary_sensor.a" };
    expect(opened(contact, single("lock", "gate"), battery("gate", "8"))).toBe("lock.gate");
  });

  it("is that of the battery of a phone, and not what its owner does", () => {
    const of = (id: string): FixtureEntity => ({
      ...{ id, device: "phone", deviceName: "Phone", platform: "mobile_app", state: "on" },
    });
    const tracker = { ...of("device_tracker.phone"), attributes: { source_type: "gps" } };
    expect(opened(of("binary_sensor.phone_focus"), tracker, battery("phone", "8"))).toBe(
      "sensor.phone_battery",
    );
  });

  it("is that of the battery for a device with nothing else", () => {
    expect(opened(battery("remote", "8"))).toBe("sensor.remote_battery");
  });

  it("does not use what is hidden", () => {
    const door = [detector("door", "door", "hall"), battery("door", "8", "hall")];
    expect(hints(door, { hide: ["binary_sensor.door"] })[0]!.entity).toBe("sensor.door_battery");
  });
});

describe("the hints that the user leaves out", () => {
  const leaving = (entities: FixtureEntity[], ...leave_out: string[]): string[] =>
    brief(hints(entities, { hints: { leave_out } }));

  it("go by the entity of the problem", () => {
    expect(leaving([battery("remote", "8")], "sensor.remote_battery")).toEqual([]);
    expect(leaving([fern("moisture low")], "plant.fern")).toEqual([]);
    const washing = machine({ state: "interrupted", changed: hoursAgo(1), due: ["Descale"] });
    expect(leaving(washing, "binary_sensor.washer_maintenance_due")).toEqual([
      "Washing machine | Stopped",
    ]);
    expect(leaving(washing, "sensor.washer_state")).toEqual(["Washing machine | Maintenance due"]);
    expect(leaving(robot("error"), "vacuum.robot")).toEqual([]);
  });

  it("leave the other parts of the device", () => {
    const parts = [ink("5"), ink("3", "Cyan")];
    expect(leaving(parts, "sensor.printer_cyan")).toEqual(["Printer | Black due | 5 %"]);
  });

  it("accept entries with an entity", () => {
    const leave_out = [{ entity: "sensor.remote_battery" }];
    expect(hints([battery("remote", "8")], { hints: { leave_out } })).toEqual([]);
  });

  it("are never dangers", () => {
    expect(leaving([smoke()], "binary_sensor.smoke")).toEqual(["Detector | Smoke | Hall"]);
  });

  it("still count where something says that all is done", () => {
    const settings = { hints: { leave_out: ["sensor.remote_battery"] } };
    expect(hasHints(sourceOf([battery("remote", "8")], settings))).toBe(true);
    expect(hasHints(sourceOf([battery("remote", "80")], settings))).toBe(false);
  });
});

describe("a topic that is hidden", () => {
  const home = [smoke(), fern("moisture low"), ...robot("error"), battery("remote", "8")];

  it.each([[["household"]], [["household", "security"]]] as const)(
    "%j takes its hints along, but neither dangers nor batteries",
    (hide) => {
      expect(brief(hints(home, { topics: { hide: [...hide] } }))).toEqual([
        "Detector | Smoke | Hall",
        "Remote | Battery low | 8 %",
      ]);
    },
  );
});

describe("an alarm system that went off", () => {
  it("is a danger, with its state", () => {
    const alarm = single("alarm_control_panel", "alarm", "hall", {
      state: "triggered",
      deviceName: "Alarm system",
    });
    expect(brief(hints([alarm]))).toEqual(["Alarm system | Alarm | Triggered"]);
  });
});
