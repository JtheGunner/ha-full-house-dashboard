import { describe, expect, it } from "vitest";
import { nameInRoom } from "./names";

describe("nameInRoom", () => {
  it.each([
    ["Ceiling light Kitchen", "Kitchen", "Ceiling light"],
    ["Kitchen ceiling light", "Kitchen", "Ceiling light"],
    ["Licht Küche primär", "Küche", "Licht primär"],
    ["Kitchen", "Kitchen", "Kitchen"],
    ["Kitchenette lamp", "Kitchen", "Kitchenette lamp"],
    ["Lamp (big)", "Room (1)", "Lamp (big)"],
    ["Lamp", undefined, "Lamp"],
  ])("shortens %s in %s", (name, room, expected) => {
    expect(nameInRoom(name, room)).toBe(expected);
  });
});
