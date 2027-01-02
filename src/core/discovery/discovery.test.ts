import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import {
  browser,
  contact,
  level,
  light,
  machine,
  many,
  reading,
  single,
  socket,
} from "../../../test/homes/parts";
import type { FullHouseConfig } from "../config";
import { buildHome } from "../home-model";
import { discoveryOf, type Discovery, machineFor } from "./discovery";

const discover = (entities: FixtureEntity[], options: Partial<FullHouseConfig> = {}): Discovery => {
  const hass = fixtureHass({ bath: "Bathroom", kitchen: "Kitchen" }, entities);
  const config = { type: "custom:full-house", ...options };
  return discoveryOf(hass, config, buildHome(hass, config));
};

describe("discoveryOf", () => {
  it("keeps the result as long as the home is the same", () => {
    const hass = fixtureHass({}, contact("door"));
    const config = { type: "custom:full-house" };
    const home = buildHome(hass, config);
    const first = discoveryOf(hass, config, home);
    expect(discoveryOf({ ...hass, states: { ...hass.states } }, config, home)).toBe(first);
    expect(discoveryOf(hass, config, buildHome(hass, config))).not.toBe(first);
  });

  it("knows nothing of what is hidden everywhere", () => {
    const { rated, layout } = discover(contact("door"), { hide: ["binary_sensor.door"] });
    expect(rated).toEqual([]);
    expect(layout.tiles).toEqual([]);
  });

  it("applies the answers of the user", () => {
    const filter = [level("filter", "hood"), level("filter", "vent")];
    expect(discover(filter)).toMatchObject({ rated: [], doubts: [{}, {}] });
    const answered = discover(filter, {
      topics: { show: ["sensor.hood_filter"], used: ["sensor.vent_filter"] },
    });
    expect(answered.doubts).toEqual([]);
    expect(answered.layout.tiles[0]!.household.map(({ parts }) => parts![0]!.isUsed)).toEqual([
      false,
      true,
    ]);
  });

  describe("a doubt that the user dismisses", () => {
    const status = {
      ...machine("server", "miele")[0]!,
      id: "sensor.server",
      // With the words of an oven, the door would settle it.
      attributes: { device_class: "enum", options: ["running", "paused", "stopped"] },
    };
    const relay = { id: "switch.relay", device: "server" };
    const serverDoor = { ...contact("server")[0]!, id: "binary_sensor.server_door" };

    it.each([
      ["wears", [level("filter", "hood")], "sensor.hood_filter"],
      ["program", [status], "sensor.server"],
      ["opens", [serverDoor, relay], "binary_sensor.server_door"],
    ])("is no question any more but left out: %s", (ability, entities, id) => {
      expect(discover(entities).doubts).toHaveLength(1);
      for (const show of [[], [id]]) {
        const { rated, doubts, layout } = discover(entities, { topics: { show, leave_out: [id] } });
        expect(doubts).toEqual([]);
        expect(layout.tiles).toEqual([]);
        expect(rated).toMatchObject([
          { ability, entities: [id], isShown: false, reasons: ["left_out"] },
        ]);
      }
    });

    it("changes nothing else on its device", () => {
      const device = [status, relay, serverDoor, level("marker", "server"), ...socket("plug")];
      for (const show of [[], ["sensor.server"]]) {
        const { rated, doubts, sockets } = discover(device, {
          topics: { show, leave_out: ["sensor.server"] },
        });
        expect(rated.map(({ ability, isShown }) => [ability, isShown])).toEqual([
          ["wears", true],
          ["program", false],
        ]);
        expect(doubts.map(({ question }) => question)).toEqual(["part_of_building"]);
        expect([...sockets]).toEqual([]);
      }
    });
  });

  it("does not bring back the devices of a hidden room", () => {
    const lamps = [light("bath", "bath"), light("kitchen", "kitchen"), light("lost")];
    const { layout } = discover(lamps, { rooms: { bath: { hide: true } }, hide: ["light.lost"] });
    expect(layout.unassigned.entities).toEqual([]);
  });

  it("counts what has no ability by integration", () => {
    const { rest } = discover([
      ...contact("door"),
      level("filter", "hood"),
      ...many(3, (index) =>
        reading("humidity", `meter${index}`, undefined, { platform: "meters" }),
      ),
      { id: "sensor.sun", unregistered: true },
    ]);
    // The battery of the contact and the sun have no integration here.
    expect(rest).toMatchObject([
      { platform: "meters", count: 3 },
      { platform: "", count: 2 },
    ]);
    expect(rest[1]!.things).toMatchObject([
      { thing: { id: "door" }, count: 1 },
      { thing: { id: "sensor.sun" }, count: 1 },
    ]);
  });

  it("gives the machine of a sensor for its state, unless the user left it out", () => {
    const washer = machine("washer", "miele");
    expect(machineFor(discover(washer), "sensor.washer")?.program?.state).toBe("sensor.washer");
    expect(machineFor(discover(washer), "sensor.washer_time")).toBeUndefined();
    const leftOut = discover(washer, { topics: { leave_out: ["sensor.washer"] } });
    expect(machineFor(leftOut, "sensor.washer")).toBeUndefined();
  });

  describe("sockets", () => {
    const sockets = (entities: FixtureEntity[], options?: Partial<FullHouseConfig>): string[] => [
      ...discover(entities, options).sockets,
    ];
    const washer = machine("washer", "miele", "bath");

    it("finds one in the area of a machine", () => {
      expect(sockets([...washer, ...socket("plug", "bath"), ...socket("tv", "kitchen")])).toEqual([
        "switch.plug",
      ]);
      expect(sockets(socket("plug", "bath"))).toEqual([]);
    });

    it("does not take a valve or a pump for watering that measures power for one", () => {
      for (const id of ["water_valve", "irrigation_pump"])
        expect(sockets([...washer, ...socket(id, "bath")])).toEqual([]);
    });

    it("finds the power switch of a machine that measures no power", () => {
      const of = (id: string, key: string): FixtureEntity => ({ id, key, device: "washer" });
      const own = [of("switch.washer_power", "power"), of("switch.washer_dry", "super_dry")];
      expect(sockets([...washer, ...own])).toEqual(["switch.washer_power"]);
    });

    it("takes every one while the area of a machine is not known", () => {
      const plugs = [...socket("plug"), ...socket("other", "bath")];
      const all = ["switch.plug", "switch.other"];
      expect(sockets([...machine("washer", "miele"), ...plugs])).toEqual(all);
      const dryer = machine("dryer", "miele", "kitchen");
      expect(sockets([...dryer, ...machine("washer", "miele"), ...plugs])).toEqual(all);
      const topics = { switchable: ["switch.plug"] };
      expect(sockets([...machine("washer", "miele"), ...plugs], { topics })).toEqual([
        "switch.other",
      ]);
      const leftOut = { leave_out: ["sensor.washer"] };
      expect(sockets([...machine("washer", "miele"), ...plugs], { topics: leftOut })).toEqual(all);
    });

    it("takes one whose own area is not known, but none without a machine", () => {
      const plugs = [...socket("plug"), ...socket("other", "bath")];
      expect(sockets([...washer, ...plugs])).toEqual(["switch.plug", "switch.other"]);
      expect(sockets([...machine("washer", "miele", "kitchen"), ...plugs])).toEqual([
        "switch.plug",
      ]);
      expect(sockets(plugs)).toEqual([]);
    });

    it("takes no assumed room for a known one", () => {
      const assumedIn = (device: string, entities: FixtureEntity[]): string[] => {
        const hass = fixtureHass({ bath: "Bathroom", kitchen: "Kitchen" }, [
          ...entities,
          single("binary_sensor", "motion", "bath"),
        ]);
        const config = { type: "custom:full-house" };
        const beside = { relation: "same_room" as const, b: "binary_sensor.motion" };
        const relation = { ...beside, a: device, confidence: 1, shown: true, isSure: true };
        const home = buildHome(hass, config, [relation]);
        expect(Object.values(home.assumedAreas ?? {})).toEqual(["bath"]);
        return [...discoveryOf(hass, config, home).sockets];
      };
      const kitchen = socket("plug", "kitchen");
      expect(assumedIn("sensor.washer", [...machine("washer", "miele"), ...kitchen])).toEqual([
        "switch.plug",
      ]);
      expect(assumedIn("switch.plug", [...washer, ...socket("plug")])).toEqual(["switch.plug"]);
      const other = [...machine("washer", "miele", "kitchen"), ...socket("plug")];
      expect(assumedIn("switch.plug", other)).toEqual(["switch.plug"]);
    });

    describe("with something hidden", () => {
      const home = [...washer, ...socket("plug", "bath")];
      const own = [...washer, ...socket("washer", "bath")];
      const WAYS: [string, (all: FixtureEntity[], ids: string[]) => Discovery][] = [
        [
          "in the registry",
          (all, ids) => discover(all.map((one) => ({ ...one, hidden: ids.includes(one.id) }))),
        ],
        ["with hide", (all, ids) => discover(all, { hide: ids })],
      ];

      describe.each(WAYS)("%s", (_, without) => {
        it.each([
          ["the power of the plug", ["sensor.plug_power"]],
          ["the state of the machine", ["sensor.washer"]],
          ["the time of the machine", ["sensor.washer_time"]],
          ["the whole machine", ["sensor.washer", "sensor.washer_time"]],
        ])("still protects a socket without %s", (_what, ids) => {
          const { sockets, rated, doubts, layout, rest } = without(home, ids);
          expect([...sockets]).toEqual(["switch.plug"]);
          // What is hidden is not mentioned anywhere else.
          const shown = JSON.stringify([rated, doubts, layout]);
          for (const id of ids) expect(shown).not.toContain(`"${id}"`);
          const count = rest.reduce((sum, item) => sum + item.count, 0);
          const known = [...rated.flatMap(({ entities }) => entities), ...doubts];
          expect(count + known.length).toBe(home.length - ids.length);
        });

        it.each([["sensor.washer_power"], ["sensor.washer"], ["sensor.washer_time"]])(
          "still protects the switch of the machine itself without %s",
          (id) => expect([...without(own, [id]).sockets]).toEqual(["switch.washer"]),
        );

        it("needs nothing for a socket whose switch is hidden", () => {
          const { sockets, switchable } = without(home, ["switch.plug"]);
          expect([[...sockets], switchable]).toEqual([[], []]);
        });

        it("does not lose a socket by hiding what leads its device", () =>
          expect([...without([...home, light("plug", "bath")], ["light.plug"]).sockets]).toEqual([
            "switch.plug",
          ]));
      });

      it("protects the socket of a machine in a hidden room", () =>
        expect(sockets(home, { rooms: { bath: { hide: true } } })).toEqual(["switch.plug"]));

      it("still gives back what the user wants to switch", () => {
        const { sockets, switchable } = discover(home, {
          hide: ["sensor.plug_power", "sensor.washer"],
          topics: { switchable: ["switch.plug"] },
        });
        expect([[...sockets], switchable]).toEqual([[], ["switch.plug"]]);
      });
    });

    it("needs a reading of power", () =>
      expect(sockets([...washer, single("switch", "plug", "bath")])).toEqual([]));

    describe("on a device with something that leads", () => {
      const plug = socket("plug", "bath");
      const beside = (domain: string, area = "bath"): FixtureEntity[] => [
        ...washer,
        ...socket("plug", area),
        single(domain, "plug", area),
      ];

      it.each(["light", "fan", "cover", "lock"])(
        "protects the switch beside a %s, which a socket or a relay can have as well",
        (domain) => {
          expect(sockets(beside(domain))).toEqual(["switch.plug"]);
          expect(sockets(beside(domain, "kitchen"))).toEqual([]);
        },
      );

      it.each(["climate", "media_player", "vacuum", "lawn_mower", "humidifier", "camera"])(
        "leaves the switch of a %s, which gives nothing else its power",
        (domain) => expect(sockets(beside(domain))).toEqual([]),
      );

      it("goes by the same rules for hidden sensors, the area and the choice of the user", () => {
        const night = [...washer, ...plug, light("plug", "bath")];
        for (const hide of [["sensor.plug_power"], ["sensor.washer"], ["light.plug"]])
          expect(sockets(night, { hide }), hide[0]).toEqual(["switch.plug"]);
        expect(sockets([...washer, ...socket("plug"), light("plug")])).toEqual(["switch.plug"]);
        const { sockets: guarded, switchable } = discover(night, {
          topics: { switchable: ["switch.plug"] },
        });
        expect([[...guarded], switchable]).toEqual([[], ["switch.plug"]]);
      });

      it("has nothing to protect on a lamp that only measures its power", () =>
        expect(
          sockets([...washer, light("lamp", "bath"), reading("power", "lamp", "bath")]),
        ).toEqual([]));
    });

    describe("in a group of switches", () => {
      const group = (name: string, ...members: string[]): FixtureEntity => ({
        id: `switch.${name}`,
        attributes: { entity_id: members },
      });
      const home = [...washer, ...socket("plug", "bath")];

      it("protects the group as well, also through another group", () => {
        const groups = [
          group("outer", "switch.inner"),
          group("inner", "switch.plug", "switch.tv"),
          group("others", "switch.tv"),
        ];
        expect(sockets([...home, ...groups])).toEqual([
          "switch.plug",
          "switch.outer",
          "switch.inner",
        ]);
      });

      it("protects a group that also has a valve, but not the valve", () =>
        expect(
          sockets([
            ...home,
            ...socket("water_valve", "bath"),
            group("leaving", "switch.water_valve", "switch.plug"),
            group("garden", "switch.water_valve"),
          ]),
        ).toEqual(["switch.plug", "switch.leaving"]));

      it("protects it while the group hides its members", () =>
        expect(sockets([...home, group("all", "switch.plug")], { hide: ["switch.plug"] })).toEqual([
          "switch.all",
        ]));

      it("gives the group back alone, or with its only socket", () => {
        const all = [...home, group("all", "switch.plug")];
        expect(sockets(all, { topics: { switchable: ["switch.all"] } })).toEqual(["switch.plug"]);
        expect(sockets(all, { topics: { switchable: ["switch.plug"] } })).toEqual([]);
      });

      it("lists neither among the devices without a room", () => {
        const all = [...machine("washer", "miele"), ...socket("plug"), group("all", "switch.plug")];
        const { sockets: guarded, layout } = discover(all);
        expect([...guarded]).toEqual(["switch.plug", "switch.all"]);
        expect(layout.unassigned.entities).toEqual([]);
      });

      it("bears a group that contains itself", () =>
        expect(sockets([...home, group("loop", "switch.loop")])).toEqual(["switch.plug"]));
    });

    it("looks where the machine says it is, and where its device is", () => {
      const plugs = [...socket("plug", "bath"), ...socket("other", "kitchen")];
      const all = fixtureHass({}, [...machine("washer", "miele", "kitchen"), ...plugs]);
      all.entities["sensor.washer"]!.area_id = "bath";
      const config: FullHouseConfig = { type: "custom:full-house" };
      const { sockets } = discoveryOf(all, config, buildHome(all, config));
      expect([...sockets]).toEqual(["switch.plug", "switch.other"]);
    });

    it("does not mind a leading kind that is only a setting or a report of the plug", () => {
      const plug = socket("plug", "bath");
      const extras: FixtureEntity[] = [
        { ...single("lock", "plug", "bath"), category: "config" },
        { ...light("plug", "bath"), device: "plug", category: "diagnostic" },
      ];
      for (const extra of extras)
        expect(sockets([...washer, ...plug, extra]), extra.id).toEqual(["switch.plug"]);
    });

    it("does not take its settings", () => {
      const setting = { device: "plug", id: "switch.led", category: "config" as const };
      expect(sockets([...washer, ...socket("plug", "bath"), { ...setting, area: "bath" }])).toEqual(
        ["switch.plug"],
      );
    });

    it("protects the switch of a machine that measures its own power, wherever that is", () => {
      const own = [...washer, ...socket("washer", "bath")];
      expect(sockets(own)).toEqual(["switch.washer"]);
      const setting = { ...single("switch", "washer", "bath"), id: "switch.washer_led" };
      expect(sockets([...own, { ...setting, category: "config" }])).toEqual(["switch.washer"]);
      // The light in a machine does not make it a lamp.
      expect(sockets([...own, light("washer", "bath")])).toEqual(["switch.washer"]);
      expect(discover(own, { topics: { switchable: ["switch.washer"] } })).toMatchObject({
        switchable: ["switch.washer"],
      });
    });

    it("leaves the switch of a machine that measures no power", () =>
      expect(sockets([...washer, single("switch", "washer", "bath")])).toEqual([]));

    it("still protects the socket of a machine that the user left out, for it runs as before", () => {
      const topics = { leave_out: ["sensor.washer"] };
      const devices = [...washer, single("switch", "washer", "bath"), ...socket("plug", "bath")];
      expect(sockets(devices, { topics })).toEqual(["switch.plug"]);
      const switchable = ["switch.plug"];
      expect(sockets(devices, { topics: { ...topics, switchable } })).toEqual([]);
    });

    it("protects the switch of a machine also when the machine is left out", () => {
      const topics = { leave_out: ["sensor.washer"] };
      const own = [...washer, ...socket("washer", "bath"), ...machine("dryer", "miele", "bath")];
      expect(sockets(own, { topics })).toEqual(["switch.washer"]);
    });

    it("gives back what the user wants to switch", () =>
      expect(
        sockets([...washer, ...socket("coffee", "bath")], {
          topics: { switchable: ["switch.coffee"] },
        }),
      ).toEqual([]));

    it("still knows that one of these would be a socket, but no other switch", () => {
      const topics = { switchable: ["switch.coffee", "switch.tv"] };
      const devices = [...washer, ...socket("coffee", "bath"), ...socket("tv", "kitchen")];
      expect(discover(devices, { topics }).switchable).toEqual(["switch.coffee"]);
    });
  });

  it("knows all people, also those the user left out", () => {
    const people = ["person.alex", "person.mia"].map((id) => ({ id, unregistered: true }));
    const { layout, ...found } = discover([...people, ...contact("a"), ...contact("b")], {
      topics: { leave_out: ["person.mia"] },
    });
    expect([layout.people, found.people]).toEqual([["person.alex"], ["person.alex", "person.mia"]]);
  });
});

describe("the fields", () => {
  const server = (rest: Partial<FixtureEntity> = {}): FixtureEntity[] => [
    {
      id: "sensor.server_size",
      device: "server",
      platform: "mystery_server",
      attributes: { device_class: "data_size", unit_of_measurement: "GB" },
      ...rest,
    },
    {
      id: "sensor.server_load",
      device: "server",
      platform: "mystery_server",
      key: "cpu_load",
      attributes: { unit_of_measurement: "%" },
      ...rest,
    },
  ];

  it("take their sources out of the rest, unless they were left out", () => {
    expect(discover(server())).toMatchObject({ fields: { fields: [{ sources: [{}] }] }, rest: [] });
    const { fields, rest } = discover(server(), {
      topics: { sources: { mystery_server: "leave_out" } },
    });
    expect(fields).toMatchObject({ fields: [], leftOut: [{ id: "mystery_server" }] });
    expect(rest).toMatchObject([{ platform: "mystery_server", count: 2 }]);
  });

  it("know nothing of an integration that is hidden, whatever was chosen", () => {
    const hide = server().map(({ id }) => id);
    for (const choice of [undefined, "technology", "leave_out"] as const)
      expect(
        discover(server(), {
          hide,
          topics: choice && { sources: { mystery_server: choice } },
        }).fields,
      ).toMatchObject({ fields: [], candidates: [], leftOut: [] });
  });

  it("are no news when a room shows them", () => {
    const radio = (area?: string): FixtureEntity => ({
      id: "media_player.radio",
      device: "radio",
      platform: "mystery_radio",
      service: true,
      area,
    });
    const isNew = (entities: FixtureEntity[]) => discover(entities).fields.fields[0]!.isNew;
    expect(isNew([light("lamp", "kitchen"), radio()])).toBe(true);
    expect(isNew([light("lamp", "kitchen"), radio("kitchen")])).toBe(false);
  });
});

describe("a browser that shows the dashboard", () => {
  const PLAYER = "media_player.browser";
  const lamps = [light("lamp", "kitchen"), light("lost")];

  it("is not listed among the devices without a room, and does not count there", () => {
    const { layout, browsers } = discover([...lamps, ...browser()]);
    expect(layout.unassigned).toEqual({ entities: ["light.lost"], isMost: false });
    expect(browsers).toEqual([PLAYER]);
    const tablet = discover([...lamps, ...browser(undefined, "fully_kiosk")]);
    expect(tablet.layout.unassigned.entities).toEqual(["light.lost", PLAYER]);
    expect(tablet.browsers).toEqual([]);
  });

  it("comes back when the user wants it", () => {
    const { layout, browsers } = discover([...lamps, ...browser()], {
      topics: { show: [PLAYER] },
    });
    expect(layout.unassigned.entities).toEqual(["light.lost", PLAYER]);
    expect(browsers).toEqual([]);
  });

  it("counts neither in the rest nor as media", () => {
    const service = browser().map((entity) => ({ ...entity, service: true }));
    const { rest, fields } = discover(service);
    expect(rest).toEqual([]);
    expect(fields).toMatchObject({ fields: [], candidates: [], leftOut: [] });
    const topics = { sources: { browser_mod: "media" } } as const;
    expect(discover(service, { topics }).fields.fields).toEqual([]);
  });

  it("makes no real area of the one it is in", () => {
    const washer = machine("washer", "miele", "bath").map((entity) => ({
      ...entity,
      service: true,
    }));
    const reasonsWith = (platform: string) =>
      discover([...washer, ...browser("bath", platform)]).rated[0]!.reasons;
    expect(reasonsWith("fully_kiosk")).toContain("in_room");
    expect(reasonsWith("browser_mod")).not.toContain("in_room");
  });

  it("is named by its first entity without a player, and not at all once it is hidden", () => {
    const entities = browser();
    const ids = entities.map(({ id }) => id);
    expect(discover(entities.slice(0, 2)).browsers).toEqual(["light.browser"]);
    expect(discover(entities, { hide: [PLAYER] }).browsers).toEqual(["light.browser"]);
    expect(discover(entities, { hide: ids }).browsers).toEqual([]);
    expect(discover(entities.map((entity) => ({ ...entity, hidden: true }))).browsers).toEqual([]);
  });
});
