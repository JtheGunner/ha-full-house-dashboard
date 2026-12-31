import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, mount, textOf } from "../../test/mount";
import type { UnassignedNoteCard } from "./unassigned-note-card";

afterEach(() => document.body.replaceChildren());

describe("fh-unassigned-note-card", () => {
  it.each([
    [
      "en",
      "Assign these devices to the area of a room in Home Assistant, and they appear there. Hide what you do not need in the settings of the dashboard.",
    ],
    [
      "de",
      "Ordne diese Geräte in Home Assistant dem Bereich eines Raums zu, dann erscheinen sie dort. Was du nicht brauchst, blendest du in den Einstellungen des Dashboards aus.",
    ],
  ])("says in %s what to do with the devices", async (language, text) => {
    const element = await mount<UnassignedNoteCard>("fh-unassigned-note-card", {
      hass: fixtureHass({}, [], language),
      config: { type: "" },
    });
    expect(textOf(find(element, "p"))).toBe(text);
  });

  it("takes the whole width, as high as it needs", () => {
    const element = document.createElement("fh-unassigned-note-card") as UnassignedNoteCard;
    expect(element.getGridOptions()).toEqual({ columns: "full", rows: "auto" });
  });
});
