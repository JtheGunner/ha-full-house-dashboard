import { randomBytes } from "node:crypto";
import type { Browser, Page } from "@playwright/test";
import { HomeAssistantClient } from "./client";

/** Logs in somebody who is no administrator, as the page for the login does it. */
async function logInUser(admin: HomeAssistantClient, url: string) {
  const [username, password] = ["guest", "test"].map(
    (name) => `${name}${randomBytes(12).toString("hex")}`,
  );
  const { user } = await admin.call<{ user: { id: string } }>("config/auth/create", {
    name: "Guest",
    group_ids: ["system-users"],
  });
  await admin.call("config/auth_provider/homeassistant/create", {
    user_id: user.id,
    username,
    password,
  });
  const clientId = `${url}/`;
  const post = async (path: string, body: object): Promise<Record<string, unknown>> => {
    const isForm = body instanceof URLSearchParams;
    const response = await fetch(`${url}${path}`, {
      method: "POST",
      body: isForm ? body : JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return (await response.json()) as Record<string, unknown>;
  };
  const { flow_id } = await post("/auth/login_flow", {
    client_id: clientId,
    handler: ["homeassistant", null],
    redirect_uri: clientId,
  });
  const { result: code } = await post(`/auth/login_flow/${String(flow_id)}`, {
    client_id: clientId,
    username,
    password,
  });
  const tokens = await post(
    "/auth/token",
    new URLSearchParams({
      grant_type: "authorization_code",
      code: String(code),
      client_id: clientId,
    }),
  );
  const hassTokens = {
    ...tokens,
    hassUrl: url,
    clientId,
    expires: Date.now() + Number(tokens.expires_in) * 1000,
  };
  return { id: user.id, token: String(tokens.access_token), hassTokens };
}

/** Runs `use` as somebody who is no administrator and who is gone from Home Assistant afterwards. */
export async function asGuest(
  browser: Browser,
  admin: HomeAssistantClient,
  use: (page: Page, client: HomeAssistantClient) => Promise<void>,
): Promise<void> {
  const url = process.env.E2E_URL!;
  const user = await logInUser(admin, url);
  try {
    const client = await HomeAssistantClient.connect(url, user.token);
    const localStorage = [
      { name: "hassTokens", value: JSON.stringify(user.hassTokens) },
      { name: "selectedLanguage", value: JSON.stringify("en") },
    ];
    const context = await browser.newContext({
      baseURL: url,
      storageState: { cookies: [], origins: [{ origin: url, localStorage }] },
    });
    try {
      await use(await context.newPage(), client);
    } finally {
      await context.close();
      client.close();
    }
  } finally {
    await admin.call("config/auth/delete", { user_id: user.id });
  }
}
