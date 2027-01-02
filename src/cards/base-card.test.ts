import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { light } from "../../test/homes/parts";
import { FakeImages } from "../../test/images";
import { mount } from "../../test/mount";
import { forgetPictures } from "../core/background-picture";
import type { UnassignedCard } from "./unassigned-card";

const draw = (): Promise<UnassignedCard> =>
  mount<UnassignedCard>("fh-unassigned-card", {
    hass: fixtureHass({}, [light("a")]),
    config: { type: "", entities: ["light.a"], is_most: false },
  });
const isRedrawn = (element: Element): boolean => element.hasAttribute("redrawn");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["performance"] });
  window.history.replaceState(null, "", "/my-home/home");
});
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("a card", () => {
  it("does not fade in again when Home Assistant only draws its page anew", async () => {
    vi.advanceTimersByTime(1000);
    const first = await draw();
    expect(isRedrawn(first)).toBe(false);
    first.remove();
    expect(isRedrawn(await draw())).toBe(true);
  });

  it("fades in on another page, and when the page is opened again later", async () => {
    vi.advanceTimersByTime(1000);
    const first = await draw();
    // Home Assistant changes the address before it takes a page away.
    window.history.replaceState(null, "", "/my-home/room-kitchen");
    first.remove();
    const second = await draw();
    expect(isRedrawn(second)).toBe(false);
    second.remove();
    vi.advanceTimersByTime(1000);
    expect(isRedrawn(await draw())).toBe(false);
  });

  it("asks for a missing picture again when another page is opened, not with every card", async () => {
    const images = new FakeImages();
    images.install();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const dashboard = {
      type: "custom:full-house",
      style: "sky",
      backgrounds: { sky: { image: "/local/missing.jpg" } },
    };
    const drawAndFail = async (): Promise<number> => {
      await mount<UnassignedCard>("fh-unassigned-card", {
        hass: fixtureHass({}, [light("a")]),
        config: { type: "", entities: ["light.a"], is_most: false, dashboard },
      });
      images.last().fail();
      await new Promise((resolve) => setTimeout(resolve));
      return images.all.length;
    };
    window.history.replaceState(null, "", "/my-home/first");
    expect(await drawAndFail()).toBe(1);
    expect(await drawAndFail()).toBe(1);
    window.history.replaceState(null, "", "/my-home/second");
    expect(await drawAndFail()).toBe(2);
    expect(await drawAndFail()).toBe(2);
    forgetPictures();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});
