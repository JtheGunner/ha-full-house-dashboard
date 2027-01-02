import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import { recordingOf, roomsWithSensors } from "../../../test/past";
import { longestBlock } from "../../../test/longest-block";
import { limit } from "../../../test/speed";
import { calculate, type ToWorker } from "./calculate";
import { findRelations } from "./find";
import { relevantEntities } from "./recording";
import type { Recording, Relation } from "./types";

const homeOf = (rooms: number, perDay?: number): Recording =>
  recordingOf(relevantEntities(fixtureHass({}, roomsWithSensors(rooms))), perDay);
const signal = (): AbortSignal => new AbortController().signal;

/** Runs the code of the worker in this thread. Messages are copied as on the way to a real one. */
async function withWorker() {
  await import("./worker");
  const handle = self.onmessage!;
  const sent: ToWorker[] = [];
  const terminate = vi.fn();
  vi.stubGlobal(
    "Worker",
    class {
      onmessage?: (event: { data: unknown }) => void;
      terminate = terminate;
      postMessage(message: ToWorker): void {
        sent.push(message);
        vi.spyOn(self, "postMessage").mockImplementation((data: unknown) =>
          this.onmessage?.({ data: structuredClone(data) }),
        );
        handle.call(window, { data: structuredClone(message) } as MessageEvent);
      }
    },
  );
  return { sent, terminate };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the calculation", () => {
  it("finds in a worker what the rules find, and ends it", async () => {
    const { sent, terminate } = await withWorker();
    const recording = homeOf(3, 30);
    const relations = await calculate(recording, signal());
    expect(relations).toEqual(findRelations(recording));
    expect(relations.filter(({ shown }) => shown)).not.toHaveLength(0);
    expect(sent[0]).toMatchObject({ part: "entities", recording: { history: {} } });
    expect(terminate).toHaveBeenCalledOnce();
  });

  it("finds the same without a worker", async () => {
    vi.stubGlobal("Worker", undefined);
    const recording = homeOf(3, 30);
    expect(await calculate(recording, signal())).toEqual(findRelations(recording));
  });

  it("finds the same when the page forbids the worker after its start", async () => {
    const terminate = vi.fn();
    vi.stubGlobal(
      "Worker",
      class {
        onerror?: () => void;
        terminate = terminate;
        postMessage(): void {
          queueMicrotask(() => this.onerror?.());
        }
      },
    );
    const recording = homeOf(3, 30);
    expect(await calculate(recording, signal())).toEqual(findRelations(recording));
    expect(terminate).toHaveBeenCalledOnce();
  });

  it("gives up a worker that says nothing, and stops when it is told to", async () => {
    vi.useFakeTimers();
    const terminate = vi.fn();
    vi.stubGlobal(
      "Worker",
      class {
        terminate = terminate;
        postMessage(): void {}
      },
    );
    const silent = expect(calculate(homeOf(1), signal())).rejects.toThrow("silent");
    await vi.advanceTimersByTimeAsync(120_000);
    await silent;
    const job = new AbortController();
    const stopped = expect(calculate(homeOf(1), job.signal)).rejects.toThrow("enough");
    job.abort(new Error("enough"));
    await stopped;
    expect(terminate).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});

describe("the main thread", () => {
  // 30 rooms with 120 entities, each of which changes 1400 times in the week.
  const large = homeOf(30, 100);

  it("is never blocked for long without a worker, and a large home gets its rooms, too", async () => {
    vi.stubGlobal("Worker", undefined);
    const recording = homeOf(15, 100);
    let relations: Relation[] = [];
    const block = await longestBlock(async () => {
      relations = await calculate(recording, signal());
    });
    expect(block).toBeLessThan(limit(50));
    expect(relations).toEqual(findRelations(recording));
    expect(new Set(relations.map(({ a }) => a.split(".")[0]))).toEqual(
      new Set(["binary_sensor", "light"]),
    );
  });

  it("is never blocked for long by telling a worker", async () => {
    vi.stubGlobal(
      "Worker",
      class {
        onmessage?: (event: { data: unknown }) => void;
        terminate(): void {}
        postMessage(message: ToWorker): void {
          structuredClone(message);
          if (message.part === "end") this.onmessage?.({ data: [] });
        }
      },
    );
    const block = await longestBlock(() => calculate(large, signal()));
    expect(block).toBeLessThan(limit(50));
  });
});
