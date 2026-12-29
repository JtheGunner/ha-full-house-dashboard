import { describe, expect, it } from "vitest";
import type { Room } from "./home-model";
import { roomGroups } from "./room-groups";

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
});
