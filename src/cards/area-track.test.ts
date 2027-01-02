import { afterEach, describe, expect, it, vi } from "vitest";
import { AreaTrack } from "./area-track";

const done = (): Promise<void> => Promise.resolve();

async function changed(shown: string | null, ...areas: (string | null)[]): Promise<AreaTrack> {
  const track = new AreaTrack(shown);
  for (const area of areas) await track.change(area, done);
  return track;
}

describe("what Home Assistant does not show yet", () => {
  afterEach(() => vi.useRealTimers());

  it("is awaited until the last change is shown", async () => {
    const track = await changed("bath", null, "hall");
    for (const [shown, isBehind] of [
      ["bath", true],
      [null, true],
      ["hall", false],
    ] as const) {
      track.show(shown);
      expect(track.isBehind).toBe(isBehind);
    }
  });

  it("is nothing when several changes are shown as one, also with the same area twice", async () => {
    const two = await changed("bath", null, "hall");
    two.show("hall");
    expect(two.isBehind).toBe(false);
    const back = await changed(null, "bath", null, "hall", null, "bath");
    back.show("bath");
    expect(back.isBehind).toBe(false);
  });

  it("is nothing once somebody else has set an area", async () => {
    const track = await changed(null, "hall");
    track.show("kitchen");
    expect(track.isBehind).toBe(false);
  });

  it("is not awaited for ever where nothing seems to change", async () => {
    vi.useFakeTimers();
    const track = await changed("bath", null, "bath");
    expect(track.isBehind).toBe(true);
    vi.advanceTimersByTime(11_000);
    expect(track.isBehind).toBe(false);
  });

  it("can be shown before the answer is there", async () => {
    const track = new AreaTrack(null);
    await track.change("hall", () => Promise.resolve(track.show("hall")));
    expect(track.isBehind).toBe(false);
  });

  it("is nothing when the change fails", async () => {
    const track = new AreaTrack("bath");
    const change = track.change(null, () => Promise.reject(new Error("No")));
    await expect(change).rejects.toThrow("No");
    expect(track.isBehind).toBe(false);
  });
});
