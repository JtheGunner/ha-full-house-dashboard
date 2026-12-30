import { beforeEach, describe, expect, it } from "vitest";
import type { FullHouseConfig } from "../core/config";
import { chooseSource, chooseSources } from "../core/topics-edit";
import type { HomeAssistant } from "../core/types";
import { FoundSession } from "./found-session";

const DASHBOARD: FullHouseConfig = { type: "custom:full-house" };
const PATH = "/my-home/topic-found";
const keysOf = (ids: string[]): string[] => ids.map((id) => `source ${id}`);

/** Answers in the order the test wants. */
class Slow {
  private readonly waiting: {
    resolve: (value: unknown) => void;
    reject: (error: Error) => void;
  }[] = [];
  readonly hass = {
    callWS: ({ type }: { type: string }) =>
      type === "lovelace/config"
        ? Promise.resolve({ strategy: DASHBOARD })
        : new Promise((resolve, reject) => this.waiting.push({ resolve, reject })),
  } as unknown as HomeAssistant;

  async next(): Promise<{ resolve: (value: unknown) => void; reject: (error: Error) => void }> {
    for (let turn = 0; this.waiting.length === 0 && turn < 20; turn++) await Promise.resolve();
    return this.waiting.shift()!;
  }
}

describe("FoundSession", () => {
  beforeEach(() => window.history.replaceState(null, "", PATH));

  const leave = (session: FoundSession, hass: HomeAssistant, key: string, ids: string[]) =>
    session.choose(hass, key, (config) => chooseSources(config, ids, "leave_out"), {
      sets: keysOf(ids),
    });
  const file = {
    callWS: () => Promise.reject(Object.assign(new Error("x"), { message: "Not supported" })),
  } as unknown as HomeAssistant;

  it("keeps in a file what an earlier choice about several others said", async () => {
    const session = new FoundSession();
    await leave(session, file, "all", ["a", "b"]);
    await leave(session, file, "all", ["c", "d"]);
    expect(session.configOf(DASHBOARD).topics!.sources).toEqual({
      a: "leave_out",
      b: "leave_out",
      c: "leave_out",
      d: "leave_out",
    });
    for (const id of ["a", "d"])
      expect(session.hasProblem(`source ${id}`, keysOf([id]))).toBe(true);
    expect(session.hasProblem("source e", keysOf(["e"]))).toBe(false);
  });

  it("does not take an earlier success for an answer to a later failure", async () => {
    const session = new FoundSession();
    const slow = new Slow();
    const first = session.choose(slow.hass, "source a", (config) =>
      chooseSource(config, "a", "energy"),
    );
    const saving = await slow.next();
    const second = leave(session, slow.hass, "group", ["a", "b"]);
    saving.resolve(null);
    await first;
    (await slow.next()).reject(new Error("Disk full"));
    await second;
    expect(session.messages).toEqual(["Disk full"]);
    expect(session.configOf(DASHBOARD).topics!.sources).toEqual({ a: "energy" });
  });
});
