import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import { combining, person, template, tracker } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import { takeInventory } from "./inventory";
import { findPresence, sourcesOf, type Presence } from "./people";

const find = (entities: FixtureEntity[], topics?: TopicsConfig, hide?: string[]): Presence => {
  const hass = fixtureHass({ hall: "Hall" }, entities);
  return findPresence(hass, takeInventory(hass, hide), topics);
};
/** The sources of everybody, by person. */
const sources = (...args: Parameters<typeof find>): Record<string, string[]> =>
  Object.fromEntries(find(...args).persons.map((one) => [one.id, sourcesOf(one)]));

const ADA = person("ada", "home", ["phone", "wifi"]);
const PHONE = tracker("phone", "home", { type: "gps", device: "phone" });
const WIFI = tracker("wifi", "home", { device: "wifi" });
const PING: FixtureEntity = {
  id: "binary_sensor.wifi_ping",
  device: "wifi",
  attributes: { device_class: "connectivity" },
};
const BEN = person("ben", "home", ["ben_wifi"]);
const BEN_WIFI = tracker("ben_wifi", "home", { device: "ben_wifi" });
const OWN = ["person.ada", "device_tracker.phone", "device_tracker.wifi"];

describe("the trackers of a person", () => {
  it("are those that are assigned, and those on the same devices", () => {
    const beside = tracker("phone_ble", "home", { type: "bluetooth_le", device: "phone" });
    expect(sources([ADA, PHONE, WIFI])).toEqual({ "person.ada": OWN });
    expect(sources([ADA, PHONE, WIFI, beside])["person.ada"]).toEqual([
      "person.ada",
      "device_tracker.phone",
      "device_tracker.phone_ble",
      "device_tracker.wifi",
    ]);
  });

  it("are never those of the network or of another person", () => {
    const others = [
      tracker("switch", "home", { device: "switch" }),
      tracker("access_point", "home"),
      BEN_WIFI,
    ];
    expect(sources([ADA, BEN, PHONE, WIFI, ...others])).toEqual({
      "person.ada": OWN,
      "person.ben": ["person.ben", "device_tracker.ben_wifi"],
    });
    expect(sources(others)).toEqual({});
  });

  it("are only the assigned ones where a router carries those of its whole network", () => {
    const inNetwork = (name: string): FixtureEntity =>
      tracker(name, "home", { device: "router", attributes: { mac: `00:00:5E:00:53:${name}` } });
    const network = ["wifi", "switch", "access_point"].map(inNetwork);
    expect(sources([ADA, PHONE, ...network])["person.ada"]).toEqual(OWN);
  });

  it("are only the assigned ones where a device has several of the network without an address", () => {
    const inNetwork = (name: string): FixtureEntity => tracker(name, "home", { device: "router" });
    const network = ["wifi", "switch"].map(inNetwork);
    expect(sources([ADA, PHONE, ...network])["person.ada"]).toEqual(OWN);
    // One that cannot be reached does not say what it is.
    const silent = network.map((entity) => ({ ...entity, state: "unavailable", attributes: {} }));
    expect(sources([ADA, PHONE, ...silent])["person.ada"]).toEqual(OWN);
  });

  it("are both of a phone that is known in the network and by its position", () => {
    const wifi = tracker("wifi", "home", { device: "phone" });
    const gps = tracker("gps", "home", { type: "gps", device: "phone" });
    expect(sources([person("ada", "home", ["wifi"]), wifi, gps])["person.ada"]).toEqual([
      "person.ada",
      "device_tracker.wifi",
      "device_tracker.gps",
    ]);
  });

  it("are not those of another person on a shared device", () => {
    const shared = tracker("ben_wifi", "home", { device: "wifi" });
    expect(sources([ADA, BEN, PHONE, WIFI, shared])["person.ada"]).toEqual(OWN);
  });

  it("do not include what the user hid or left out", () => {
    const rest = ["person.ada", "device_tracker.phone"];
    expect(sources([ADA, PHONE, { ...WIFI, hidden: true }])["person.ada"]).toEqual(rest);
    expect(sources([ADA, PHONE, WIFI], {}, ["device_tracker.wifi"])["person.ada"]).toEqual(rest);
    expect(sources([ADA, PHONE, WIFI], { leave_out: ["device_tracker.wifi"] })).toEqual({
      "person.ada": rest,
    });
  });

  it("may be missing", () => {
    expect(sources([person("ada", "unknown")])).toEqual({ "person.ada": ["person.ada"] });
    expect(sources([{ id: "person.ada" }])).toEqual({ "person.ada": ["person.ada"] });
  });
});

describe("a helper that names what it combines", () => {
  it.each([
    ["trackers", combining("group.ada", "home", ["device_tracker.phone", "device_tracker.wifi"])],
    [
      "the person and a ping of the same phone",
      combining("group.ada", "home", ["person.ada", PING.id]),
    ],
    ["sensors, without a class", combining("binary_sensor.ada", "on", [PING.id])],
  ])("belongs to the person of its members: %s", (_, helper) => {
    const { persons, asked } = find([ADA, BEN, PHONE, WIFI, PING, BEN_WIFI, helper]);
    expect(persons[0]!.helpers).toEqual([{ id: helper.id, members: helper.attributes!.entity_id }]);
    expect(persons[1]!.helpers).toEqual([]);
    expect(asked).toEqual([]);
  });

  it("also belongs to them when it hides its members", () => {
    const hidden = [PHONE, WIFI].map((entity) => ({ ...entity, hidden: true }));
    const helper = combining(
      "group.ada",
      "home",
      hidden.map(({ id }) => id),
    );
    expect(sources([ADA, ...hidden, helper])["person.ada"]).toEqual(["group.ada", "person.ada"]);
  });

  it("belongs to nobody when a member is somebody else's, or nobody's", () => {
    for (const stranger of [
      "person.ben",
      "device_tracker.ben_wifi",
      "device_tracker.tv",
      "light.a",
    ]) {
      const helper = combining("group.all", "home", ["person.ada", stranger]);
      const { persons } = find([ADA, BEN, PHONE, WIFI, BEN_WIFI, tracker("tv", "home"), helper]);
      expect(
        persons.flatMap(({ helpers }) => helpers),
        stranger,
      ).toEqual([]);
    }
  });

  it("may combine another helper, and one that names itself ends", () => {
    const inner = combining("group.inner", "home", ["device_tracker.wifi", "group.outer"]);
    const outer = combining("group.outer", "home", ["group.inner", "device_tracker.phone"]);
    const { persons } = find([ADA, PHONE, WIFI, inner, outer]);
    expect(persons[0]!.helpers.map(({ id }) => id)).toEqual(["group.inner", "group.outer"]);
    expect(persons[0]!.helpers[1]!.members).toEqual([
      "group.inner",
      "device_tracker.wifi",
      "device_tracker.phone",
    ]);
  });

  it("is none when it is something else on the phone", () => {
    const light = { ...combining("light.phone", "on", ["device_tracker.phone"]) };
    const scene = combining("scene.evening", "unknown", ["person.ada"]);
    const battery = combining("binary_sensor.power", "on", [PING.id]);
    battery.attributes!.device_class = "battery";
    expect(sources([ADA, PHONE, WIFI, PING, light, scene, battery])["person.ada"]).toEqual(OWN);
  });

  it("makes its members ones that something relies on", () => {
    const helper = combining("group.all", "home", ["person.ada", "person.ben"]);
    expect([...find([ADA, BEN, helper]).combined]).toEqual(["person.ada", "person.ben"]);
  });
});

describe("a helper that does not name what it reads", () => {
  const helper = template("somebody", "on");

  it.each(["template", "bayesian"])("belongs to the only person: %s", (platform) => {
    const { persons, asked } = find([ADA, { ...helper, platform }]);
    expect(persons[0]!.helpers).toEqual([{ id: helper.id, members: [] }]);
    expect(asked).toEqual([]);
  });

  it("is a question with several people, also when one of them is hidden", () => {
    for (const others of [
      [ADA, BEN],
      [ADA, { ...BEN, hidden: true }],
    ]) {
      const { persons, asked } = find([...others, helper]);
      expect(persons.flatMap(({ helpers }) => helpers)).toEqual([]);
      expect(asked).toEqual([helper.id]);
    }
  });

  it("is none in a room, of another class or from another integration", () => {
    const radar = { ...helper, area: "hall" };
    const other = { ...helper, platform: "mqtt" };
    const motion = { ...helper, attributes: { device_class: "motion" } };
    for (const entity of [radar, other, motion]) {
      expect(sources([ADA, entity])["person.ada"]).not.toContain(helper.id);
      expect(find([ADA, BEN, entity]).asked).toEqual([]);
    }
  });

  it("is settled by the answer of the user", () => {
    const chosen = find([ADA, BEN, helper], { presence: { "person.ada": helper.id } });
    expect(chosen.persons.map((one) => one.chosen)).toEqual([helper.id, undefined]);
    expect(chosen.asked).toEqual([]);
    const without = find([ADA, BEN, helper], { leave_out: [helper.id] });
    expect([without.asked, without.dismissed]).toEqual([[], [helper.id]]);
    expect(sources([ADA, helper], { leave_out: [helper.id] })["person.ada"]).toEqual([
      "person.ada",
    ]);
  });

  it("asks nothing without people", () => {
    expect(find([helper])).toMatchObject({ persons: [], asked: [], dismissed: [] });
  });
});
