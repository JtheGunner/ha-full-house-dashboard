import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { savePopups } from "./dashboard-store";
import type { HomeAssistant } from "./types";

type Message = { type: string; [key: string]: unknown };

function connected(answer: (message: Message) => unknown): {
  hass: HomeAssistant;
  sent: Message[];
} {
  const sent: Message[] = [];
  const hass = fixtureHass({}, []);
  hass.callWS = vi.fn(async (message: Message) => {
    sent.push(message);
    return answer(message);
  }) as HomeAssistant["callWS"];
  return { hass, sent };
}

afterEach(() => window.history.replaceState(null, "", "/"));

describe("savePopups", () => {
  it("changes only the popups of what is saved now", async () => {
    window.history.replaceState(null, "", "/my-home/room-living");
    const saved = {
      title: "Kept",
      strategy: { type: "custom:full-house", hide: ["light.x"], popups: { domains: {} } },
    };
    const { hass, sent } = connected(({ type }) => (type === "lovelace/config" ? saved : null));
    const popups = { entities: { "light.a": { title: "A" } } };
    const strategy = { type: "custom:full-house", hide: ["light.x"], popups };
    expect(await savePopups(hass, () => popups)).toEqual(strategy);
    expect(sent).toEqual([
      { type: "lovelace/config", url_path: "my-home" },
      { type: "lovelace/config/save", url_path: "my-home", config: { title: "Kept", strategy } },
    ]);
  });

  it("removes the key when nothing differs any more, also on the default dashboard", async () => {
    window.history.replaceState(null, "", "/lovelace/home");
    const saved = { strategy: { type: "custom:full-house", popups: { domains: {} } } };
    const { hass, sent } = connected(() => saved);
    expect(await savePopups(hass, () => undefined)).toEqual({ type: "custom:full-house" });
    expect(sent[1]!.url_path).toBeNull();
  });

  it("never overwrites a dashboard of another kind", async () => {
    const { hass, sent } = connected(() => ({ views: [] }));
    await expect(savePopups(hass, () => undefined)).rejects.toMatchObject({ reason: "other" });
    expect(sent).toHaveLength(1);
  });

  it("tells a YAML dashboard from another failure", async () => {
    const failing = (message: string): HomeAssistant =>
      connected(({ type }) => {
        if (type === "lovelace/config") return { strategy: { type: "custom:full-house" } };
        throw { code: "error", message };
      }).hass;
    await expect(savePopups(failing("Not supported"), () => undefined)).rejects.toMatchObject({
      reason: "yaml",
    });
    await expect(savePopups(failing("Unauthorized"), () => undefined)).rejects.toMatchObject({
      reason: "other",
      message: "Unauthorized",
    });
  });
});
