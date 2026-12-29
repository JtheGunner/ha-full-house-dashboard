import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { saveDashboard } from "./dashboard-store";
import type { HomeAssistant } from "./types";

const height = (): string => document.body.style.minHeight;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

/** Saves a change and returns how high the page was held while Home Assistant saved it. */
async function save(failure?: Error): Promise<string | undefined> {
  let held: string | undefined;
  const hass = fixtureHass({}, []);
  hass.callWS = (async ({ type }: { type: string }) => {
    if (type === "lovelace/config") return { strategy: { type: "custom:full-house" } };
    held = height();
    if (failure) throw failure;
    return null;
  }) as HomeAssistant["callWS"];
  await saveDashboard(hass, "home", (config) => ({ ...config, hide: [] })).catch(() => undefined);
  return held;
}

it.each([undefined, new Error("no")])(
  "keeps the page as high as it is until it is drawn anew (failure: %s)",
  async (failure) => {
    expect(await save(failure)).toBe("3000px");
    expect(height()).toBe("3000px");
    await vi.advanceTimersByTimeAsync(2000);
    expect(height()).not.toBe("3000px");
  },
);

it("lets go only after the last of several changes", async () => {
  await save();
  await vi.advanceTimersByTimeAsync(1500);
  await save();
  await vi.advanceTimersByTimeAsync(1500);
  expect(height()).toBe("3000px");
  await vi.advanceTimersByTimeAsync(500);
  expect(height()).not.toBe("3000px");
});
