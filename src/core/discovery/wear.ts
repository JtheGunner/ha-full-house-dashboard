import { purifierPartResets } from "../air-purifier-preset";
import { vacuumPartResets } from "../vacuum-preset";
import type { Fact } from "./inventory";
import {
  conditionOf,
  levelMeaning,
  namesConsumable,
  namesWearPart,
  TIME_UNITS,
  type LevelMeaning,
} from "./words";

/** What a sensor says about a part that wears out, or nothing when it names none. */
export function levelOf(fact: Fact): { meaning: LevelMeaning; resets?: string[] } | undefined {
  if (tellsCondition(fact)) return { meaning: "left" };
  if (!isLevel(fact)) return undefined;
  const resets = vacuumPartResets(fact.key) ?? purifierPartResets(fact.key);
  // The presets know only sensors for what is left.
  const meaning = resets ? "left" : levelMeaning(fact.key, fact.unit);
  return meaning && { meaning, resets };
}

/** Other classes, such as the battery of a brush, are no level of a part. */
const isLevel = ({ domain, deviceClass, unit }: Fact): boolean =>
  domain === "sensor" &&
  (deviceClass === "" || deviceClass === "duration") &&
  (unit === "%" || TIME_UNITS.includes(unit));

/**
 * Whether it says only that a part or a supply is fine or not: a warning such as `low_ink`, or a
 * sensor with words such as "good" and "change".
 */
function tellsCondition({ domain, deviceClass, key, options }: Fact): boolean {
  if (!namesConsumable(key) && !namesWearPart(key)) return false;
  if (domain === "binary_sensor") return deviceClass === "problem";
  if (domain !== "sensor" || deviceClass !== "enum") return false;
  const conditions = new Set(options.map(conditionOf));
  return conditions.has("fine") && conditions.has("due");
}
