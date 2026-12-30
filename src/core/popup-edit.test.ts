import { describe, expect, it } from "vitest";
import type { CustomSection, PopupsConfig, PopupSection } from "./config";
import { BUILT_IN_SECTIONS, resolvePopup } from "./config";
import {
  applySections as apply,
  availableSections,
  currentSections,
  draftOf,
  inheritedSections,
  moveItem,
  otherOwnPopups,
  visibleSections,
  type EditScope,
} from "./popup-edit";

const NOTE: CustomSection = { type: "text", text: "Hello" };
const ALL = BUILT_IN_SECTIONS;

const applySections = (
  popups: PopupsConfig | undefined,
  entityId: string,
  scope: EditScope,
  sections: PopupSection[],
) => apply(popups, entityId, scope, sections, availableSections(entityId, true));

describe("draftOf", () => {
  it("lists what is shown and then what is hidden", () => {
    const items = draftOf(["history", NOTE], ["controls", "history", "device"]);
    expect(items.map(({ section, isVisible }) => [section, isVisible])).toEqual([
      ["history", true],
      [NOTE, true],
      ["controls", false],
      ["device", false],
    ]);
    expect(new Set(items.map(({ key }) => key)).size).toBe(4);
    expect(visibleSections(items)).toEqual(["history", NOTE]);
  });

  it("keeps the history last when something hidden is shown again", () => {
    const items = draftOf(["controls", "history"], ["controls", "device", "history"]);
    expect(items.map(({ section, isVisible }) => [section, isVisible])).toEqual([
      ["controls", true],
      ["device", false],
      ["history", true],
    ]);
  });
});

describe("availableSections", () => {
  it("leaves out what a device never has", () => {
    expect(availableSections("light.a", true)).toEqual([
      "controls",
      "members",
      "device",
      "history",
    ]);
    expect(availableSections("vacuum.a", true)).toEqual([
      "controls",
      "upkeep",
      "device",
      "history",
    ]);
    expect(availableSections("fan.a", true)).toEqual(["controls", "upkeep", "device", "history"]);
    expect(availableSections("sensor.a", false)).toEqual(["device", "history"]);
  });
});

describe("moveItem", () => {
  it("moves within the list and stays inside it", () => {
    expect(moveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveItem(["a", "b", "c"], 1, 9)).toEqual(["a", "c", "b"]);
    expect(moveItem(["a", "b", "c"], 1, -4)).toEqual(["b", "a", "c"]);
  });
});

describe("applySections", () => {
  it("saves a change for one device and leaves the others alone", () => {
    const before: PopupsConfig = {
      domains: { climate: { sections: ["controls"] } },
      entities: { "light.b": { title: "B" } },
    };
    expect(applySections(before, "light.a", "entities", ["history"])).toEqual({
      domains: { climate: { sections: ["controls"] } },
      entities: { "light.b": { title: "B" }, "light.a": { sections: ["history"] } },
    });
    expect(before.entities).toEqual({ "light.b": { title: "B" } });
  });

  it("saves nothing that equals the automatic content", () => {
    expect(applySections(undefined, "light.a", "entities", [...ALL])).toBeUndefined();
    expect(
      applySections(undefined, "climate.a", "domains", ["controls", "device", "history"]),
    ).toBeUndefined();
  });

  it("goes back to the content of the kind, and keeps title and icon", () => {
    const popups: PopupsConfig = {
      domains: { light: { sections: ["controls"] } },
      entities: { "light.a": { title: "A", icon: "mdi:lamp", sections: ["history"], add: [NOTE] } },
    };
    const inherited = inheritedSections("light.a", popups, "entities");
    expect(inherited).toEqual(["controls"]);
    expect(applySections(popups, "light.a", "entities", inherited)).toEqual({
      domains: { light: { sections: ["controls"] } },
      entities: { "light.a": { title: "A", icon: "mdi:lamp" } },
    });
  });

  it("shows exactly the chosen sections although the kind adds some", () => {
    const popups: PopupsConfig = { domains: { light: { add: [NOTE] } } };
    const next = applySections(popups, "light.a", "entities", ["controls"]);
    expect(resolvePopup("light.a", next).sections).toEqual(["controls"]);
    expect(resolvePopup("light.b", next).sections).toEqual([...ALL.slice(0, -1), NOTE, "history"]);
  });

  it("applies a change of the kind to this device, too, and spares other own popups", () => {
    const popups: PopupsConfig = {
      entities: {
        "light.a": { title: "A", sections: ["device"] },
        "light.b": { sections: ["history"] },
      },
    };
    const next = applySections(popups, "light.a", "domains", ["controls"]);
    expect(currentSections("light.a", next, "entities")).toEqual(["controls"]);
    expect(currentSections("light.b", next, "entities")).toEqual(["history"]);
    expect(currentSections("light.c", next, "entities")).toEqual(["controls"]);
    expect(resolvePopup("light.a", next).title).toBe("A");
    expect(otherOwnPopups("light.a", popups)).toBe(1);
    expect(otherOwnPopups("climate.a", popups)).toBe(0);
  });

  it("keeps what other own popups show, also when it came from the kind", () => {
    const own: CustomSection = { type: "text", text: "Own" };
    const popups: PopupsConfig = {
      domains: { light: { sections: ["history"], add: [NOTE] } },
      entities: {
        "light.b": { title: "B", sections: ["controls"] },
        "light.c": { add: [own] },
        "light.d": { title: "D" },
        "climate.a": { sections: ["device"] },
      },
    };
    const next = applySections(popups, "light.a", "domains", ["members", NOTE]);
    for (const id of ["light.b", "light.c", "climate.a"])
      expect(resolvePopup(id, next)).toEqual(resolvePopup(id, popups));
    for (const id of ["light.a", "light.d", "light.e"])
      expect(resolvePopup(id, next).sections).toEqual(["members", NOTE]);
  });

  it("treats an empty entry in YAML as none", () => {
    const popups = {
      domains: { cover: null },
      entities: { "climate.b": null, "light.b": null },
    } as unknown as PopupsConfig;
    expect(otherOwnPopups("climate.a", popups)).toBe(0);
    expect(applySections(popups, "climate.a", "entities", ["history"])).toEqual({
      entities: { "climate.a": { sections: ["history"] } },
    });
    expect(applySections(popups, "climate.a", "domains", ["history"])).toEqual({
      domains: { climate: { sections: ["history"] } },
    });
  });

  it("can hide everything", () => {
    const next = applySections(undefined, "light.a", "entities", []);
    expect(resolvePopup("light.a", next).sections).toEqual([]);
  });
});
