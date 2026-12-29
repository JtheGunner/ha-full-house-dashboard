import { expect, it } from "vitest";
import { toYaml } from "./yaml";

it("writes a popup configuration as YAML", () => {
  const popups = {
    entities: {
      "light.a": {
        sections: [
          "controls",
          { type: "text", title: "Küche", text: "On: always\nReally" },
          { type: "cards", cards: [{ type: "gauge", entity: "sensor.a", min: 0, needle: true }] },
        ],
        add: [],
      },
    },
  };
  expect(toYaml({ popups })).toBe(`popups:
  entities:
    light.a:
      sections:
        - controls
        - type: text
          title: Küche
          text: "On: always\\nReally"
        - type: cards
          cards:
            - type: gauge
              entity: sensor.a
              min: 0
              needle: true
      add: []`);
});

it("quotes what YAML would read as something else", () => {
  expect(toYaml(["yes", "12", "", "- a", "a #b", "null", null])).toBe(
    '- "yes"\n- "12"\n- ""\n- "- a"\n- "a #b"\n- "null"\n- null',
  );
  expect(toYaml({ popups: {} })).toBe("popups: {}");
});
