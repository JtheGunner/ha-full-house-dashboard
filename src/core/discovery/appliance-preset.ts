import type { ProgramParts } from "./program";
import type { Thing } from "./inventory";

/** What `ha_washdata` knows about a machine beyond its program. */
export function appliancePreset({
  facts,
}: Pick<Thing, "facts">): Pick<ProgramParts, "unload" | "maintenance"> {
  const find = (domain: string, key: string): string | undefined =>
    facts.find(
      (fact) => fact.platform === "ha_washdata" && fact.domain === domain && fact.key === key,
    )?.id;
  return {
    unload: find("button", "mark_unloaded"),
    maintenance: find("binary_sensor", "maintenance_due"),
  };
}
