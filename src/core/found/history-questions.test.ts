import { beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, lampWithSwitch, PAIR, type FixtureEntity } from "../../../test/fixture";
import { adminOf, AREAS, configOf, pageOf, press, written } from "../../../test/found";
import { watch } from "../../../test/activity";
import { machine, socket } from "../../../test/homes/parts";
import { withState } from "../../../test/mount";
import { validateConfig, type FullHouseConfig, type TopicsConfig } from "../config";
import type { Relation, RelationName } from "../relations/types";
import type { HomeAssistant } from "../types";
import { leaveAllOut } from "./field-choices";

const store = vi.hoisted(() => ({ relations: [] as Relation[] }));
vi.mock("../relations/store", () => ({ relationsOf: () => store.relations }));

const found = (relation: RelationName, a: string, b: string, shown = true): Relation => ({
  relation,
  a,
  b,
  confidence: 0.9,
  shown,
});
const homeWith = (entities: FixtureEntity[]): HomeAssistant =>
  adminOf(fixtureHass(AREAS, entities));
const asked = (hass: HomeAssistant, config?: FullHouseConfig): string[] =>
  written(pageOf(hass, config)).filter((line) => line.startsWith("suggested"));

const told = (hass: HomeAssistant, config?: FullHouseConfig): string[][] =>
  pageOf(hass, config)
    .lines.filter(({ group }) => group === "feeds")
    .map(({ name, text }) => [name, text]);

beforeEach(() => {
  store.relations = [];
});

describe("a machine behind a plug", () => {
  const PLUG = "switch.plug";
  const IS_DISHWASHER = found("machine", "sensor.plug_power", "dishwasher");
  const home = (...others: FixtureEntity[]): HomeAssistant =>
    homeWith([...socket("plug", "kitchen"), ...others]);
  const after = (label: string, topics?: TopicsConfig) => {
    const before = pageOf(home(), configOf(topics));
    const { name } = before.lines.find(({ subject }) => subject?.machine)!;
    return press(before, name, label);
  };

  beforeEach(() => {
    store.relations = [IS_DISHWASHER];
  });

  it("is asked about and changes nothing before an answer", () => {
    expect(asked(home())).toEqual([
      expect.stringMatching(/Is a dishwasher plugged in here\?.* \[is_machine, is_no_machine\]$/),
    ]);
    expect([...pageOf(home()).discovery.sockets]).toEqual([]);
    expect(asked({ ...home(), user: { is_admin: false } })).toEqual([]);
  });

  it("has its question for each kind", () => {
    for (const [kind, text] of [
      ["cooling", "a refrigerator or a freezer"],
      ["washing_machine", "a washing machine"],
    ] as const) {
      store.relations = [found("machine", "sensor.plug_power", kind)];
      expect(asked(home())[0]).toContain(`Is ${text} plugged in here?`);
    }
  });

  it("is not asked about at a valve or the pump of a watering, which no machine is behind", () => {
    for (const id of ["garden_valve", "irrigation_pump"]) {
      store.relations = [found("machine", `sensor.${id}_power`, "dishwasher")];
      expect(asked(homeWith(socket(id, "kitchen")))).toEqual([]);
    }
  });

  it("takes the switch from the card once it is confirmed, which can be taken back", () => {
    const yes = after("is_machine");
    expect(yes.config.topics).toEqual({ machines: { [PLUG]: "dishwasher" } });
    expect([...yes.discovery.sockets]).toEqual([PLUG]);
    const line = yes.lines.find(({ group }) => group === "sockets")!;
    expect(line.text).toBe("No switch on its card · Dishwasher · Kitchen");
    expect(asked(home(), yes.config)).toEqual([]);
    expect([...press(yes, line.name, "add_switch").discovery.sockets]).toEqual([]);
  });

  it("is not asked about again after a no, which can be taken back", () => {
    const no = after("is_no_machine");
    expect(no.config.topics).toEqual({ machines: { [PLUG]: false } });
    expect([...no.discovery.sockets]).toEqual([]);
    const line = no.lines.find(({ subject }) => subject?.machine)!;
    expect(line.group).toBe("left_out");
    expect(press(no, line.name, "is_machine").config.topics).toEqual({
      machines: { [PLUG]: "dishwasher" },
    });
  });

  it("stays protected when nothing of the past is known any more", () => {
    store.relations = [];
    const config = configOf({ machines: { [PLUG]: "cooling" } });
    expect([...pageOf(home(), config).discovery.sockets]).toEqual([PLUG]);
  });

  it("is no question where the answer would change nothing or is not clear", () => {
    const nothing = (hass: HomeAssistant, config?: FullHouseConfig): void =>
      expect(asked(hass, config)).toEqual([]);
    nothing(home(...machine("washer", "miele", "kitchen")));
    nothing(home(), configOf({ switchable: [PLUG] }));
    nothing(home(), { ...configOf(), hide: [PLUG] });
    nothing(home({ id: "switch.plug_2", device: "plug", area: "kitchen" }));
    nothing(homeWith(socket("plug", "kitchen").filter(({ id }) => id !== PLUG)));
    store.relations = [{ ...IS_DISHWASHER, shown: false }];
    nothing(home());
    store.relations = [IS_DISHWASHER, found("machine", "sensor.plug_energy", "cooling")];
    nothing(home());
    store.relations = [found("machine", "sensor.plug_power", "toaster")];
    nothing(home());
  });

  it.each([["sensor.plug_power"], [PLUG]])(
    "is no question once %s is hidden or of a person, also before a new calculation",
    (id) => {
      expect(asked(home())).toHaveLength(1);
      expect(asked(home(), { ...configOf(), hide: [id] })).toEqual([]);
      const there = home();
      there.entities[id]!.hidden = true;
      expect(asked(there)).toEqual([]);
      const ofPerson = pageOf(home(), configOf({ owners: { plug: "person.anna" } }));
      expect(ofPerson.discovery.plugs.open).toEqual([]);
      const own = { ...home(), user: { id: "anna", is_admin: true } } as HomeAssistant;
      own.states["person.anna"] = {
        entity_id: "person.anna",
        state: "home",
        attributes: { user_id: "anna" },
      } as unknown as HomeAssistant["states"][string];
      const ofMe = pageOf(own, configOf({ owners: { plug: "person.anna" } }));
      expect(ofMe.discovery.plugs.open).toEqual([]);
    },
  );

  it("is none when everything is left out, unless it was confirmed", () => {
    const { subject } = pageOf(home()).lines.find((line) => line.subject?.machine)!;
    const change = leaveAllOut([subject!]);
    expect(change(configOf()).topics).toEqual({ machines: { [PLUG]: false } });
    const confirmed = configOf({ machines: { [PLUG]: "dishwasher" } });
    expect(change(confirmed)).toBe(confirmed);
  });

  it("is checked in the settings", () => {
    const check = (machines: unknown) => () =>
      validateConfig(configOf({ machines } as TopicsConfig), home());
    expect(check({ [PLUG]: "dishwasher", "switch.other": false })).not.toThrow();
    for (const wrong of [{ [PLUG]: "toaster" }, { [PLUG]: true }, { "light.a": false }, []])
      expect(check(wrong)).toThrow("topics.machines");
  });
});

describe("a lamp and its switch, told by their past", () => {
  const { switchId, lampId } = PAIR;
  const SECOND: FixtureEntity[] = [
    {
      id: "light.second_switch",
      device: "second_switch",
      area: "hall",
      state: "on",
      attributes: { friendly_name: "Second switch", supported_color_modes: ["onoff"] },
    },
    {
      id: "light.second_lamp",
      device: "second_lamp",
      area: "hall",
      state: "on",
      attributes: { friendly_name: "Second lamp", supported_color_modes: ["brightness"] },
    },
  ];
  const hall = homeWith([...lampWithSwitch("hall", { on: true }), ...SECOND]);

  it("is asked about among several, although both are on", () => {
    expect(asked(hall)).toEqual([]);
    store.relations = [found("feeds", switchId, lampId)];
    expect(asked(hall)).toEqual([
      "suggested: Lamp and switch · Hall | Does Wall switch give Arc lamp its power? Connected, they are one light. [connect, keep_apart]",
    ]);
    store.relations = [found("feeds", switchId, lampId, false)];
    expect(asked(hall)).toEqual([]);
  });

  it("is not asked about after an answer", () => {
    store.relations = [found("feeds", switchId, lampId)];
    for (const answer of [lampId, false as const])
      expect(asked(hall, { ...configOf(), light_pairs: { [switchId]: answer } })).toEqual([]);
  });

  it("is no pair where one switch feeds several lamps", () => {
    store.relations = [
      found("feeds", switchId, lampId),
      found("feeds", switchId, "light.second_lamp"),
    ];
    expect(asked(hall)).toEqual([]);
    expect(told(hall)).toEqual([
      ["Arc lamp", "Gets its power from Wall switch"],
      ["Second lamp", "Gets its power from Wall switch"],
    ]);
    const light_pairs = { [switchId]: lampId };
    expect(told(hall, { ...configOf(), light_pairs })).toEqual([
      ["Second lamp", "Gets its power from Wall switch"],
    ]);
  });

  it("is only said where the switch is no light, and to administrators alone", () => {
    const relay: FixtureEntity = {
      id: "switch.relay",
      device: "relay",
      area: "hall",
      attributes: { friendly_name: "Relay" },
    };
    const home = homeWith([...lampWithSwitch("hall", { on: true }), relay]);
    store.relations = [found("feeds", relay.id, lampId)];
    expect(asked(home)).toEqual([]);
    expect(told(home)).toEqual([["Arc lamp", "Gets its power from Relay"]]);
    expect(told({ ...home, user: { is_admin: false } })).toEqual([]);
    expect(told(home, { ...configOf(), hide: [relay.id] })).toEqual([]);
    const { [relay.id]: entry, ...others } = home.entities;
    const hiddenThere = { ...others, [relay.id]: { ...entry!, hidden: true } };
    expect(told({ ...home, entities: hiddenThere })).toEqual([]);
    store.relations = [found("feeds", relay.id, lampId, false)];
    expect(told(home)).toEqual([]);
  });

  it("is not said again where it is asked about or answered", () => {
    store.relations = [found("feeds", switchId, lampId)];
    expect(told(hall)).toEqual([]);
    for (const answer of [lampId, false as const])
      expect(told(hall, { ...configOf(), light_pairs: { [switchId]: answer } })).toEqual([]);
  });

  it("counts for nothing once one of them is hidden, also before a new calculation", () => {
    const relay: FixtureEntity = { id: "switch.relay", device: "relay", area: "hall" };
    const home = homeWith([...lampWithSwitch("hall"), relay]);
    expect(asked(home)).toHaveLength(1);
    // The past knows another switch for the lamp, so nothing is guessed.
    store.relations = [found("feeds", relay.id, lampId)];
    expect(asked(home)).toEqual([]);
    home.entities[relay.id]!.hidden = true;
    expect(asked(home)).toHaveLength(1);
  });

  it("wins over a guess that contradicts it", () => {
    const alone = homeWith([
      ...lampWithSwitch("hall"),
      ...SECOND.map((light) => ({ ...light, area: "kitchen" })),
    ]);
    expect(asked(alone)).toHaveLength(1);
    store.relations = [found("feeds", "light.second_switch", lampId)];
    expect(asked(withState(alone, switchId, "off"))).toEqual([]);
  });
});

it("names no device that tells about a person by now", () => {
  const stairs: FixtureEntity = {
    id: "binary_sensor.stairs",
    device: "stairs",
    area: "hall",
    attributes: { device_class: "motion" },
  };
  const worn: FixtureEntity = {
    id: "binary_sensor.worn",
    device: "watch",
    attributes: { device_class: "motion" },
  };
  store.relations = [found("same_room", worn.id, stairs.id)];
  const roomsIn = (...others: FixtureEntity[]): string[] =>
    pageOf(homeWith([stairs, worn, ...others]))
      .lines.filter(({ group }) => group === "rooms")
      .map(({ key }) => key);
  expect(roomsIn()).toEqual(["room watch"]);
  expect(roomsIn(...watch())).toEqual([]);
});
