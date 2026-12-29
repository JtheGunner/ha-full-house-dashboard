import type { HomeAssistant } from "./types";

const ANSWER_MS = 3000;

interface RegistryAnswer {
  options?: { vacuum?: { area_mapping?: Record<string, unknown[]> } };
}

/**
 * The areas a vacuum can clean one by one, as assigned in its settings in Home Assistant. The
 * entities Home Assistant hands to a dashboard do not say so; its registry has to be asked.
 * Throws when Home Assistant does not answer in time.
 */
export async function cleanableAreas(hass: HomeAssistant, entityId: string): Promise<string[]> {
  if (!hass.callWS) throw new Error("no connection");
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("no answer")), ANSWER_MS);
  });
  const question = hass.callWS<RegistryAnswer>({
    type: "config/entity_registry/get",
    entity_id: entityId,
  });
  const { options } = await Promise.race([question, timeout]).finally(() => clearTimeout(timer));
  return Object.entries(options?.vacuum?.area_mapping ?? {})
    .filter(([area, segments]) => segments.length > 0 && hass.areas[area])
    .map(([area]) => area);
}
