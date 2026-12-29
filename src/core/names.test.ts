import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { nameInRoom, nameOfDevice } from "./names";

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

describe("nameOfDevice", () => {
  it("prefers the name that the user gave the device", () => {
    const hass = fixtureHass({}, [
      {
        id: "sensor.washer",
        device: "washer",
        deviceName: "WM 3000",
        attributes: { friendly_name: "WM 3000 State" },
      },
      { id: "plant.fern", attributes: { friendly_name: "Fern" } },
    ]);
    expect(nameOfDevice(hass, "sensor.washer")).toBe("WM 3000");
    hass.devices.washer!.name_by_user = "Washing machine";
    expect(nameOfDevice(hass, "sensor.washer")).toBe("Washing machine");
    expect(nameOfDevice(hass, "plant.fern")).toBe("Fern");
    expect(nameOfDevice(hass, "plant.gone")).toBe("plant.gone");
  });
});
