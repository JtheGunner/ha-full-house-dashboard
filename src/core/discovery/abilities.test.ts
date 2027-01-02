import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { APPLIANCES } from "../../../test/homes/appliances";
import { understand, type Answers, type Doubt, type Found } from "./abilities";
import { takeInventory } from "./inventory";

const examine = (
  entities: FixtureEntity[],
  answers?: Answers,
): { found: Found[]; doubts: Doubt[] } =>
  understand(takeInventory(fixtureHass({}, entities)), answers);

/** What was found, without the thing, as `ability: entities`. */
const summary = (entities: FixtureEntity[], answers?: Answers): string[] =>
  examine(entities, answers).found.map(
    ({ ability, entities }) => `${ability}: ${entities.join(" ")}`,
  );
/** The state of the machine that was found. */
const machine = (entities: FixtureEntity[]): string | undefined =>
  examine(entities).found.find(({ ability }) => ability === "program")?.program?.state;
const questions = (entities: FixtureEntity[], answers?: Answers): string[] =>
  examine(entities, answers).doubts.map(({ entity, question }) => `${entity}: ${question}`);

interface Kind {
  key?: string;
  deviceClass?: string;
  unit?: string;
  options?: string[];
  category?: FixtureEntity["category"];
  platform?: string;
}
/** An entity of the one device most of these tests are about. */
const part = (
  id: string,
  { deviceClass, unit, options, ...registry }: Kind = {},
): FixtureEntity => ({
  id,
  device: "device",
  ...registry,
  attributes: {
    ...(deviceClass && { device_class: deviceClass }),
    ...(unit && { unit_of_measurement: unit }),
    ...(options && { options }),
  },
});
const enumOf = (id: string, key: string, ...options: string[]): FixtureEntity =>
  part(id, { key, deviceClass: "enum", options });

const washer = enumOf("sensor.state", "status", "off", "running", "finished");
const remaining = part("sensor.left", {
  key: "remaining_time",
  deviceClass: "duration",
  unit: "min",
});
const door = part("binary_sensor.door", { deviceClass: "door" });

describe("understand", () => {
  describe("a program", () => {
    it.each(APPLIANCES)("finds a machine of $maker, $key", ({ key, options, time }) => {
      const entities = [
        enumOf("sensor.state", key, ...options),
        part("sensor.time", { key: time.key, deviceClass: time.deviceClass }),
      ];
      const { found, doubts } = examine(entities);
      expect(found.map(({ ability }) => ability)).toEqual(["program"]);
      expect(found[0]!.program).toEqual({
        state: "sensor.state",
        [time.deviceClass === "duration" ? "remaining" : "end"]: "sensor.time",
      });
      expect(doubts).toEqual([]);
    });

    it("takes no server for a machine, but asks", () => {
      const server = [
        enumOf("sensor.status", "status", "running", "stopped", "paused"),
        part("sensor.uptime", { key: "uptime", deviceClass: "timestamp" }),
      ];
      expect(summary(server)).toEqual([]);
      expect(questions(server)).toEqual(["sensor.status: is_program"]);
    });

    describe("of a virtual machine", () => {
      const status = enumOf("sensor.status", "status", "running", "stopped", "paused");
      const isRunning = part("binary_sensor.running", { deviceClass: "running" });
      const processor = part("sensor.processor", { key: "cpu", unit: "%" });
      const data = (deviceClass: string, unit: string): FixtureEntity =>
        part("sensor.data", { key: "data", deviceClass, unit, category: "diagnostic" });
      const memory = data("data_size", "GiB");
      const all = [status, isRunning, processor, memory];

      it.each([
        ["an amount of data", memory],
        ["a data rate", data("data_rate", "MB/s")],
      ])("asks nothing where the device measures %s", (_, reading) => {
        expect(examine([status, isRunning, processor, reading])).toEqual({ found: [], doubts: [] });
      });

      it("asks where nothing measures data", () => {
        expect(questions([status, isRunning, processor])).toEqual(["sensor.status: is_program"]);
      });

      it("keeps to what the user has said", () => {
        expect(summary(all, { show: ["sensor.status"] })).toEqual(["program: sensor.status"]);
        // It stays on "What was found", where it can be brought back.
        for (const show of [[], ["sensor.status"]])
          expect(questions(all, { show, leave_out: ["sensor.status"] })).toEqual([
            "sensor.status: is_program",
          ]);
      });
    });

    it("does not take a machine in the wireless network for a computer", () => {
      const signal = part("sensor.signal", {
        key: "wifi",
        deviceClass: "signal_strength",
        unit: "dBm",
      });
      // A router adds what the machine transfers to the same device.
      const traffic = part("sensor.traffic", {
        deviceClass: "data_rate",
        unit: "MB/s",
        platform: "router",
      });
      for (const reading of [signal, traffic])
        expect(questions([washer, reading])).toEqual(["sensor.state: is_program"]);
      // With a time that is left, it is a machine whatever else it measures.
      const own = { ...traffic, platform: undefined };
      expect(summary([washer, remaining, own])).toEqual(["program: sensor.state sensor.left"]);
    });

    it("takes no paper printer for a machine", () => {
      const printer = [
        enumOf("sensor.printer", "printer", "idle", "printing", "stopped"),
        part("sensor.uptime", { key: "uptime", deviceClass: "timestamp" }),
      ];
      expect(summary(printer)).toEqual([]);
      expect(questions(printer)).toEqual([]);
    });

    it("finds a 3D printer", () => {
      const { found } = examine([
        enumOf("sensor.print", "print_status", "running", "finish", "pause"),
        part("sensor.time", { key: "remaining_time", unit: "h" }),
        part("sensor.progress", { key: "print_progress", unit: "%" }),
        part("sensor.speed", { key: "print_speed", unit: "%" }),
      ]);
      expect(found.map(({ program }) => program)).toEqual([
        { state: "sensor.print", remaining: "sensor.time", progress: "sensor.progress" },
      ]);
    });

    it("finds a machine with many heated parts that says how far it is", () => {
      const state = enumOf("sensor.print", "print_status", "running", "finish", "pause");
      const heated = Array.from({ length: 8 }, (_, index) =>
        part(`sensor.part_${index}`, { key: `part_${index}`, deviceClass: "temperature" }),
      );
      const progress = part("sensor.progress", { key: "progress", unit: "%" });
      expect(machine([state, remaining, progress, ...heated])).toBe("sensor.print");
      // A heating also runs for a known time.
      expect(machine([state, remaining, ...heated])).toBeUndefined();
    });

    describe("without a time", () => {
      const state = enumOf("sensor.state", "appliance_state", "idle", "running", "paused", "end");
      const button = (key: string, category?: FixtureEntity["category"]): FixtureEntity =>
        part(`button.${key}`, { key, category });

      it.each<[string, FixtureEntity[]]>([
        ["a program", [part("select.program", { key: "program" })]],
        ["a phase", [part("sensor.phase", { key: "wash_phase" })]],
        ["buttons to start and stop", [button("start"), button("stop")]],
        ["a button to pause", [button("pause")]],
        ["a time that has no key", [part("sensor.a", { deviceClass: "duration", unit: "min" })]],
      ])("is sure with %s", (_, beside) => {
        expect(machine([state, ...beside])).toBe("sensor.state");
        expect(questions([state, ...beside])).toEqual([]);
      });

      it("does not mind what a technician reads beside it", () =>
        expect(
          machine([
            state,
            button("pause"),
            part("sensor.boots", { key: "reboot_count", category: "diagnostic" }),
            part("button.reset", { key: "restart", category: "diagnostic" }),
          ]),
        ).toBe("sensor.state"));

      it("asks when there is nothing beside it", () =>
        expect(questions([state])).toEqual(["sensor.state: is_program"]));

      it("is no virtual machine that starts and stops", () =>
        expect(
          summary([
            enumOf("sensor.state", "status", "running", "paused", "stopped", "suspended"),
            button("start"),
            button("stop"),
          ]),
        ).toEqual([]));

      it.each<[string, FixtureEntity]>([
        ["a hood", part("fan.hood")],
        ["a heating", part("climate.zone")],
        ["a fridge", part("sensor.cold", { key: "freezer_temperature" })],
        ["a heat pump", part("sensor.hz", { key: "compressor_frequency" })],
      ])("is %s, which is no question either", (_, other) => {
        expect(summary([state, other])).toEqual([]);
        expect(questions([state, other])).toEqual([]);
        expect(summary([state, other], { show: ["sensor.state"] })).toContain(
          "program: sensor.state",
        );
      });

      it("is a car whose battery is charged", () => {
        const car = [
          enumOf("sensor.state", "state", "charging", "running", "finished"),
          part("sensor.battery", { deviceClass: "battery", unit: "%" }),
        ];
        expect(summary(car)).toEqual([]);
        expect(questions(car)).toEqual([]);
      });
    });

    describe("of a maker who words the states in another way", () => {
      const state = enumOf("sensor.state", "state", "standby", "preheating", "cooking");
      const odd = enumOf("sensor.state", "state", "idle", "deodorising", "tumbling");
      const supply = part("sensor.salt", { key: "salt_level", unit: "%" });
      const target = part("number.target", { key: "target", deviceClass: "temperature" });

      it.each<[string, FixtureEntity[]]>([
        ["by the words of a kitchen alone", [state]],
        ["by a time", [odd, remaining]],
        ["by a door", [odd, door]],
        ["by a door, also with a temperature to set", [odd, door, target]],
        ["by what is filled in", [odd, supply]],
      ])("is found %s", (_, entities) => {
        expect(machine(entities)).toBe("sensor.state");
        expect(questions(entities)).toEqual([]);
      });

      it("is no guess where nothing else tells it", () => {
        expect(summary([odd])).toEqual([]);
        expect(questions([odd])).toEqual([]);
      });

      it.each<[string, FixtureEntity[]]>([
        ["a charger", [enumOf("sensor.state", "state", "idle", "charging", "waiting"), remaining]],
        [
          "the station of a robot",
          [part("sensor.left", { key: "mop_drying_remaining_time", unit: "min" }), door],
        ],
        [
          "a fridge with an unknown word for it",
          [enumOf("sensor.state", "state", "off", "running", "paused"), door, target],
        ],
      ])("is not %s", (_, entities) => {
        expect(machine(entities)).toBeUndefined();
        expect(questions(entities).filter((text) => text.includes("is_program"))).toEqual([]);
      });
    });

    describe("without any state", () => {
      it.each<[string, FixtureEntity[]]>([
        ["a door", [door]],
        ["a program", [part("select.program", { key: "program" })]],
        ["buttons", [part("button.a", { key: "start" }), part("button.b", { key: "stop" })]],
        [
          "what is filled in",
          [part("binary_sensor.a", { key: "salt_low", deviceClass: "problem" })],
        ],
      ])("is led by its time beside %s", (_, beside) =>
        expect(machine([remaining, ...beside])).toBe("sensor.left"),
      );

      it.each<[string, FixtureEntity[]]>([
        ["nothing else", []],
        ["a battery", [door, part("sensor.b", { deviceClass: "battery", unit: "%" })]],
        ["a fridge", [door, part("sensor.cold", { key: "fridge_temperature" })]],
        ["a valve", [door, part("valve.water")]],
        ["a car", [door, part("sensor.km", { key: "odometer", unit: "km" })]],
      ])("is none with %s", (_, beside) => expect(machine([remaining, ...beside])).toBeUndefined());
    });

    it("takes no installation for a machine, whatever time it tells", () => {
      const warm = Array.from({ length: 6 }, (_, index) =>
        part(`sensor.warm_${index}`, { deviceClass: "temperature", unit: "°C" }),
      );
      const state = enumOf("sensor.state", "state", "off", "running", "finished");
      for (const entities of [
        [state, remaining, ...warm],
        [state, remaining, part("climate.zone")],
        [state, remaining, part("sensor.a", { key: "heat_pump_power" })],
      ]) {
        expect(summary(entities)).toEqual([]);
        expect(questions(entities)).toEqual([]);
      }
    });

    it("needs more than a time where the words are those of many devices", () => {
      const heater = enumOf("sensor.state", "state", "off", "heating");
      expect(summary([heater, remaining])).toEqual([]);
      const program = part("sensor.program", { key: "program" });
      expect(machine([heater, program])).toBe("sensor.state");
    });

    it("takes the time of a battery for none of a program", () => {
      const time = part("sensor.time", { key: "battery_time_remaining", unit: "min" });
      expect(summary([washer, time])).toEqual([]);
    });

    it("knows a machine that says only whether it runs", () => {
      const runs = part("binary_sensor.runs", { key: "running", deviceClass: "running" });
      expect(machine([runs, remaining])).toBe("binary_sensor.runs");
      expect(summary([runs])).toEqual([]);
      const pump = part("binary_sensor.pump", { key: "pump", deviceClass: "running" });
      expect(summary([runs, pump, remaining])).toEqual([]);
    });

    it("needs both on the same device", () => {
      expect(summary([washer, { ...remaining, device: "other" }])).toEqual([]);
    });

    it("does not take the lifetime of a part for the time of the program", () => {
      const status = enumOf("sensor.status", "status", "running", "paused", "off");
      const filter = part("sensor.filter", { key: "filter_left", unit: "h" });
      const detergent = part("sensor.detergent", { key: "detergent_left", unit: "h" });
      const brush = part("sensor.brush", { key: "brush_progress", unit: "%" });
      expect(examine([status, filter, detergent]).found.map(({ ability }) => ability)).toEqual([
        "wears",
      ]);
      for (const wearing of [filter, detergent, brush])
        expect(questions([status, wearing])).toContain("sensor.status: is_program");
      expect(examine([status, filter, remaining]).found).toMatchObject([
        { ability: "program", program: { state: "sensor.status", remaining: "sensor.left" } },
        { ability: "wears", entities: ["sensor.filter"] },
      ]);
    });

    it("does not call a vacuum a machine", () => {
      const vacuum = [
        part("vacuum.robot"),
        enumOf("sensor.status", "status", "running", "paused"),
        part("sensor.progress", { key: "cleaning_progress", unit: "%" }),
        part("sensor.filter", { key: "filter_left", unit: "%" }),
      ];
      expect(summary(vacuum)).toEqual(["cleans: vacuum.robot", "wears: sensor.filter"]);
      expect(questions(vacuum)).toEqual([]);
    });

    it("uses the more telling of two states", () => {
      const { found } = examine([
        enumOf("sensor.few", "state", "running", "paused", "warp"),
        enumOf("sensor.many", "other_state", "running", "paused", "finished", "off"),
        remaining,
      ]);
      expect(found[0]!.program!.state).toBe("sensor.many");
    });

    it("takes the state of the job for the phase when the machine has a state", () => {
      const job = enumOf("sensor.job", "washer_job_state", "running", "drying", "none", "finish");
      const machine = enumOf("sensor.machine", "washer_machine_state", "pause", "run", "stop");
      expect(examine([job, machine, remaining]).found[0]!.program).toMatchObject({
        state: "sensor.machine",
        phase: "sensor.job",
      });
      const alone = examine([job, remaining]).found[0]!.program!;
      expect(alone.state).toBe("sensor.job");
      expect(alone.phase).toBeUndefined();
    });

    it("takes the whole machine, not one of its drums", () => {
      const { found } = examine([
        enumOf("sensor.sub", "washer_sub_machine_state", "run", "pause"),
        enumOf("sensor.main", "washer_machine_state", "run", "pause"),
        part("sensor.sub_end", { key: "washer_sub_completion_time", deviceClass: "timestamp" }),
        part("sensor.main_end", { key: "completion_time", deviceClass: "timestamp" }),
      ]);
      expect(found[0]!.program).toEqual({ state: "sensor.main", end: "sensor.main_end" });
    });

    it("finds its program, phase and buttons", () => {
      const { found } = examine([
        washer,
        remaining,
        enumOf("sensor.ended", "program_finished", "confirmed", "off", "present"),
        enumOf("sensor.type", "program_type", "own_program", "automatic"),
        enumOf("sensor.program", "program_id", "cotton", "wool"),
        enumOf("sensor.phase", "program_phase", "rinse", "spin"),
        part("button.pause", { key: "pause_program" }),
        part("button.resume", { key: "resume_program" }),
        part("button.stop", { key: "stop_program" }),
      ]);
      expect(found[0]!.program).toEqual({
        state: "sensor.state",
        remaining: "sensor.left",
        program: "sensor.program",
        phase: "sensor.phase",
        pause: "button.pause",
        resume: "button.resume",
      });
    });

    it("does not take its state for its program", () => {
      const state = enumOf("sensor.state", "program", "running", "finished");
      const [machine] = examine([state, remaining]).found;
      expect(machine!.program).toEqual({ state: "sensor.state", remaining: "sensor.left" });
      expect(machine!.entities).toEqual(["sensor.state", "sensor.left"]);
    });

    it.each([
      ["timestamp", undefined],
      ["temperature", undefined],
      ["enum", "sensor.phase"],
      ["", "sensor.phase"],
    ])("takes a sensor of the class '%s' for the phase: %s", (deviceClass, phase) => {
      const sensor = part("sensor.phase", { key: "phase_end", deviceClass });
      expect(examine([washer, remaining, sensor]).found[0]!.program!.phase).toBe(phase);
    });

    it("does not take the end of a part for the end of the program", () => {
      const filter = part("sensor.filter", { key: "filter_end_time", deviceClass: "timestamp" });
      const end = part("sensor.end", { key: "program_finish_time", deviceClass: "timestamp" });
      expect(summary([washer, filter])).toEqual([]);
      expect(questions([washer, filter])).toEqual(["sensor.state: is_program"]);
      expect(examine([washer, filter, end]).found[0]!.program!.end).toBe("sensor.end");
    });

    it("accepts the answer that something is a machine", () => {
      const states = enumOf("sensor.status", "status", "running", "stopped", "paused");
      const uptime = part("sensor.uptime", { key: "uptime", deviceClass: "timestamp" });
      const answer = { show: ["sensor.status"] };
      expect(examine([states, uptime, door], answer)).toMatchObject({
        found: [{ ability: "program", entities: ["sensor.status"] }],
        doubts: [],
      });
      expect(questions([states, uptime], { show: ["sensor.uptime"] })).toEqual([
        "sensor.status: is_program",
      ]);
    });

    it("adds what ha_washdata knows", () => {
      const washdata = (platform: string): FixtureEntity[] => [
        washer,
        remaining,
        part("button.unloaded", { key: "mark_unloaded", platform }),
        part("binary_sensor.due", { key: "maintenance_due", platform }),
      ];
      expect(examine(washdata("ha_washdata")).found[0]!.program).toMatchObject({
        unload: "button.unloaded",
        maintenance: "binary_sensor.due",
      });
      const other = examine(washdata("other")).found[0]!.program!;
      expect(other.unload).toBeUndefined();
      expect(other.maintenance).toBeUndefined();
    });
  });

  describe("what can be open", () => {
    it("ignores the door of a machine", () => {
      const entities = [washer, remaining, door];
      expect(examine(entities).found.map(({ ability }) => ability)).toEqual(["program"]);
      expect(questions(entities)).toEqual([]);
    });

    it("knows the door of a fridge, which nobody is asked about", () => {
      const cold = part("sensor.cold", { key: "fridge_temperature", deviceClass: "temperature" });
      expect(summary([door, cold])).toEqual([]);
      expect(questions([door, cold])).toEqual([]);
      expect(summary([door, cold], { show: ["binary_sensor.door"] })).toEqual([
        "opens: binary_sensor.door",
      ]);
    });

    it.each([
      enumOf("sensor.mode", "mode", "eco", "super"),
      part("number.target"),
      part("switch.super_cooling"),
    ])("doubts the door of a fridge with $id", (other) => {
      expect(summary([door, other])).toEqual([]);
      expect(questions([door, other])).toEqual(["binary_sensor.door: part_of_building"]);
    });

    it("accepts the answer that a contact belongs to the building", () => {
      const relay = [door, part("binary_sensor.other", { deviceClass: "door" }), part("switch.a")];
      const answer = { show: ["binary_sensor.door"] };
      expect(summary(relay, answer)).toEqual(["opens: binary_sensor.door"]);
      expect(questions(relay, answer)).toEqual(["binary_sensor.other: part_of_building"]);
    });

    it("takes the doors and the lock of a car for no openings of the building", () => {
      const car = [part("sensor.km", { key: "odometer", unit: "km" }), door, part("lock.car")];
      expect(summary(car)).toEqual([]);
      expect(questions(car)).toEqual([]);
    });

    it("accepts a plain contact", () => {
      const contact = [
        door,
        part("sensor.battery", { deviceClass: "battery", unit: "%", category: "diagnostic" }),
        part("sensor.temperature", { deviceClass: "temperature", unit: "°C" }),
        part("sensor.light", { deviceClass: "illuminance", unit: "lx" }),
        part("switch.led", { category: "config" }),
      ];
      expect(summary(contact)).toEqual(["opens: binary_sensor.door"]);
      expect(questions(contact)).toEqual([]);
    });

    it.each(["window", "door", "garage_door", "opening"])("finds a %s", (deviceClass) =>
      expect(summary([part("binary_sensor.a", { deviceClass })])).toEqual([
        "opens: binary_sensor.a",
      ]),
    );

    it.each(["garage", "gate", "door", "window"])("finds a cover of the class %s", (deviceClass) =>
      expect(summary([part("cover.a", { deviceClass })])).toEqual(["opens: cover.a"]),
    );

    it.each(["blind", "shutter", "curtain", "awning", "shade", "damper", ""])(
      "takes no cover of the class '%s' for an opening",
      (deviceClass) => expect(summary([part("cover.a", { deviceClass })])).toEqual([]),
    );

    it("keeps a motorised window, its contact and its blind apart from each other", () => {
      const skylight = [
        part("cover.window", { deviceClass: "window" }),
        part("cover.blind", { deviceClass: "blind" }),
        part("binary_sensor.window", { deviceClass: "window" }),
      ];
      expect(summary(skylight)).toEqual(["opens: cover.window binary_sensor.window"]);
      expect(questions(skylight)).toEqual([]);
    });

    it("keeps lock and door contact together", () => {
      const front = part("binary_sensor.front", { deviceClass: "door" });
      expect(summary([front, part("lock.front")])).toEqual([
        "opens: lock.front binary_sensor.front",
      ]);
    });

    it("keeps a gate with a light and its contact together", () => {
      const gate = [
        part("cover.gate", { deviceClass: "garage" }),
        part("light.gate"),
        part("binary_sensor.gate", { deviceClass: "garage_door" }),
      ];
      expect(summary(gate)).toEqual(["opens: cover.gate binary_sensor.gate"]);
      expect(questions(gate)).toEqual([]);
    });

    it("finds the lock of a door with a camera and a speaker", () => {
      const lock = part("lock.front");
      const camera = part("camera.front");
      expect(summary([camera, lock, door])).toEqual(["opens: lock.front binary_sensor.door"]);
      expect(summary([camera, lock, part("media_player.front")])).toEqual(["opens: lock.front"]);
    });

    it.each(["camera.a", "media_player.a", "light.a", "cover.a"])(
      "leaves out a contact beside %s without a lock",
      (id) => {
        expect(summary([part(id), door])).toEqual([]);
        expect(questions([part(id), door])).toEqual([]);
      },
    );

    it("takes no child lock for the lock of a door", () => {
      const childLock = part("lock.panel", { key: "child_lock" });
      const fridge = [childLock, part("number.target"), door];
      expect(summary([childLock])).toEqual([]);
      expect(summary(fridge)).toEqual([]);
      expect(questions(fridge)).toEqual(["binary_sensor.door: part_of_building"]);
    });

    it.each(["child_lock", undefined])("finds no opening on a thermostat with a lock %s", (key) => {
      const thermostat = [
        part("climate.radiator"),
        part("lock.radiator", { key }),
        part("binary_sensor.window", { deviceClass: "window" }),
      ];
      expect(summary(thermostat)).toEqual([]);
      expect(questions(thermostat)).toEqual([]);
    });

    it("leaves out the window detection of a thermostat", () => {
      const thermostat = [
        part("climate.radiator"),
        part("binary_sensor.window", { deviceClass: "window" }),
      ];
      expect(summary(thermostat)).toEqual([]);
      expect(questions(thermostat)).toEqual([]);
    });
  });

  describe("what wears out", () => {
    const parts = (entities: FixtureEntity[], answers?: Answers): Found["parts"] =>
      examine(entities, answers).found.find(({ ability }) => ability === "wears")?.parts;

    it("finds ink, though it is a diagnostic sensor", () =>
      expect(
        parts([part("sensor.black", { key: "marker", unit: "%", category: "diagnostic" })]),
      ).toEqual([{ sensor: "sensor.black", isUsed: false }]));

    it("turns round what is used up", () =>
      expect(parts([part("sensor.filter", { key: "filter_hours_used", unit: "%" })])).toEqual([
        { sensor: "sensor.filter", isUsed: true },
      ]));

    it("asks when a level is unclear, and accepts the answer", () => {
      const filter = [part("sensor.filter", { key: "filter", unit: "%" })];
      expect(parts(filter)).toBeUndefined();
      expect(questions(filter)).toEqual(["sensor.filter: left_or_used"]);
      const answers: [Answers, boolean][] = [
        [{ show: ["sensor.filter"] }, false],
        [{ used: ["sensor.filter"] }, true],
        [{ show: ["sensor.filter"], used: [{ entity: "sensor.filter" }] }, true],
      ];
      for (const [answer, isUsed] of answers) {
        expect(parts(filter, answer)).toEqual([
          { sensor: "sensor.filter", isUsed, isAnswered: true },
        ]);
        expect(questions(filter, answer)).toEqual([]);
      }
    });

    it("knows from the presets what is left and how to reset it", () => {
      const entities = [
        part("sensor.brush", { key: "lifespan_brush", unit: "%" }),
        part("button.brush", { key: "reset_lifespan_brush" }),
        part("sensor.wheel", { key: "wheel_dirty_left", unit: "%" }),
        part("sensor.dust", { key: "dust_filter_life_remaining", unit: "%" }),
        part("button.dust", { key: "reset_dust_filter" }),
      ];
      expect(parts(entities)).toEqual([
        { sensor: "sensor.brush", isUsed: false, reset: "button.brush" },
        { sensor: "sensor.wheel", isUsed: false },
        { sensor: "sensor.dust", isUsed: false, reset: "button.dust" },
      ]);
      expect(questions(entities)).toEqual([]);
    });

    it("takes a warning about a supply or a part for its level", () => {
      const low = part("binary_sensor.low", { key: "low_ink", deviceClass: "problem" });
      const filter = enumOf("sensor.filter", "filter_status", "good", "replace");
      expect(parts([low, filter])).toEqual([
        { sensor: "binary_sensor.low", isUsed: false },
        { sensor: "sensor.filter", isUsed: false },
      ]);
    });

    it.each([
      part("binary_sensor.jam", { key: "jammed", deviceClass: "problem" }),
      part("binary_sensor.low", { key: "low_ink" }),
      enumOf("sensor.filter", "filter_mode", "eco", "strong"),
    ])("takes $id for no such warning", (other) => expect(parts([other])).toBeUndefined());

    it("does not take a battery for a part", () => {
      const battery = [
        part("sensor.a", { key: "brush_battery", deviceClass: "battery", unit: "%" }),
      ];
      expect(summary(battery)).toEqual([]);
      expect(questions(battery)).toEqual([]);
    });
  });

  it.each([
    ["vacuum.a", "cleans"],
    ["lawn_mower.a", "cleans"],
    ["alarm_control_panel.a", "guards"],
    ["plant.a", "care"],
    ["calendar.a", "events"],
    ["todo.a", "tasks"],
    ["person.a", "person"],
  ])("%s: %s", (id, ability) =>
    expect(summary([{ id, unregistered: true }])).toEqual([`${ability}: ${id}`]),
  );

  it.each(["smoke", "gas", "moisture", "carbon_monoxide"])("%s is a danger", (deviceClass) =>
    expect(summary([part("binary_sensor.a", { deviceClass })])).toEqual([
      "danger: binary_sensor.a",
    ]),
  );

  it("finds every ability of a device", () =>
    expect(summary([door, part("binary_sensor.leak", { deviceClass: "moisture" })])).toEqual([
      "danger: binary_sensor.leak",
      "opens: binary_sensor.door",
    ]));

  it("finds nothing in an empty home", () =>
    expect(examine([])).toEqual({ found: [], doubts: [] }));
});
