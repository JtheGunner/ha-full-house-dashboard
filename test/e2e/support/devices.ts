import type { HomeAssistantClient } from "./client.ts";

/** The id that Home Assistant gave the device of an entity. */
export async function deviceOf(client: HomeAssistantClient, entity_id: string): Promise<string> {
  const entry = await client.call<{ device_id: string }>("config/entity_registry/get", {
    entity_id,
  });
  return entry.device_id;
}
