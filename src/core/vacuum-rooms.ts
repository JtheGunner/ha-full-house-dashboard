import type { HomeAssistant } from "./types";

interface RegistryAnswer {
  options?: { vacuum?: { area_mapping?: Record<string, unknown[]> } };
}

/**
 * The areas a vacuum can clean one by one, as assigned in its settings in Home Assistant. The
 * entities Home Assistant hands to a dashboard do not say so; its registry has to be asked.
 */
export async function cleanableAreas(hass: HomeAssistant, entityId: string): Promise<string[]> {
  if (!hass.callWS) return [];
  const { options } = await hass.callWS<RegistryAnswer>({
    type: "config/entity_registry/get",
    entity_id: entityId,
  });
  return Object.entries(options?.vacuum?.area_mapping ?? {})
    .filter(([, segments]) => segments.length > 0)
    .map(([area]) => area);
}
