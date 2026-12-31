/** The Home Assistant of the tests has no sun, so without this the time of day follows the clock. */
async function request(method: "POST" | "DELETE", body?: object): Promise<void> {
  const { E2E_URL: url, E2E_TOKEN: token } = process.env;
  const response = await fetch(`${url}/api/states/sun.sun`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body && { body: JSON.stringify(body) }),
  });
  if (!response.ok && response.status !== 404)
    throw new Error(`The sun cannot be changed: ${response.status}`);
}

/** Puts the sun this many degrees above the horizon; near it, it rises or sets. */
export const setSun = (elevation: number, rising = false): Promise<void> =>
  request("POST", {
    state: elevation > 0 ? "above_horizon" : "below_horizon",
    attributes: { elevation, rising },
  });

export const removeSun = (): Promise<void> => request("DELETE");
