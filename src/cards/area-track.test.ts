import { describe, expect, it } from "vitest";
import { AreaTrack } from "./area-track";

const done = (): Promise<void> => Promise.resolve();

describe("the area of a device that this page changes", () => {
  it("is the one that was asked for last, until all of them are shown", async () => {
    const track = new AreaTrack("bath");
    await track.change(null, done);
    await track.change("hall", done);
    for (const [shown, isBehind] of [
      ["bath", true],
      [null, true],
      ["hall", false],
    ] as const) {
      track.show(shown);
      expect([track.now, track.isBehind]).toEqual(["hall", isBehind]);
    }
  });

  it("is known when several changes are shown as one", async () => {
    const track = new AreaTrack("bath");
    await track.change(null, done);
    await track.change("hall", done);
    track.show("hall");
    expect([track.now, track.isBehind]).toEqual(["hall", false]);
  });

  it("is what somebody else has set meanwhile", async () => {
    const track = new AreaTrack(null);
    await track.change("hall", done);
    track.show("kitchen");
    expect([track.now, track.isBehind]).toEqual(["kitchen", false]);
  });

  it("can be shown before the answer is there", async () => {
    const track = new AreaTrack(null);
    await track.change("hall", () => Promise.resolve(track.show("hall")));
    expect([track.now, track.isBehind]).toEqual(["hall", false]);
  });

  it("stays as it was when the change fails", async () => {
    const track = new AreaTrack("bath");
    const change = track.change(null, () => Promise.reject(new Error("No")));
    await expect(change).rejects.toThrow("No");
    expect([track.now, track.isBehind]).toEqual(["bath", false]);
  });
});
