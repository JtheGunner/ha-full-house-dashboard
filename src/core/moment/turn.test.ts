import { describe, expect, it } from "vitest";
import { IDLE_MS, RETURN_MS, turnOf, type Turn, type TurnState } from "./turn";

const DEFAULTS: TurnState = {
  now: 100_000,
  lastInput: 0,
  isPopupOpen: false,
  isSeen: true,
  shown: "0",
  current: "1",
  isBrowsing: false,
};

const STAY: Turn = { do: "stay" };
const AT_ONCE: Turn = { do: "change", fade: "none" };
const SLOWLY: Turn = { do: "change", fade: "slow" };
const waitFor = (ms: number): Turn => ({ do: "wait", ms });

const turn = (difference: Partial<TurnState> = {}): Turn => turnOf({ ...DEFAULTS, ...difference });

describe("turnOf", () => {
  it("waits 60 s after ordinary use and 20 s after browsing", () => {
    expect([IDLE_MS, RETURN_MS]).toEqual([60_000, 20_000]);
  });

  it("changes slowly once nobody has used the page for a while", () => {
    expect(turn()).toEqual(SLOWLY);
    expect(turn({ lastInput: -Infinity })).toEqual(SLOWLY);
  });

  it("shows the first content at once", () => {
    expect(turn({ shown: undefined })).toEqual(AT_ONCE);
    expect(turn({ shown: undefined, lastInput: 99_000, isPopupOpen: true })).toEqual(AT_ONCE);
  });

  it("stays while the content is the current one", () => {
    expect(turn({ current: "0" })).toEqual(STAY);
    expect(turn({ current: "0", isSeen: false })).toEqual(STAY);
  });

  it("waits for the rest of the time since the last input", () => {
    expect(turn({ lastInput: 70_000 })).toEqual(waitFor(30_000));
    expect(turn({ lastInput: 40_001 })).toEqual(waitFor(1));
    expect(turn({ lastInput: 40_000 })).toEqual(SLOWLY);
  });

  it("stays while a popup is open, because closing it asks again", () => {
    expect(turn({ isPopupOpen: true })).toEqual(STAY);
  });

  it("changes at once when nobody sees it", () => {
    expect(turn({ isSeen: false, lastInput: 99_000 })).toEqual(AT_ONCE);
    expect(turn({ isSeen: false, isPopupOpen: true })).toEqual(AT_ONCE);
  });

  it("changes at once when nobody sees it, also while somebody browses", () => {
    expect(turn({ isSeen: false, isBrowsing: true, lastInput: 99_000 })).toEqual(AT_ONCE);
    expect(turn({ isSeen: false, isBrowsing: true, isPopupOpen: true })).toEqual(AT_ONCE);
  });

  it("does not wait for an input that lies ahead, because the clock was set back", () => {
    expect(turn({ lastInput: 100_001 })).toEqual(SLOWLY);
    expect(turn({ isBrowsing: true, lastInput: 9_000_000 })).toEqual(SLOWLY);
  });

  it("returns after browsing sooner than it changes after ordinary use", () => {
    expect(turn({ isBrowsing: true, lastInput: 90_000 })).toEqual(waitFor(10_000));
    expect(turn({ isBrowsing: true, lastInput: 80_001 })).toEqual(waitFor(1));
    expect(turn({ isBrowsing: true, lastInput: 80_000 })).toEqual(SLOWLY);
  });

  it("does not return while a popup is open", () => {
    expect(turn({ isBrowsing: true, isPopupOpen: true })).toEqual(STAY);
  });

  it("stays when somebody browses to the current content", () => {
    expect(turn({ isBrowsing: true, current: "0", lastInput: 80_000 })).toEqual(STAY);
  });
});
