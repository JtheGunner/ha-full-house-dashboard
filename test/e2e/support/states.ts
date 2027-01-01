interface State {
  state: string;
  attributes: object;
}

async function request(entityId: string, init: RequestInit = {}): Promise<Response> {
  const { E2E_URL: url, E2E_TOKEN: token } = process.env;
  const response = await fetch(`${url}/api/states/${entityId}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`${entityId}: ${response.status}`);
  return response;
}

export const stateOf = async (entityId: string): Promise<State> =>
  (await request(entityId)).json() as Promise<State>;

/** Changes only the state, as the integration of the device would. */
export async function changeState(entityId: string, state: string): Promise<void> {
  const { attributes } = await stateOf(entityId);
  await request(entityId, { method: "POST", body: JSON.stringify({ state, attributes }) });
}
