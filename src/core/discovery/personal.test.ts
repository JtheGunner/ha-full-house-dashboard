import { describe, expect, it } from "vitest";
import {
  ADA,
  BEN,
  discover,
  homeWith,
  measured,
  NOW,
  phone,
  scale,
  sleepMat,
  watch,
} from "../../../test/activity";
import type { FixtureEntity } from "../../../test/fixture";
import { person, tracker } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import { suggestionsOf } from "../found/suggestions";
import { hasPageValues, isHiddenValue, type PersonalDevice } from "./personal";
import type { Fact } from "./inventory";
import { isHiddenAlone, isSyncTime, kindOf } from "./value-kinds";

const found = (entities: FixtureEntity[], topics?: TopicsConfig): PersonalDevice[] =>
  discover(homeWith(entities), topics).discovery.personal;
const owners = (entities: FixtureEntity[], topics?: TopicsConfig) =>
  Object.fromEntries(found(entities, topics).map(({ id, owner }) => [id, owner]));

const fact = (key: string, unit = "", deviceClass = "", rest: Partial<Fact> = {}): Fact => ({
  ...{ id: "sensor.x", domain: "sensor", platform: "x", stateClass: "", options: [] },
  ...{ features: 0, position: 0 },
  key,
  unit,
  deviceClass,
  ...rest,
});

describe("the kind of a value", () => {
  it.each([
    ["steps", fact("steps", "steps")],
    ["steps", fact("activity_steps_today", "steps")],
    ["steps", fact("", "steps")],
    ["distance", fact("", "km", "distance")],
    ["floors", fact("floors_ascended", "floors")],
    ["floors", fact("", "floors")],
    ["calories", fact("active_calories_burnt_today", "calories")],
    ["resting_pulse", fact("resting_heart_rate", "bpm")],
    ["pulse", fact("heart_pulse", "bpm")],
    ["weight", fact("", "kg", "weight")],
    ["asleep", fact("total_sleep_time", "h", "duration")],
    ["asleep", fact("sleep_asleep", "min", "duration")],
    ["deep", fact("deep_sleep", "s", "duration")],
    ["rem", fact("sleep_rem", "min")],
    ["light", fact("light_sleep", "s")],
    ["awake", fact("sleep_awake", "min")],
    ["sleep_start", fact("sleep_start_time", "", "timestamp")],
    ["sleep_end", fact("sleep_end_time", "", "timestamp")],
  ])("is %s", (kind, value) => expect(kindOf(value)).toBe(kind));

  it.each([
    ["a goal", fact("step_goal", "steps")],
    ["all energy of a day", fact("total_calories", "kcal", "energy")],
    ["a height", fact("elevation", "m", "distance")],
    ["floors down", fact("floors_descended", "floors")],
    ["variability", fact("heart_rate_variability", "ms")],
    ["an average", fact("average_heart_rate", "bpm")],
    ["muscles", fact("muscle_mass", "kg", "weight")],
    ["food", fact("total_fat", "g", "weight")],
    ["time in bed", fact("sleep_in_bed", "min", "duration")],
    ["falling asleep", fact("sleep_to_fall_asleep", "min", "duration")],
    ["a setting", fact("steps", "steps", "", { category: "config" })],
  ])("is none for %s", (_, value) => expect(kindOf(value)).toBeUndefined());

  it("knows a synchronisation by its key and not every time", () => {
    expect(isSyncTime(fact("last_sync_time", "", "timestamp"))).toBe(true);
    expect(isSyncTime(fact("firmware_last_update", "", "timestamp"))).toBe(false);
  });
});

describe("devices that tell about a person", () => {
  it("are recognised in several shapes, whatever their integration is called", () => {
    const devices = found([...watch(), ...phone(), ...scale(), ...sleepMat(), ADA]);
    const kinds = Object.fromEntries(
      devices.map((device) => [device.id, Object.keys(device.kinds).sort().join(" ")]),
    );
    expect(kinds).toEqual({
      watch:
        "asleep awake calories deep distance floors light rem resting_pulse sleep_end sleep_start steps",
      phone: "distance steps",
      scale: "weight",
      mat: "deep light rem",
    });
    expect(devices.every(hasPageValues)).toBe(true);
    const syncs = devices.find(({ id }) => id === "watch")!.syncs;
    expect(syncs).toEqual(["sensor.band_last_sync_time"]);
  });

  it("belong to the only person of a home", () => {
    expect(owners([...watch(), ...scale(), ADA])).toEqual({
      watch: "person.ada",
      scale: "person.ada",
    });
  });

  it("belong to whom a tracker on the same device is assigned, and to nobody else", () => {
    expect(owners([...watch(), ...phone(), ADA, BEN])).toEqual({
      watch: undefined,
      phone: "person.ada",
    });
  });

  it("belong to nobody when two people share the tracker, or there is no person", () => {
    const cleo = person("cleo", "home", ["phone"]);
    expect(owners([...phone(), ADA, cleo])).toEqual({ phone: undefined });
    expect(owners(watch())).toEqual({ watch: undefined });
  });

  it("do not belong to somebody because of a name", () => {
    const named = watch().map((entity) => ({ ...entity, deviceName: "Watch of Ada" }));
    expect(owners([...named, ADA, BEN])).toEqual({ watch: undefined });
  });

  it("belong to whom the user names, until that person is gone", () => {
    const entities = [...watch(), ...phone(), ADA, BEN];
    const chosen = { watch: "person.ben", phone: "person.ben" };
    expect(owners(entities, { owners: chosen })).toEqual(chosen);
    expect(owners(entities, { owners: { watch: "person.zoe" } }).watch).toBeUndefined();
  });

  it("belong to nobody once the person whom the user named is gone, also with one person left", () => {
    const topics = { owners: { watch: "person.ada", phone: "person.ada" } };
    const entities = [...watch(), ...phone(), BEN];
    expect(owners(entities, topics)).toEqual({ watch: undefined, phone: undefined });
    const hass = homeWith(entities, { user: "ben", isAdmin: true });
    const { discovery } = discover(hass, topics);
    expect(isHiddenValue(hass, discovery, "sensor.watch_steps")).toBe(true);
    const asked = suggestionsOf(hass, discovery, NOW, new Map());
    expect(asked.map(({ device }) => device?.id)).toEqual(["watch", "phone"]);
  });

  it("are none once they are left out", () => {
    expect(found([...watch(), ADA], { sources: { watch: "leave_out" } })).toEqual([]);
  });
});

describe("a device that is not one of a person", () => {
  const about = (id: string, device: string, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    ...{ id, device, key: id.split(".")[1]!.replace(`${device}_`, "") },
    ...more,
  });
  const temperature = (device: string) =>
    measured(device, "temperature", "21", { unit: "°C", kind: "temperature" });
  const AIR_CONDITIONER = [
    about("climate.ac", "ac"),
    temperature("ac"),
    measured("ac", "sleep_timer", "30", { unit: "min", kind: "duration" }),
    about("binary_sensor.ac_sleep_mode", "ac"),
    about("binary_sensor.ac_window", "ac", { attributes: { device_class: "window" } }),
  ];
  const RADAR = [
    about("binary_sensor.radar_presence", "radar", { attributes: { device_class: "occupancy" } }),
    temperature("radar"),
    measured("radar", "heart_rate", "62", { unit: "bpm" }),
  ];
  const hiddenOf = (entities: FixtureEntity[], topics?: TopicsConfig): string[] => {
    const hass = homeWith([...entities, ADA, BEN], { isAdmin: true });
    const { discovery } = discover(hass, topics);
    return entities.map(({ id }) => id).filter((id) => isHiddenValue(hass, discovery, id));
  };

  it("keeps everything of an air conditioner that has a timer for the night", () => {
    expect(hiddenOf(AIR_CONDITIONER)).toEqual([]);
    expect(hiddenOf(AIR_CONDITIONER, { sources: { ac: "leave_out" } })).toEqual([]);
  });

  it("hides only the pulse that a radar in a room feels", () => {
    expect(hiddenOf(RADAR)).toEqual(["sensor.radar_heart_rate"]);
    expect(hiddenOf(RADAR, { sources: { radar: "leave_out" } })).toEqual([
      "sensor.radar_heart_rate",
    ]);
    expect(hiddenOf(RADAR, { sources: { radar: "environment" } })).toEqual([
      "sensor.radar_heart_rate",
    ]);
  });

  it("hides only what a radar tells about somebody, also when that is much", () => {
    const more = [
      ...RADAR,
      measured("radar", "respiratory_rate", "14", { unit: "1/min" }),
      measured("radar", "target_distance", "2", { unit: "m", kind: "distance" }),
      measured("radar", "illuminance", "120", { unit: "lx", kind: "illuminance" }),
    ];
    expect(hiddenOf(more)).toEqual(["sensor.radar_heart_rate", "sensor.radar_respiratory_rate"]);
    expect(found(more)).toEqual([]);
  });

  it("is none that lies in a bed, or that tells of a night or of steps", () => {
    const inBed = (key: string) =>
      about(`binary_sensor.mat_${key}`, "mat", { attributes: { device_class: "occupancy" } });
    const body = [
      measured("mat", "heart_rate", "58", { unit: "bpm" }),
      measured("mat", "respiratory_rate", "14", { unit: "1/min" }),
    ];
    for (const entities of [
      [inBed("in_bed"), ...body],
      [inBed("occupancy"), ...sleepMat()],
      [about("climate.mat", "mat"), ...sleepMat()],
      [inBed("presence"), measured("mat", "steps", "3", { unit: "steps" })],
    ])
      expect(found(entities).map(({ id }) => id)).toEqual(["mat"]);
  });

  const LITTER_BOX = [
    about("vacuum.box", "box"),
    measured("box", "pet_weight", "4.2", { unit: "kg", kind: "weight" }),
    measured("box", "sleep_mode_start_time", "2026-12-28T22:00:00+00:00", { kind: "timestamp" }),
    measured("box", "sleep_mode_end_time", "2026-12-29T06:00:00+00:00", { kind: "timestamp" }),
    about("binary_sensor.box_sleep_mode", "box"),
  ];
  const KITCHEN_SCALE = [measured("kitchen", "weight", "0.4", { unit: "kg", kind: "weight" })];
  const AQUARIUM = [
    measured("tank", "oxygen", "8", { unit: "mg/L" }),
    measured("tank", "ph", "7.2", { kind: "ph" }),
    temperature("tank"),
  ];

  it.each([
    ["litter box", LITTER_BOX],
    ["litter box without a vacuum", LITTER_BOX.slice(1)],
    ["kitchen scale", KITCHEN_SCALE],
    ["aquarium", AQUARIUM],
  ])("hides nothing of a %s, in no list either", (_, entities) => {
    expect(hiddenOf(entities)).toEqual([]);
    expect(found(entities)).toEqual([]);
    const hass = homeWith([...entities, ADA, BEN], { user: "ben" });
    const { discovery } = discover(hass);
    expect([...discovery.privateOwners.all]).toEqual([]);
    expect([...discovery.fields.privateThings]).toEqual([]);
  });

  it.each([
    ["heart_rate", "bpm", ""],
    ["respiratory_rate", "1/min", ""],
    ["breathing_rate", "", ""],
    ["blood_pressure_systolic", "mmHg", "pressure"],
    ["", "mmol/L", "blood_glucose_concentration"],
    ["body_temperature", "°C", "temperature"],
    ["skin_temperature", "°C", "temperature"],
    ["body_fat", "%", ""],
    ["steps", "steps", ""],
  ])("has evidence of a human body in %s (%s)", (key, unit, deviceClass) => {
    const value = fact(key, unit, deviceClass);
    expect(isHiddenAlone(value, [value])).toBe(true);
    // A machine has a body and steps of its own, but no heart.
    const vacuum = fact("", "", "", { domain: "vacuum" });
    expect(isHiddenAlone(value, [value, vacuum])).toBe(key === "heart_rate");
  });

  it.each([
    ["weight", "kg", "weight"],
    ["oxygen", "mg/L", ""],
    ["sleep", "", ""],
    ["body", "", ""],
    ["floors", "floors", ""],
    ["temperature", "°C", "temperature"],
  ])("has none in %s", (key, unit, deviceClass) => {
    const value = fact(key, unit, deviceClass);
    expect(isHiddenAlone(value, [value])).toBe(false);
  });

  it("hides only the values that prove to be about a human body", () => {
    const device = [
      measured("band", "heart_rate", "62", { unit: "bpm" }),
      measured("band", "floors", "4", { unit: "floors" }),
      measured("band", "active_minutes", "40", { unit: "min", kind: "duration" }),
      temperature("band"),
    ];
    expect(hiddenOf(device)).toEqual(["sensor.band_heart_rate"]);
  });

  it("hides all of it once the user says that it is about a person", () => {
    const all = RADAR.map(({ id }) => id);
    expect(hiddenOf(RADAR, { sources: { radar: "health" } })).toEqual(all);
    expect(hiddenOf(RADAR, { owners: { radar: "person.ben" } })).toEqual(all);
  });
});

/** The entities that the pages of fields speak of, without all that their devices have. */
const listed = (items: unknown): string =>
  JSON.stringify(items, (key, value: unknown) => (key === "thing" ? undefined : value));

describe("a value that is hidden", () => {
  const ENTITIES = [
    ...watch(),
    ...phone(),
    measured("phone", "battery", "80", { unit: "%", kind: "battery", platform: "mobile_app" }),
    tracker("bens_phone", "home", { device: "other", type: "gps" }),
    measured("weather", "temperature", "3", { unit: "°C", kind: "temperature" }),
    ADA,
    BEN,
  ];
  const hidden = (user: string, topics?: TopicsConfig, isAdmin = false): string[] => {
    const hass = homeWith(ENTITIES, { user, isAdmin });
    const { discovery } = discover(hass, topics);
    return ENTITIES.map(({ id }) => id).filter((id) => isHiddenValue(hass, discovery, id));
  };

  it("is every one of a watch of nobody, also for an administrator", () => {
    const all = watch()
      .map(({ id }) => id)
      .filter((id) => id !== "sensor.band_last_sync_time");
    expect(hidden("ada", undefined, true)).toEqual(all);
    expect(hidden("ada", { sources: { watch: "leave_out" } })).toEqual(all);
  });

  it("is that of a device that was put into another field, too, but not what that field is about", () => {
    const disk = measured("phone", "disk_used", "91", { unit: "%", platform: "mobile_app" });
    for (const choice of ["technology", "development", "energy"] as const)
      for (const source of ["phone", "mobile_app"]) {
        const hass = homeWith([...ENTITIES, disk], { user: "ben", isAdmin: true });
        const topics: TopicsConfig = { sources: { [source]: choice } };
        const { discovery } = discover(hass, topics);
        const isHidden = (id: string): boolean => isHiddenValue(hass, discovery, id);
        expect(isHidden("sensor.phone_steps")).toBe(true);
        expect(isHidden("sensor.phone_distance")).toBe(true);
        expect(isHidden(disk.id)).toBe(choice !== "technology");
        // A page is the same for everybody, so it has no place for such a value.
        expect(listed(discovery.fieldItems)).not.toMatch(/_(steps|distance)"/);
      }
  });

  it("stays hidden when it is left out, and is nowhere on the page", () => {
    const leave_out = ["sensor.watch_steps", "sensor.watch_resting_heart_rate"];
    const topics: TopicsConfig = { leave_out, owners: { watch: "person.ada" } };
    for (const isAdmin of [true, false])
      expect(hidden("ben", topics, isAdmin)).toEqual(
        hidden("ben", { owners: { watch: "person.ada" } }, isAdmin),
      );
    const [device] = found(ENTITIES, topics).filter(({ id }) => id === "watch");
    const ids = Object.values(device!.kinds).flat();
    expect(ids).toContain("sensor.watch_distance");
    for (const id of leave_out) expect(ids).not.toContain(id);
    // Nothing that is left is no page, and no reason to show it to others.
    const all = watch().map(({ id }) => id);
    const nothing: TopicsConfig = { leave_out: all, owners: { watch: "person.ada" } };
    const [empty] = found(ENTITIES, nothing).filter(({ id }) => id === "watch");
    expect(hasPageValues(empty!)).toBe(false);
    expect(empty!.syncs).toEqual([]);
    expect(hidden("ben", nothing)).toContain("sensor.watch_steps");
    expect(hidden("ben", { leave_out: all })).toContain("sensor.watch_steps");
    const radar = measured("radar", "heart_rate", "62", { unit: "bpm" });
    const hass = homeWith([radar, ADA, BEN], { user: "ben" });
    const { discovery } = discover(hass, { leave_out: [radar.id] });
    expect(isHiddenValue(hass, discovery, radar.id)).toBe(true);
  });

  it("is none for the person, but for everybody else, without battery and position", () => {
    const topics = { owners: { watch: "person.ada" } };
    expect(hidden("ada", topics)).toEqual([]);
    const ben = hidden("ben", topics, true);
    expect(ben).toContain("sensor.watch_steps");
    expect(ben).toContain("sensor.phone_distance");
    for (const id of ["sensor.phone_battery", "device_tracker.phone", "sensor.weather_temperature"])
      expect(ben).not.toContain(id);
  });
});

describe("what is hidden or left out", () => {
  const battery = (device: string) =>
    measured(device, "battery", "80", { unit: "%", kind: "battery" });
  const PHONE = [
    ...phone(),
    measured("phone", "floors", "4", { unit: "floors", platform: "mobile_app", key: "" }),
    measured("phone", "battery", "80", { unit: "%", kind: "battery", platform: "mobile_app" }),
  ];
  const SCALE = [...scale(), battery("scale")];
  const MAT = [...sleepMat(), battery("mat")];
  type Seen = (
    entities: FixtureEntity[],
    ids: string[],
  ) => ReturnType<typeof discover> & {
    hass: HomeAssistant;
  };
  const isOneOf = (ids: string[]) => (entity: FixtureEntity) =>
    ids.includes(entity.id) ? { ...entity, hidden: true } : entity;
  const at = (entities: FixtureEntity[], isAdmin = false) =>
    homeWith([...entities, ADA, BEN], { user: "ben", isAdmin });
  const WAYS: [string, Seen][] = [
    [
      "hidden in Home Assistant",
      (entities, ids) => {
        const hass = at(entities.map(isOneOf(ids)));
        return { hass, ...discover(hass) };
      },
    ],
    [
      "hidden by the dashboard",
      (entities, ids) => {
        const hass = at(entities);
        const [first, ...others] = ids;
        const hide = [...(first ? [{ entity: first }] : []), ...others];
        return { hass, ...discover(hass, undefined, { hide }) };
      },
    ],
    [
      "left out of the topics",
      (entities, leave_out) => {
        const hass = at(entities);
        return { hass, ...discover(hass, { leave_out }) };
      },
    ],
  ];
  const secrets = (entities: FixtureEntity[], { hass, discovery }: ReturnType<Seen>): string[] =>
    entities.map(({ id }) => id).filter((id) => isHiddenValue(hass, discovery, id));
  /** One, two or all of them but one. */
  const choicesOf = (entities: FixtureEntity[]): string[][] => {
    const ids = entities.map(({ id }) => id);
    return [
      ...ids.map((id) => [id]),
      ...ids.flatMap((id, index) => ids.slice(index + 1).map((other) => [id, other])),
      ...ids.map((id) => ids.filter((other) => other !== id)),
      ids,
    ];
  };

  describe.each(WAYS)("when it is %s", (_, see) => {
    it.each([
      ["phone", PHONE],
      ["scale", SCALE],
      ["watch", watch()],
      ["mat", MAT],
    ])("never lets others see more of a %s", (device, entities) => {
      const before = see(entities, []);
      const secret = secrets(entities, before);
      expect(secret.length).toBeGreaterThan(1);
      for (const ids of choicesOf(entities)) {
        const after = see(entities, ids);
        expect(secrets(entities, after)).toEqual(secret);
        expect(after.discovery.privateOwners.all.has(device)).toBe(true);
        expect(after.discovery.privateOwners.devices.get(device)).toBe(
          before.discovery.privateOwners.devices.get(device),
        );
      }
    });

    it("still asks whose a scale or a watch is, as long as it tells something", () => {
      const asked = (entities: FixtureEntity[], ids: string[]) =>
        see(entities, ids).discovery.personal.map(({ id, owner }) => [id, owner]);
      expect(asked(SCALE, ["sensor.scale_body_fat"])).toEqual([["scale", undefined]]);
      const tracker = [
        measured("watch", "steps", "6240", { unit: "steps" }),
        measured("watch", "floors", "9", { unit: "floors" }),
      ];
      expect(asked(tracker, ["sensor.watch_steps"])).toEqual([["watch", undefined]]);
    });

    it("has no page for a distance without the steps", () => {
      const { discovery } = see(PHONE, ["sensor.phone_steps"]);
      expect(discovery.personal.some(hasPageValues)).toBe(false);
      expect(discovery.layout.hasActivity).toBe(false);
    });
  });

  it("shows nothing that is hidden on the page itself", () => {
    const { discovery } = WAYS[0]![1](watch(), ["sensor.watch_floors"]);
    const [device] = discovery.personal;
    expect(JSON.stringify(device!.kinds)).not.toContain("floors");
    expect(JSON.stringify(device!.values)).not.toContain("floors");
  });

  it("keeps a device of a person that the user said is one, or put there", () => {
    const thermometer = [
      measured("plaster", "temperature", "37", { unit: "°C", kind: "temperature" }),
      measured("plaster", "humidity", "40", { unit: "%", kind: "humidity" }),
    ];
    const all = thermometer.map(({ id }) => id);
    for (const topics of [
      { sources: { plaster: "health" } },
      { sources: { mystery_plaster: "health" } },
      { owners: { plaster: "person.ada" } },
    ] as TopicsConfig[])
      for (const ids of [[], [all[0]!], [all[1]!], all]) {
        const hass = at(thermometer.map(isOneOf(ids)));
        const { discovery } = discover(hass, topics);
        expect(all.filter((id) => isHiddenValue(hass, discovery, id))).toEqual(all);
      }
  });

  it("keeps the pulse of a radar, and lets a vacuum stay a vacuum", () => {
    const radar = [
      measured("radar", "heart_rate", "62", { unit: "bpm" }),
      measured("radar", "illuminance", "120", { unit: "lx", kind: "illuminance" }),
    ];
    const pulse = ["sensor.radar_heart_rate"];
    for (const [, see] of WAYS) expect(secrets(radar, see(radar, pulse))).toEqual(pulse);
    const robot: FixtureEntity[] = [
      { id: "vacuum.robot", device: "robot", state: "docked" },
      measured("robot", "steps", "3", { unit: "steps" }),
    ];
    for (const [, see] of WAYS) expect(secrets(robot, see(robot, ["vacuum.robot"]))).toEqual([]);
  });
});

describe("a heat pump that counts the steps of its valve", () => {
  const PUMP: FixtureEntity[] = [
    { id: "climate.pump", device: "pump", state: "heat", area: "cellar" },
    measured("pump", "expansion_valve", "240", { unit: "steps", area: "cellar" }),
    measured("pump", "temperature", "21", { unit: "°C", kind: "temperature", area: "cellar" }),
    measured("pump", "flow", "2", { unit: "km", kind: "distance", area: "cellar" }),
  ];
  it.each(["climate", "water_heater", "vacuum"])("is none of a person as a %s", (domain) => {
    const entities = [{ ...PUMP[0]!, id: `${domain}.pump` }, ...PUMP.slice(1)];
    for (const topics of [undefined, { sources: { pump: "technology" } }] as TopicsConfig[]) {
      const hass = homeWith([...entities, ADA, BEN], { user: "ben" });
      const { discovery } = discover(hass, topics);
      expect(discovery.personal).toEqual([]);
      expect(discovery.layout.hasActivity).toBe(false);
      expect([...discovery.privateOwners.all]).toEqual([]);
      expect(entities.filter(({ id }) => isHiddenValue(hass, discovery, id))).toEqual([]);
      for (const { sources } of discovery.fields.fields)
        for (const { isPrivate } of sources) expect(isPrivate).toBe(false);
    }
  });

  it("is one with a pulse beside the steps", () => {
    const pulse = measured("pump", "heart_rate", "62", { unit: "bpm" });
    expect(found([...PUMP, pulse]).map(({ id }) => id)).toEqual(["pump"]);
  });
});
