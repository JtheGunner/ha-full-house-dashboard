import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { saveDashboard } from "./dashboard-store";
import type { HomeAssistant } from "./types";

const height = (): string => document.body.style.minHeight;
/** Whether the browser may correct the place itself. */
const anchor = (): string => document.documentElement.style.getPropertyValue("overflow-anchor");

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
    expect([height(), anchor()]).toEqual(["3000px", "none"]);
    await vi.advanceTimersByTimeAsync(2000);
    expect([height(), anchor()]).toEqual(["", ""]);
  },
);

it("lets go only after the last of several changes", async () => {
  await save();
  await vi.advanceTimersByTimeAsync(1500);
  await save();
  await vi.advanceTimersByTimeAsync(1500);
  expect([height(), anchor()]).toEqual(["3000px", "none"]);
  await vi.advanceTimersByTimeAsync(500);
  expect([height(), anchor()]).toEqual(["", ""]);
});

describe("another page", () => {
  const listening = new Set<unknown>();

  beforeEach(() => {
    window.history.replaceState(null, "", "/my-home/topic-found");
    listening.clear();
    const { addEventListener: add, removeEventListener: remove } = window;
    vi.spyOn(window, "addEventListener").mockImplementation((...args: unknown[]) => {
      listening.add(args[1]);
      add.apply(window, args as Parameters<typeof add>);
    });
    vi.spyOn(window, "removeEventListener").mockImplementation((...args: unknown[]) => {
      listening.delete(args[1]);
      remove.apply(window, args as Parameters<typeof remove>);
    });
  });
  afterEach(() => window.history.replaceState(null, "", "/"));

  it.each(["location-changed", "popstate"])("is not held (%s)", async (event) => {
    await save();
    await save();
    // Such an event also comes when a popup opens, on the same page.
    window.dispatchEvent(new Event(event));
    expect([height(), anchor()]).toEqual(["3000px", "none"]);
    window.history.replaceState(null, "", "/my-home/home");
    window.dispatchEvent(new Event(event));
    expect([height(), anchor()]).toEqual(["", ""]);
    expect(listening.size).toBe(0);
  });

  it("is not let go by what was saved on the one before", async () => {
    await save();
    window.history.replaceState(null, "", "/my-home/home");
    window.dispatchEvent(new Event("location-changed"));
    await vi.advanceTimersByTimeAsync(1500);
    await save();
    await vi.advanceTimersByTimeAsync(1500);
    expect(height()).toBe("3000px");
    await vi.advanceTimersByTimeAsync(500);
    expect(height()).toBe("");
    expect(listening.size).toBe(0);
  });
});
