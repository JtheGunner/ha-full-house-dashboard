import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass, type FixtureEntity } from "../fixture";
import { contact, detector, level, many, reading, single } from "./parts";

const states = (
  name: string,
  area: string,
  key: string | undefined,
  options: string[],
): FixtureEntity => ({
  id: `sensor.${name}`,
  device: name,
  area,
  key,
  attributes: { device_class: "enum", options },
});

const entities: FixtureEntity[] = [
  // An oven that no preset knows, but whose words are clear.
  states("oven", "kitchen", "mode", ["idle", "preheating", "cooking", "done"]),
  level("cooking_progress", "oven", "kitchen", { category: undefined }),
  // These give away too little, and have to be asked about.
  states("steamer", "kitchen", undefined, ["idle", "running", "done"]),
  level("filter", "hood", "kitchen"),
  single("switch", "freezer", "cellar"),
  { ...detector("door", "freezer", "cellar"), id: "binary_sensor.freezer_door" },
  // These say nothing at all.
  states("gadget", "cellar", "aura", ["mauve", "teal"]),
  ...many(40, (index) => ({ id: `sensor.value_${index}`, device: "gadget", area: "cellar" })),
  reading("temperature", "cellar_air", "cellar"),
  ...contact("cellar_door", "cellar"),
];

/** Nothing comes from an integration that the dashboard knows by name. */
export const unknownIntegrations = (): HomeAssistant =>
  fixtureHass(
    { kitchen: "Kitchen", cellar: "Cellar" },
    entities.map((entity) => ({ ...entity, platform: `mystery_${entity.device}` })),
  );
