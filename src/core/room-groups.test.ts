import { describe, expect, it } from "vitest";
import type { Room } from "./home-model";
import { lightsAfterGroups, roomGroups } from "./room-groups";

interface GroupCase {
  title: string;
  lights: string[];
  lightMembers: Record<string, string[]>;
  listed: string[];
  counts: Record<string, number>;
}

const GROUP_CASES: GroupCase[] = [
  {
    title: "follow it, before the next group and the lights in none",
    lights: ["light.group_1", "light.group_2", "light.lamp"],
    lightMembers: { "light.group_1": ["light.a", "light.b"], "light.group_2": ["light.c"] },
    listed: ["light.group_1", "light.a", "light.b", "light.group_2", "light.c", "light.lamp"],
    counts: { "light.group_1": 2, "light.group_2": 1 },
  },
  {
    title: "follow only the first of two groups that share them",
    lights: ["light.group_1", "light.group_2"],
    lightMembers: {
      "light.group_1": ["light.a", "light.b"],
      "light.group_2": ["light.b", "light.c"],
    },
    listed: ["light.group_1", "light.a", "light.b", "light.group_2", "light.c"],
    counts: { "light.group_1": 2, "light.group_2": 1 },
  },
  {
    title: "give a second group of the same lights no number",
    lights: ["light.group_1", "light.group_2"],
    lightMembers: { "light.group_1": ["light.a"], "light.group_2": ["light.a"] },
    listed: ["light.group_1", "light.a", "light.group_2"],
    counts: { "light.group_1": 1 },
  },
  {
    title: "come before a group within the group, which is no light of its own",
    lights: ["light.all"],
    lightMembers: {
      "light.all": ["light.inner", "light.z"],
      "light.inner": ["light.a", "light.b"],
    },
    listed: ["light.all", "light.z", "light.inner", "light.a", "light.b"],
    counts: { "light.all": 3, "light.inner": 2 },
  },
  {
    title: "stand there once where the outer group names those of the inner one as well",
    lights: ["light.all"],
    lightMembers: { "light.all": ["light.a", "light.inner"], "light.inner": ["light.a"] },
    listed: ["light.all", "light.a", "light.inner"],
    counts: { "light.all": 1 },
  },
];

const room = (lists: Partial<Room>): Room =>
  ({
    lights: [],
    climates: [],
    covers: [],
    media: [],
    devices: [],
    openings: [],
    presence: [],
    ...lists,
  }) as unknown as Room;

describe("roomGroups", () => {
  it("keeps the order of the room page, with openings and presence as sensors", () => {
    const groups = roomGroups(
      room({
        presence: ["binary_sensor.radar"],
        openings: ["binary_sensor.door"],
        devices: ["fan.a"],
        media: ["media_player.a"],
        covers: ["cover.a"],
        climates: ["climate.a"],
        lights: ["light.a"],
      }),
    );
    expect(groups).toEqual([
      { title: "lights", entities: ["light.a"] },
      { title: "climate", entities: ["climate.a"] },
      { title: "covers", entities: ["cover.a"] },
      { title: "media", entities: ["media_player.a"] },
      { title: "devices", entities: ["fan.a"] },
      { title: "sensors", entities: ["binary_sensor.door", "binary_sensor.radar"] },
    ]);
  });

  it("leaves out what the room does not have", () => {
    expect(roomGroups(room({ covers: ["cover.a"] }))).toEqual([
      { title: "covers", entities: ["cover.a"] },
    ]);
    expect(roomGroups(room({}))).toEqual([]);
  });

  it("lists what one operates with the devices, and only what measures as a value", () => {
    const readings = ["sensor.co2", "button.gate", "binary_sensor.pump", "event.remote"];
    expect(roomGroups(room({ readings }))).toEqual([
      { title: "devices", entities: ["button.gate", "event.remote"] },
      { title: "sensors", entities: ["binary_sensor.pump"] },
      { title: "readings", entities: ["sensor.co2"] },
    ]);
  });
});

describe("the lights of a group", () => {
  it.each(GROUP_CASES)("$title", ({ lights, lightMembers, listed, counts }) => {
    expect(roomGroups(room({ lights, lightMembers }))[0]!.entities).toEqual(listed);
    expect(Object.fromEntries(lightsAfterGroups([{ lightMembers }], listed))).toEqual(counts);
  });

  it("are not counted where they do not follow it", () => {
    const rooms = [{ lightMembers: { "light.group": ["light.a"] } }];
    expect(lightsAfterGroups(rooms, ["light.group", "light.lamp", "light.a"]).size).toBe(0);
  });
});
