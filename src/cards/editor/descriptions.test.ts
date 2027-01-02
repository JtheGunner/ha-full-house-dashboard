import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import "../../../test/mount";
import { EMPTY_CONFIG } from "../base-card";
import type { CardEditor } from "./card-editor";
import { cleanConfig } from "./clean";
import { DESCRIPTIONS } from "./descriptions";

const hass = fixtureHass({}, []);
const home = { rooms: [], batteries: [], problems: [], lightPairs: {}, readings: {} };
const cards = Object.keys(DESCRIPTIONS) as (keyof typeof DESCRIPTIONS)[];

describe("the descriptions", () => {
  it.each(cards)("belong to the editor of the card: %s", async (card) => {
    const constructor = customElements.get(`fh-${card}-card`) as unknown as {
      getConfigElement: () => Promise<CardEditor>;
    };
    const element = await constructor.getConfigElement();
    expect(element.localName).toBe("fh-card-editor");
    expect(element.description).toBe(DESCRIPTIONS[card]);
  });

  it.each(cards)("name only options that are cleaned: %s", (card) => {
    const chosen = { value_entity: "sensor.a", subtitle_entity: "sensor.a" };
    const names = [{}, chosen].flatMap((config) =>
      DESCRIPTIONS[card].fields(hass, config, home, EMPTY_CONFIG).map(({ name }) => name),
    );
    expect(cleanConfig(Object.fromEntries(names.map((name) => [name, ""])))).toEqual({});
  });
});
