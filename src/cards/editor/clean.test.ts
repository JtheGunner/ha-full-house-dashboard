import { describe, expect, it } from "vitest";
import { cleanConfig } from "./clean";

const type = "custom:fh-room-card";

describe("cleanConfig", () => {
  it("removes what says nothing", () => {
    expect(
      cleanConfig({
        type,
        name: "",
        subtitle: "   ",
        icon: null,
        color: undefined,
        wide: false,
        buttons: [],
      }),
    ).toEqual({ type });
  });

  it("keeps what says something, also a space that a next word may follow", () => {
    const config = { type, room: "bath", name: "Den ", wide: true, value_entity: 0 };
    expect(cleanConfig(config)).toEqual(config);
  });

  it("does not touch what is not an option of the cards", () => {
    const config = {
      type: "",
      dashboard: { type: "", hide: [], title: "" },
      grid_options: { rows: null, columns: false },
      visibility: [],
      card_mod: false,
      view_layout: "",
    };
    expect(cleanConfig(config)).toStrictEqual(config);
  });

  it("cleans the entries of a list and drops those without an entity", () => {
    expect(
      cleanConfig({
        type,
        buttons: [
          { entity: "light.a", icon: "", tap_action: undefined, note: "" },
          { icon: "mdi:lamp" },
          { entity: " " },
          null,
        ],
        entities: ["light.a", "", { entity: "light.b", name: " ", icon: "mdi:lamp" }],
      }),
    ).toStrictEqual({
      type,
      buttons: [{ entity: "light.a", note: "" }],
      entities: ["light.a", { entity: "light.b", icon: "mdi:lamp" }],
    });
  });

  it("removes a list whose entries all go", () => {
    expect(cleanConfig({ type, buttons: [{ icon: "mdi:lamp" }] })).toEqual({ type });
  });

  it("never looks inside an action", () => {
    const tap_action = { action: "perform-action", data: { flash: false, text: "", list: [] } };
    const config = { type, tap_action, buttons: [{ entity: "light.a", tap_action }] };
    expect(cleanConfig(config)).toStrictEqual(config);
  });

  it("leaves a list alone that is none", () => {
    expect(cleanConfig({ type, buttons: "light.a" })).toEqual({ type, buttons: "light.a" });
  });

  it("does not change what it is given", () => {
    const config = { type, name: "", buttons: [{ entity: "light.a", icon: "" }, {}] };
    const before = structuredClone(config);
    cleanConfig(config);
    expect(config).toStrictEqual(before);
  });
});
