import { describe, expect, it } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../test/fixture";
import { browser } from "../../test/homes/parts";
import { limit } from "../../test/speed";
import type { TopicsConfig } from "./config";
import {
  browsersOf,
  buildHome,
  deviceEntities,
  looseKinds,
  looseMembers,
  lowBatteries,
  presenceSensors,
} from "./home-model";
import { lightsAfterGroups, roomGroups } from "./room-groups";

const config = { type: "custom:full-house" };
const cls = (device_class: string): Record<string, unknown> => ({ device_class });
const living = (entities: FixtureEntity[]) => {
  const hass = fixtureHass(
    { living: "Living room" },
    entities.map((entity) => ({ area: "living", ...entity })),
  );
  return buildHome(hass, config).rooms[0]!;
};
const LAMP = { id: "light.lamp" };

describe("what somebody carries", () => {
  const phone = (...others: FixtureEntity[]): FixtureEntity[] => [
    LAMP,
    ...[
      ...others,
      { id: "sensor.detected_activity", attributes: cls("enum"), state: "walking" },
      { id: "sensor.geocoded_location", state: "Example Road 1" },
    ].map((entity) => ({ device: "phone", ...entity })),
  ];
  /** As Home Assistant registers every tracker. */
  const tracker = (source_type?: string): FixtureEntity => ({
    id: "device_tracker.phone",
    category: "diagnostic",
    attributes: { source_type },
  });

  it.each<[string, FixtureEntity[]]>([
    ["a phone", phone(tracker("gps"))],
    ["a tag that is tracked with Bluetooth", phone(tracker("bluetooth_le"))],
    ["a tracker that cannot be reached", phone(tracker())],
    ["a phone whose tracker is hidden", phone({ ...tracker("gps"), hidden: true })],
    ["a phone that also has a switch", phone(tracker("gps"), { id: "switch.focus" })],
    [
      "the app of Home Assistant without a tracker",
      phone().map((entity) => ({ platform: "mobile_app", ...entity })),
    ],
  ])("has no values in the room: %s", (_title, entities) => {
    expect(living(entities).readings).toEqual([]);
  });

  it("is hidden by the user without showing more", () => {
    const hass = fixtureHass(
      { living: "Living room" },
      phone(tracker("gps")).map((entity) => ({ area: "living", ...entity })),
    );
    const { rooms } = buildHome(hass, { ...config, hide: ["device_tracker.phone"] });
    expect(rooms[0]!.readings).toEqual([]);
  });

  it("is no printer that the router tracks", () => {
    expect(living(phone(tracker("router"))).readings).toEqual(["sensor.detected_activity"]);
  });
});

describe("rooms", () => {
  it("takes the screen of a browser or tablet for no light of the room", () => {
    const hass = fixtureHass({ online: "Online", study: "Study" }, [
      { id: "light.browser_screen", state: "on", area: "online", device: "browser" },
      { id: "media_player.browser", area: "online", device: "browser" },
      { id: "light.tablet_screen", state: "on", area: "study", device: "tablet" },
      { id: "media_player.tablet", area: "study", device: "tablet" },
      { id: "light.desk", area: "study", device: "desk" },
    ]);
    const { rooms } = buildHome(hass, { type: "" });
    expect(rooms.map(({ id, lights, media }) => [id, lights, media])).toEqual([
      ["study", ["light.desk"], ["media_player.tablet"]],
    ]);
  });

  it("leaves out areas that hold no room devices", () => {
    const hass = fixtureHass({ online: "Online", kitchen: "Kitchen", empty: "Empty" }, [
      { id: "media_player.radio_service", area: "online" },
      { id: "sensor.followers", area: "online" },
      { id: "light.kitchen", area: "kitchen" },
    ]);
    expect(buildHome(hass, config).rooms.map((room) => room.id)).toEqual(["kitchen"]);
  });

  it("follows the configured order, name, colour and hidden rooms", () => {
    const hass = fixtureHass({ a: "Attic", b: "Bath", c: "Cellar" }, [
      { id: "light.a", area: "a" },
      { id: "light.b", area: "b" },
      { id: "light.c", area: "c" },
    ]);
    const { rooms } = buildHome(hass, {
      ...config,
      room_order: ["c"],
      rooms: { a: { hide: true }, b: { name: "Spa", color: "1, 2, 3" } },
    });
    expect(rooms.map((room) => room.name)).toEqual(["Cellar", "Spa"]);
    expect(rooms[1]?.color).toBe("1, 2, 3");
    const list = { a: { color: [90, 160, 110] as never } };
    expect(buildHome(hass, { type: "", rooms: list }).rooms[0]?.color).toBe("90,160,110");
  });

  it("ignores hidden, diagnostic and excluded entities", () => {
    const hass = fixtureHass({ living: "Living room" }, [
      { id: "light.shown", area: "living" },
      { id: "light.hidden", area: "living", hidden: true },
      { id: "light.status_led", area: "living", category: "config" },
      { id: "light.excluded", area: "living" },
    ]);
    const { rooms } = buildHome(hass, { ...config, hide: ["light.excluded"] });
    expect(rooms[0]?.lights).toEqual(["light.shown"]);
  });
});

describe("lights", () => {
  it("shows a group first and folds the lights it contains", () => {
    const room = living([
      { id: "light.bulb_1" },
      { id: "light.bulb_2" },
      { id: "light.floor_lamp" },
      { id: "light.group", attributes: { entity_id: ["light.bulb_1", "light.bulb_2"] } },
    ]);
    expect(room.lights).toEqual(["light.group", "light.floor_lamp"]);
    expect(room.lightMembers).toEqual({ "light.group": ["light.bulb_1", "light.bulb_2"] });
  });
  it("keeps hidden lights of a group and those of other rooms off its room", () => {
    const inside = ["light.bulb_1", "light.bulb_2", "light.left_out", "light.hall"];
    const hass = fixtureHass({ living: "Living room", hall: "Hall" }, [
      { id: "light.bulb_1", area: "living" },
      { id: "light.bulb_2", area: "living", hidden: true },
      { id: "light.left_out", area: "living" },
      { id: "light.hall", area: "hall" },
      { id: "light.group", area: "living", attributes: { entity_id: inside } },
      { id: "light.other_group", area: "living", attributes: { entity_id: ["light.hall"] } },
    ]);
    const { rooms } = buildHome(hass, { ...config, hide: ["light.left_out"] });
    const room = rooms.find(({ id }) => id === "living")!;
    const listed = roomGroups(room)[0]!.entities;
    expect(listed).toEqual(["light.group", "light.bulb_1", "light.other_group"]);
    expect([...lightsAfterGroups(rooms, listed)]).toEqual([["light.group", 1]]);
  });
  it("does the same for a group that an integration has taken over", () => {
    const room = living([
      { id: "light.bulb_1" },
      { id: "light.bulb_2" },
      { id: "light.floor_lamp" },
      { id: "light.group", attributes: { group_entities: ["light.bulb_1", "light.bulb_2"] } },
    ]);
    expect(room.lights).toEqual(["light.group", "light.floor_lamp"]);
    expect(room.lightMembers).toEqual({ "light.group": ["light.bulb_1", "light.bulb_2"] });
  });
});

describe("a lamp and its switch", () => {
  const { switchId, lampId } = PAIR;
  const paired = { ...config, light_pairs: LIGHT_PAIRS };
  const homeWith = (entities: FixtureEntity[], own: object = paired) =>
    buildHome(fixtureHass({ living: "Living room", hall: "Hall" }, entities), {
      type: "",
      ...own,
    });

  it("are one light with the id of the switch", () => {
    const home = homeWith([...lampWithSwitch("living"), { id: "light.shelf", area: "living" }]);
    expect(home.lightPairs).toEqual(LIGHT_PAIRS);
    expect(home.rooms[0]).toMatchObject({
      lights: ["light.shelf", switchId],
      lightPairs: LIGHT_PAIRS,
    });
  });

  it("are one light of the room they are in only", () => {
    const home = homeWith([...lampWithSwitch("living"), { id: "light.coat_rack", area: "hall" }]);
    expect(home.rooms.map(({ lightPairs }) => lightPairs)).toEqual([{}, LIGHT_PAIRS]);
  });

  it("are one light in the room that only one of them has", () => {
    const home = homeWith(lampWithSwitch("living", { lamp: { area: undefined } }));
    expect(home.lightPairs).toEqual(LIGHT_PAIRS);
    expect(home.rooms.map(({ lights }) => lights)).toEqual([[switchId]]);
    expect(home.assumedAreas).toEqual({ [lampId]: "living" });
  });

  it.each([
    ["without an entry", {}, {}],
    ["with false", { light_pairs: { [switchId]: false } }, {}],
    ["with another area", paired, { area: "hall" }],
  ])("are two lights %s", (_title, own, lamp) => {
    const home = homeWith(lampWithSwitch("living", { lamp }), own);
    expect(home.lightPairs).toEqual({});
    expect(home.rooms.flatMap(({ lights }) => lights)).toContain(switchId);
  });

  it.each([
    ["the hidden switch", { ...paired, hide: [switchId] }, [lampId]],
    ["the hidden lamp", { ...paired, hide: [{ entity: lampId }] }, [switchId]],
    [
      "a lamp with another id",
      { light_pairs: { [switchId]: "light.former_name" } },
      [lampId, switchId],
    ],
  ])("rest without %s", (_title, own, lights) => {
    expect(homeWith(lampWithSwitch("living"), own).rooms[0]!.lights).toEqual(lights);
  });

  it.each([[[switchId]], [[lampId]], [[lampId, switchId]]])(
    "are once in a group that contains %j",
    (entity_id) => {
      const all = [...entity_id, "light.shelf"];
      const { rooms } = homeWith([
        ...lampWithSwitch("living"),
        { id: "light.shelf", area: "living" },
        { id: "light.group", area: "living", attributes: { entity_id: all } },
      ]);
      expect(rooms[0]!.lights).toEqual(["light.group"]);
      expect(rooms[0]!.lightMembers["light.group"]).toEqual(["light.shelf", switchId]);
      expect(roomGroups(rooms[0]!)[0]!.entities).toEqual(["light.group", "light.shelf", switchId]);
    },
  );

  it("are one light without an area, too, also in a group", () => {
    const group = { id: "light.group", attributes: { entity_id: [lampId] } };
    const hass = fixtureHass({}, [...lampWithSwitch(), group]);
    const home = buildHome(hass, paired);
    const ids = Object.keys(hass.states);
    expect(home.lightPairs).toEqual(LIGHT_PAIRS);
    expect(looseKinds(hass, home, ids)[0]!.entities).toEqual(["light.group"]);
    expect(looseMembers(hass, home, ids, "light.group")).toEqual([switchId]);
  });
});

describe("devices", () => {
  it("shows a vacuum once, without its switches and map camera", () => {
    const room = living([
      LAMP,
      { id: "vacuum.robot", device: "robot" },
      { id: "switch.robot_carpet_boost", device: "robot" },
      { id: "camera.robot_map", device: "robot" },
      { id: "switch.plug", device: "plug" },
    ]);
    expect(room.devices).toEqual(["vacuum.robot", "switch.plug"]);
  });

  it("leaves out the settings switches of a presence sensor", () => {
    const room = living([
      { id: "binary_sensor.radar_presence", device: "radar", attributes: cls("occupancy") },
      { id: "switch.radar_bluetooth", device: "radar" },
    ]);
    expect(room.devices).toEqual([]);
  });
});

describe("sensors", () => {
  it("keeps one presence sensor per device and prefers its result", () => {
    const room = living([
      { id: "binary_sensor.radar_module_presence", device: "r", attributes: cls("occupancy") },
      { id: "binary_sensor.radar_moving_target", device: "r", attributes: cls("motion") },
      { id: "binary_sensor.radar_presence", device: "r", attributes: cls("occupancy") },
      { id: "binary_sensor.pir", device: "p", attributes: cls("motion") },
    ]);
    expect(room.presence).toEqual(["binary_sensor.pir", "binary_sensor.radar_presence"]);
  });

  it("knows everything that a presence sensor says in the same way, whatever it is called", () => {
    const sensorsWith = (...names: string[]) =>
      presenceSensors(
        living(
          names.map((name, index) => ({
            id: `binary_sensor.${name}`,
            device: "r",
            attributes: cls(index === 0 ? "motion" : "occupancy"),
          })),
        ),
      ).map((ids) => ids.sort());
    expect(sensorsWith("a", "b", "c")).toEqual([["binary_sensor.b", "binary_sensor.c"]]);
    expect(sensorsWith("x", "ruhend", "ergebnis")).toEqual([
      ["binary_sensor.ergebnis", "binary_sensor.ruhend"],
    ]);
    expect(sensorsWith("only")).toEqual([["binary_sensor.only"]]);
  });

  it("does not take the open window detection of a thermostat for a window", () => {
    const room = living([
      { id: "climate.heating", device: "trv" },
      { id: "binary_sensor.heating_window_open", device: "trv", attributes: cls("window") },
      { id: "binary_sensor.balcony_door", device: "contact", attributes: cls("door") },
    ]);
    expect(room.openings).toEqual(["binary_sensor.balcony_door"]);
  });

  it("takes the room temperature from a room sensor, not from a plant", () => {
    const room = living([
      LAMP,
      { id: "sensor.a_plant_temperature", device: "plant", attributes: cls("temperature") },
      { id: "sensor.a_plant_humidity", device: "plant", attributes: cls("humidity") },
      { id: "sensor.a_plant_soil", device: "plant", attributes: cls("moisture") },
      { id: "sensor.b_chip_temperature", device: "chip", attributes: cls("temperature") },
      { id: "sensor.room_temperature", device: "air", attributes: cls("temperature") },
      { id: "sensor.room_humidity", device: "air", attributes: cls("humidity") },
    ]);
    expect(room.temperature).toBe("sensor.room_temperature");
    expect(room.humidity).toBe("sensor.room_humidity");
  });

  it("falls back to the thermostat for the temperature", () => {
    const room = living([{ id: "climate.heating", attributes: { current_temperature: 21 } }]);
    expect(room.temperature).toBe("climate.heating");
  });
});

describe("lowBatteries", () => {
  it("reports each device once and ignores unknown levels", () => {
    const battery = cls("battery");
    const hass = fixtureHass({}, [
      { id: "binary_sensor.a_low", state: "on", device: "a", attributes: battery },
      { id: "sensor.a", state: "4", device: "a", attributes: battery, category: "diagnostic" },
      { id: "sensor.b", state: "unknown", device: "b", attributes: battery },
      { id: "sensor.c", state: "90", device: "c", attributes: battery },
      { id: "binary_sensor.d_low", state: "on", device: "d", attributes: battery },
      { id: "sensor.e", state: "", device: "e", attributes: battery },
    ]);
    expect(lowBatteries(hass, buildHome(hass, config))).toEqual([
      "sensor.a",
      "binary_sensor.d_low",
    ]);
  });
});

describe("deviceEntities", () => {
  it("lists the other main entities of the device", () => {
    const hass = fixtureHass({}, [
      { id: "climate.heating", device: "trv" },
      { id: "sensor.valve", device: "trv" },
      { id: "switch.child_lock", device: "trv", category: "config" },
      { id: "sensor.other", device: "x" },
    ]);
    expect(deviceEntities(hass, "climate.heating")).toEqual(["sensor.valve"]);
  });
});

describe("a plug with settings of a leading kind", () => {
  it("has its switch in the room", () => {
    const hass = fixtureHass({ bath: "Bath" }, [
      { id: "light.bath", area: "bath" },
      { id: "switch.plug", area: "bath", device: "plug" },
      { id: "lock.plug", area: "bath", device: "plug", category: "config" },
      { id: "switch.lamp", area: "bath", device: "lamp" },
      { id: "light.lamp", area: "bath", device: "lamp" },
    ]);
    expect(buildHome(hass, { type: "x" }).rooms[0]!.devices).toEqual(["switch.plug"]);
  });
});

describe("browsers", () => {
  const PLAYER = "media_player.browser";
  const roomsWith = (entities: FixtureEntity[], show: string[] = []) =>
    buildHome(fixtureHass({ living: "Living room" }, entities), { ...config, topics: { show } })
      .rooms;
  const lamp = { ...LAMP, area: "living" };

  it("does not list a browser in its room", () => {
    const [room] = roomsWith([lamp, ...browser("living")]);
    expect(room).toMatchObject({ lights: ["light.lamp"], media: [], presence: [] });
  });

  it("does not make a room of a browser", () => {
    // Alone, the motion that a camera of the browser sees would be enough for a room.
    const motion = (platform: string) => browser("living", platform).slice(1, 2);
    expect(roomsWith(motion("fully_kiosk"))).toHaveLength(1);
    expect(roomsWith(motion("browser_mod"))).toEqual([]);
    expect(roomsWith(browser("living"))).toEqual([]);
  });

  it("brings a browser back when the user wants it", () => {
    const [room] = roomsWith([lamp, ...browser("living")], [PLAYER]);
    expect(room).toMatchObject({ lights: ["light.lamp"], media: [PLAYER] });
  });

  it("keeps a wall tablet of another integration", () => {
    const [room] = roomsWith([lamp, ...browser("living", "fully_kiosk")]);
    expect(room).toMatchObject({ lights: ["light.lamp"], media: [PLAYER] });
  });

  it("brings back only the device that the user names", () => {
    const other = { id: "media_player.other", device: "other", platform: "browser_mod" };
    const hass = fixtureHass({}, [...browser(), other]);
    expect([...browsersOf(hass)]).toEqual([
      "light.browser",
      "binary_sensor.browser",
      PLAYER,
      other.id,
    ]);
    expect([...browsersOf(hass, { show: [{ entity: "light.browser" }] })]).toEqual([other.id]);
  });
});

describe("what a room shows of a device", () => {
  const sensor = (key: string, device_class: string, unit: string, device = "thing") => ({
    id: `sensor.${key}`,
    key,
    device,
    attributes: { device_class, unit_of_measurement: unit },
  });

  it("is the charge of a storage, beside which a mere option is no device", () => {
    const room = living([
      LAMP,
      { id: "switch.storage_winter", key: "winter", device: "thing" },
      sensor("charge", "battery", "%"),
      sensor("power", "power", "W"),
    ]);
    expect(room.devices).toEqual([]);
    expect(room.readings).toEqual(["sensor.charge"]);
  });

  it("keeps the switch of a device whose state stands on a card", () => {
    const room = living([
      LAMP,
      { id: "switch.boiler_power", key: "power", device: "thing" },
      sensor("status", "enum", ""),
    ]);
    expect(room.devices).toEqual(["switch.boiler_power"]);
    expect(room.readings).toEqual(["sensor.status"]);
  });

  it("is only the switch of a plug that measures its power", () => {
    const room = living([
      LAMP,
      { id: "switch.plug", device: "thing" },
      sensor("power", "power", "W"),
    ]);
    expect(room.devices).toEqual(["switch.plug"]);
    expect(room.readings).toEqual([]);
  });

  it("is what the thermometer of the room measures besides the air's warmth", () => {
    const room = living([
      LAMP,
      sensor("temperature", "temperature", "°C"),
      sensor("humidity", "humidity", "%"),
      sensor("co2", "carbon_dioxide", "ppm"),
    ]);
    expect(room).toMatchObject({
      temperature: "sensor.temperature",
      humidity: "sensor.humidity",
      readings: ["sensor.co2"],
    });
  });

  it("takes neither the warmth of a plug nor that of water for the temperature of the room", () => {
    const room = living([
      LAMP,
      sensor("plug_temperature", "temperature", "°C", "plug"),
      { id: "switch.plug", device: "plug" },
      sensor("water_temperature", "temperature", "°C", "tank"),
      sensor("temperature", "temperature", "°C", "air"),
    ]);
    expect(room.temperature).toBe("sensor.temperature");
  });

  it("takes the speaker of a robot for no player", () => {
    const robot = { device: "robot" };
    const room = living([LAMP, { id: "vacuum.v", ...robot }, { id: "media_player.v", ...robot }]);
    expect(room.media).toEqual([]);
    expect(room.devices).toEqual(["vacuum.v"]);
  });

  it("leaves out settings that an integration made a device, and those of the picture", () => {
    const room = living([
      LAMP,
      { id: "switch.speaker_mute", key: "mute", device: "mute" },
      { id: "switch.pump", key: "pump", device: "pump" },
      { id: "switch.pump_led", key: "led", device: "pump" },
    ]);
    expect(room.devices).toEqual(["switch.pump"]);
  });

  it("keeps a camera with a lamp", () => {
    const yard = { device: "yard" };
    const room = living([LAMP, { id: "camera.yard", ...yard }, { id: "light.yard", ...yard }]);
    expect(room.devices).toEqual(["camera.yard"]);
  });
});

it("keeps the temperature of a heat pump that counts the steps of its valve", () => {
  const ofPump = (id: string, attributes: Record<string, unknown>): FixtureEntity => ({
    ...{ id, device: "pump", area: "living", attributes },
  });
  const room = living([
    ofPump("climate.pump", {}),
    ofPump("sensor.pump_valve", { unit_of_measurement: "steps" }),
    ofPump("sensor.pump_temperature", cls("temperature")),
    ofPump("sensor.pump_humidity", cls("humidity")),
  ]);
  expect(room).toMatchObject({
    temperature: "sensor.pump_temperature",
    humidity: "sensor.pump_humidity",
  });
});

it("reads a device of many sensors without a delay", () => {
  const sensors = Array.from({ length: 500 }, (_, index) => ({
    ...{ id: `sensor.box_${index}`, device: "box", key: `value_${index}`, area: "living" },
    attributes: cls(index % 2 === 0 ? "temperature" : "power"),
  }));
  const hass = fixtureHass({ living: "Living room" }, sensors);
  const times = Array.from({ length: 5 }, () => {
    const start = performance.now();
    buildHome(hass, config);
    return performance.now() - start;
  });
  expect(Math.min(...times)).toBeLessThan(limit(20));
});

it("takes no temperature for that of a room from what the user gave to health", () => {
  const thermometer = (rest: Partial<FixtureEntity> = {}): FixtureEntity => ({
    id: "sensor.patch_temperature",
    device: "patch",
    platform: "mystery_patch",
    area: "bedroom",
    attributes: { device_class: "temperature" },
    ...rest,
  });
  const of = (sources: TopicsConfig["sources"], ...entities: FixtureEntity[]): unknown =>
    buildHome(
      fixtureHass({ bedroom: "Bedroom" }, [{ id: "light.lamp", area: "bedroom" }, ...entities]),
      { type: "custom:full-house", topics: { sources } },
    ).rooms[0]!.temperature;
  for (const choice of ["health", "activity"] as const) {
    expect(of({ patch: choice }, thermometer()), choice).toBeUndefined();
    expect(of({ mystery_patch: choice }, thermometer()), choice).toBeUndefined();
    // Without a device, the entity stands for itself.
    expect(of({ mystery_patch: choice }, thermometer({ device: undefined }))).toBeUndefined();
  }
  // The choice about a device wins over the one about its integration, as everywhere.
  expect(of({ mystery_patch: "health", patch: "environment" }, thermometer())).toBe(
    "sensor.patch_temperature",
  );
  expect(of({ mystery_patch: "environment" }, thermometer())).toBe("sensor.patch_temperature");
  expect(of({ mystery_other: "health" }, thermometer())).toBe("sensor.patch_temperature");
});

it("takes no temperature of a body for that of a room", () => {
  const temperature = (device: string, key: string): FixtureEntity => ({
    id: `sensor.${device}_${key}`,
    device,
    key,
    area: "bedroom",
    attributes: { device_class: "temperature" },
  });
  const pulse = {
    id: "sensor.ring_pulse",
    device: "ring",
    area: "bedroom",
    attributes: { unit_of_measurement: "bpm" },
  };
  const of = (...entities: FixtureEntity[]): unknown =>
    buildHome(
      fixtureHass({ bedroom: "Bedroom" }, [{ id: "light.lamp", area: "bedroom" }, ...entities]),
      { type: "custom:full-house" },
    ).rooms[0]!.temperature;
  // A radar for presence feels a pulse as well, and measures the room.
  expect(of(temperature("ring", "temperature"), pulse)).toBe("sensor.ring_temperature");
  expect(of(temperature("ring", "body_temperature"), pulse)).toBeUndefined();
  expect(of(temperature("ring", "wrist_temperature"))).toBeUndefined();
  const steps = { ...pulse, id: "sensor.ring_steps", attributes: { unit_of_measurement: "steps" } };
  for (const key of ["temperature", ""])
    expect(of(temperature("ring", key), steps)).toBeUndefined();
  const breath = { ...pulse, id: "sensor.ring_breath", key: "respiratory_rate", attributes: {} };
  expect(of(temperature("ring", "temperature"), pulse, breath)).toBeUndefined();
  const presence = {
    ...pulse,
    id: "binary_sensor.ring_presence",
    attributes: { device_class: "occupancy" },
  };
  expect(of(temperature("ring", "temperature"), pulse, breath, presence)).toBe(
    "sensor.ring_temperature",
  );
  expect(of(temperature("band", "skin_temperature"))).toBeUndefined();
  // Without a key, as over MQTT, the id says it.
  const named = { ...temperature("band", "body_temperature"), key: undefined };
  expect(of(named)).toBeUndefined();
  expect(of(temperature("band", "skin_temperature"), temperature("wall", "air"))).toBe(
    "sensor.wall_air",
  );
});

describe("a device that follows a body", () => {
  const of = (id: string, unit: string, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    ...{ id: `sensor.band_${id}`, device: "band", area: "gym", key: id },
    attributes: { unit_of_measurement: unit, ...more.attributes },
    ...(more.state && { state: more.state }),
  });
  const roomWith = (...entities: FixtureEntity[]) =>
    buildHome(fixtureHass({ gym: "Gym" }, [{ id: "light.lamp", area: "gym" }, ...entities]), {
      type: "",
    }).rooms[0]!;
  const moved = [
    of("distance", "km", { attributes: { device_class: "distance" } }),
    of("active_calories", "kcal", { attributes: { device_class: "energy" } }),
  ];

  it("has no card with what somebody did beside their pulse", () => {
    for (const key of ["heart_rate", undefined]) {
      const pulse = { ...of("heart_rate", "bpm"), key };
      expect(roomWith(pulse, ...moved).readings).toEqual([]);
    }
    expect(roomWith(of("spo2", "%"), of("hrv", "ms")).readings).toEqual([]);
  });

  it("does not break the room while one of its entities has no state", () => {
    const hass = fixtureHass({ gym: "Gym" }, [{ id: "light.lamp", area: "gym" }, ...moved]);
    const states = Object.fromEntries(
      Object.entries(hass.states).filter(([id]) => id !== moved[1]!.id),
    );
    const { rooms } = buildHome({ ...hass, states }, { type: "" });
    expect(rooms[0]!.readings).toEqual([moved[0]!.id]);
  });
});

describe("a sensor that feels people", () => {
  const radar = (id: string, more: Partial<FixtureEntity> = {}): FixtureEntity => ({
    ...{ id, device: "radar", ...more },
  });
  const presence = radar("binary_sensor.radar_presence", { attributes: cls("occupancy") });
  const readingsWith = (...others: FixtureEntity[]): string[] =>
    living([LAMP, presence, ...others]).readings;

  it.each<[string, FixtureEntity]>([
    ["sleeps", radar("sensor.radar_state", { key: "sleep_state", state: "asleep" })],
    ["sleeps, without a key", radar("sensor.radar_sleep_status", { state: "asleep" })],
    [
      "is awake, of a few words",
      radar("sensor.radar_phase", {
        ...{ key: "sleep_phase", state: "awake" },
        attributes: { ...cls("enum"), options: ["asleep", "awake"] },
      }),
    ],
    ["breathes, without a key", radar("sensor.radar_breathing_status", { state: "normal" })],
  ])("tells nobody in the room that somebody %s", (_, entity) => {
    expect(readingsWith(entity)).toEqual([]);
  });

  it("keeps what it says about the room, and what a machine says of its own sleep", () => {
    const dust = radar("sensor.radar_pm25", { attributes: cls("pm25"), state: "4" });
    expect(readingsWith(dust)).toEqual([dust.id]);
    const printer = { id: "sensor.printer_status", key: "sleep_state", device: "printer" };
    expect(living([LAMP, { ...printer, state: "sleeping" }]).readings).toEqual([printer.id]);
  });
});

it("gives a sensor for blood sugar and an app for sleep no card in the room", () => {
  const sugar = (id: string, key: string, attributes: Record<string, unknown>): FixtureEntity => ({
    ...{ id, key, device: "sugar", attributes },
  });
  const room = living([
    LAMP,
    sugar("sensor.ada_value", "glucose_value", cls("blood_glucose_concentration")),
    sugar("sensor.ada_trend", "glucose_trend", { ...cls("enum"), options: ["steady", "falling"] }),
    { id: "event.app_phase", key: "sleep_phase", device: "app" },
    { id: "event.app_alarm", key: "alarm", device: "app", attributes: cls("button") },
  ]);
  expect(room.readings).toEqual([]);
});
