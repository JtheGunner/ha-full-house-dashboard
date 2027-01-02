import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { HomeAssistantClient } from "./client.ts";
import { resetDashboard } from "./dashboards.ts";

interface Tokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

const READY_TIMEOUT_MS = 60_000;
/** The cost of the electricity, see `past.py`. */
const LAST_OF_PAST = "full_house_demo_energy:cost";

async function post<T>(url: string, body: object, token?: string): Promise<T> {
  const isForm = body instanceof URLSearchParams;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      ...(!isForm && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: isForm ? body : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${url}: ${response.status} ${await response.text()}`);
  return (await response.json()) as T;
}

/** Goes through Home Assistant's first setup. Nobody learns the password; the tokens are enough. */
async function createAdmin(url: string, clientId: string): Promise<Tokens> {
  const { auth_code } = await post<{ auth_code: string }>(`${url}/api/onboarding/users`, {
    name: "Demo",
    username: "demo",
    password: randomBytes(24).toString("base64url"),
    client_id: clientId,
    language: "en",
  });
  const request = { grant_type: "authorization_code", code: auth_code, client_id: clientId };
  const tokens = await post<Tokens>(`${url}/auth/token`, new URLSearchParams(request));
  const finish = (step: string, body: object = {}): Promise<unknown> =>
    post(`${url}/api/onboarding/${step}`, body, tokens.access_token);
  await finish("core_config");
  await finish("analytics");
  await finish("integration", { client_id: clientId, redirect_uri: clientId });
  return tokens;
}

/** The invented home puts its devices into their rooms and writes its past after everything else. */
async function waitForHome(client: HomeAssistantClient): Promise<void> {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  const isKnown = async (): Promise<boolean> => {
    const { state } = await client.call<{ state: string }>("get_config");
    const vacuum = await client
      .call<{ options: { vacuum?: object } }>("config/entity_registry/get", {
        entity_id: "vacuum.robot",
      })
      .catch(() => undefined);
    // The rooms of the vacuum are the last thing it sets.
    if (state !== "RUNNING" || !vacuum?.options.vacuum) return false;
    // Nothing of the invented past comes later, and the dashboard asks for it only once an hour.
    const past = await client.call<{ statistic_id: string }[]>("recorder/list_statistic_ids");
    return past.some(({ statistic_id }) => statistic_id === LAST_OF_PAST);
  };
  while (Date.now() < deadline) {
    if (await isKnown()) return;
    await sleep(250);
  }
  throw new Error("The invented home did not appear in Home Assistant in time");
}

/** What the browser needs to be logged in, in the format of Playwright. */
function browserLogin(url: string, clientId: string, tokens: Tokens): object {
  const expires = Date.now() + tokens.expires_in * 1000;
  const values = {
    hassTokens: { ...tokens, hassUrl: url, clientId, expires },
    selectedLanguage: "en",
  };
  const localStorage = Object.entries(values).map(([name, value]) => ({
    name,
    value: JSON.stringify(value),
  }));
  return { cookies: [], origins: [{ origin: url, localStorage }] };
}

/**
 * Prepares a fresh Home Assistant, writes the login for the browser and returns the token. Each
 * dashboard gets its content from `fill`, by default the automatic one of ours.
 */
export async function setUp(
  url: string,
  dashboards: string[],
  loginFile: string,
  fill: (client: HomeAssistantClient, path: string) => Promise<unknown> = resetDashboard,
): Promise<string> {
  const clientId = `${url}/`;
  const tokens = await createAdmin(url, clientId);
  const client = await HomeAssistantClient.connect(url, tokens.access_token);
  try {
    await client.call("frontend/set_user_data", { key: "language", value: { language: "en" } });
    await waitForHome(client);
    for (const path of dashboards) {
      await client.call("lovelace/dashboards/create", { url_path: path, title: path });
      await fill(client, path);
    }
  } finally {
    client.close();
  }
  const login = browserLogin(url, clientId, tokens);
  writeFileSync(loginFile, JSON.stringify(login), { mode: 0o600 });
  return tokens.access_token;
}
