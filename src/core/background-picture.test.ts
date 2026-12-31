import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeConnection } from "../../test/connection";
import { fixtureHass } from "../../test/fixture";
import { withState } from "../../test/mount";
import { FakeImages } from "../../test/images";
import {
  forgetPictures,
  hasPictureFailed,
  onPictureAnswer,
  pictureFor,
  retryPictures,
} from "./background-picture";
import type { HomeAssistant } from "./types";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const LAKE = "media-source://image_upload/lake";
const WOOD = "media-source://image_upload/wood";
const FRAME = "media-source://image/image.frame";

const images = new FakeImages();
let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-01-05T10:00:00Z") });
  images.install();
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  forgetPictures();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** Lets every answer that is there arrive. */
const settle = (): Promise<unknown> => vi.advanceTimersByTimeAsync(0);

/** Asks, and lets the picture be decoded. */
async function loaded(ask: () => unknown): Promise<void> {
  ask();
  await settle();
  images.last().finish();
  await settle();
}

interface Home {
  hass: HomeAssistant;
  callWS: ReturnType<typeof vi.fn>;
  connection: FakeConnection;
}

/** A home that answers with these addresses, one after the other; the last one stays. */
function home(...urls: string[]): Home {
  const answers = [...urls];
  const callWS = vi.fn(async () => ({
    url: answers.length > 1 ? answers.shift() : answers[0],
    mime_type: "image/jpeg",
  }));
  const connection = new FakeConnection();
  const entities = [
    {
      id: "image.frame",
      state: "2026-01-05T09:00:00",
      attributes: { entity_picture: "/api/image_proxy/image.frame?token=a" },
    },
  ];
  const hass = { ...fixtureHass({}, entities), callWS, connection } as unknown as HomeAssistant;
  return { hass, callWS, connection };
}

describe("pictureFor", () => {
  it("resolves once, decodes, and then has address and ratio", async () => {
    const { hass, callWS } = home("/api/image/serve/lake/original?authSig=1");
    const onReady = vi.fn();
    expect(pictureFor(hass, LAKE, onReady)).toBeUndefined();
    expect(pictureFor({ ...hass }, LAKE, onReady)).toBeUndefined();
    await settle();
    expect(pictureFor(hass, LAKE, onReady)).toBeUndefined();
    expect(onReady).not.toHaveBeenCalled();
    images.last().finish(1500, 1000);
    await settle();
    expect(onReady).toHaveBeenCalledTimes(1);
    const picture = pictureFor(hass, LAKE, onReady);
    expect(picture).toEqual({ url: "/api/image/serve/lake/original?authSig=1", ratio: 1.5 });
    // The same object, because it is part of what decides about a new look.
    expect(pictureFor({ ...hass }, LAKE, onReady)).toBe(picture);
    expect(callWS.mock.calls).toEqual([
      [{ type: "media_source/resolve_media", media_content_id: LAKE }],
    ]);
    expect(images.all).toHaveLength(1);
  });

  it("tells everybody who asked, each once", async () => {
    const { hass } = home();
    const [page, preview] = [vi.fn(), vi.fn()];
    for (const onReady of [page, preview, page]) pictureFor(hass, "/local/a.jpg", onReady);
    images.last().finish();
    await settle();
    expect([page.mock.calls.length, preview.mock.calls.length]).toEqual([1, 1]);
  });

  it("takes an address that starts with a slash as it is", async () => {
    const { hass, callWS } = home();
    pictureFor(hass, "/local/my garden (1).jpg", vi.fn());
    images.last().finish(1000, 2000);
    await settle();
    expect(pictureFor(hass, "/local/my garden (1).jpg", vi.fn())).toEqual({
      url: "/local/my garden (1).jpg",
      ratio: 0.5,
    });
    vi.advanceTimersByTime(48 * HOUR);
    pictureFor(hass, "/local/my garden (1).jpg", vi.fn());
    expect(images.all).toHaveLength(1);
    expect(callWS).not.toHaveBeenCalled();
  });

  it("renews the address after 23 hours and keeps the old picture until the new one is decoded", async () => {
    const { hass, callWS } = home("/lake?1", "/lake?2");
    const onReady = vi.fn();
    const urlNow = (): string | undefined => pictureFor(hass, LAKE, onReady)?.url;
    urlNow();
    await settle();
    images.last().finish();
    await settle();
    vi.advanceTimersByTime(23 * HOUR - 1000);
    expect(urlNow()).toBe("/lake?1");
    expect(callWS).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(urlNow()).toBe("/lake?1");
    await settle();
    expect(callWS).toHaveBeenCalledTimes(2);
    expect(urlNow()).toBe("/lake?1");
    images.last().finish();
    await settle();
    expect(onReady).toHaveBeenCalledTimes(2);
    expect(urlNow()).toBe("/lake?2");
  });

  it("has none on a tablet that slept until the address was no longer valid, then a new one", async () => {
    const { hass } = home("/lake?1", "/lake?2");
    const urlNow = (): string | undefined => pictureFor(hass, LAKE, vi.fn())?.url;
    await loaded(urlNow);
    vi.advanceTimersByTime(24 * HOUR - 1);
    expect(urlNow()).toBe("/lake?1");
    vi.advanceTimersByTime(1);
    expect(urlNow()).toBeUndefined();
    await settle();
    expect(urlNow()).toBeUndefined();
    images.last().finish();
    await settle();
    expect(urlNow()).toBe("/lake?2");
  });

  it("gets a new address when the connection returns, because a restart makes the old one invalid", async () => {
    const { hass, callWS, connection } = home("/lake?1", "/lake?2");
    const urlNow = (): string | undefined => pictureFor(hass, LAKE, vi.fn())?.url;
    await loaded(urlNow);
    await loaded(() => pictureFor(hass, "/local/a.jpg", vi.fn()));
    expect(connection.listeners.size).toBe(1);
    connection.reopen();
    expect(urlNow()).toBe("/lake?1");
    await settle();
    expect(callWS).toHaveBeenCalledTimes(2);
    expect(urlNow()).toBe("/lake?1");
    images.last().finish();
    await settle();
    expect(urlNow()).toBe("/lake?2");
    // An address without a signature stays valid.
    expect(pictureFor(hass, "/local/a.jpg", vi.fn())?.url).toBe("/local/a.jpg");
    expect(images.all).toHaveLength(3);
  });

  it("starts again when the connection returns while a picture is loading, and tells who waits", async () => {
    const { hass, connection } = home("/lake?1", "/lake?2");
    const [page, preview] = [vi.fn(), vi.fn()];
    pictureFor(hass, LAKE, preview);
    await settle();
    connection.reopen();
    pictureFor(hass, LAKE, page);
    await settle();
    const [old, renewed] = images.all;
    old!.finish();
    await settle();
    expect(pictureFor(hass, LAKE, page)).toBeUndefined();
    renewed!.finish();
    await settle();
    expect(pictureFor(hass, LAKE, page)?.url).toBe("/lake?2");
    expect([page.mock.calls.length, preview.mock.calls.length]).toEqual([1, 1]);
  });

  describe("that never finishes loading", () => {
    it("counts as failed after a minute and is asked for again like one that failed", async () => {
      const { hass, callWS } = home("/lake?1", "/lake?2");
      const urlNow = (): string | undefined => pictureFor(hass, LAKE, vi.fn())?.url;
      urlNow();
      await settle();
      vi.advanceTimersByTime(MINUTE - 1);
      urlNow();
      expect(hasPictureFailed(hass, LAKE)).toBe(false);
      expect(warn).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      urlNow();
      urlNow();
      expect(hasPictureFailed(hass, LAKE)).toBe(true);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(callWS).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(4 * MINUTE);
      urlNow();
      await settle();
      expect(callWS).toHaveBeenCalledTimes(2);
      const [late, newer] = images.all;
      newer!.finish();
      await settle();
      late!.finish();
      await settle();
      expect(urlNow()).toBe("/lake?2");
    });

    it("is asked for again at once when a page is opened", async () => {
      const { hass, callWS } = home("/lake");
      pictureFor(hass, LAKE, vi.fn());
      await settle();
      retryPictures();
      pictureFor(hass, LAKE, vi.fn());
      expect(callWS).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(MINUTE);
      retryPictures();
      pictureFor(hass, LAKE, vi.fn());
      expect(callWS).toHaveBeenCalledTimes(2);
    });

    it("is shown when it is only slow", async () => {
      const { hass } = home("/lake");
      const onReady = vi.fn();
      pictureFor(hass, LAKE, onReady);
      await settle();
      vi.advanceTimersByTime(2 * MINUTE);
      pictureFor(hass, LAKE, onReady);
      images.last().finish();
      await settle();
      expect(onReady).toHaveBeenCalledTimes(1);
      expect(pictureFor(hass, LAKE, onReady)?.url).toBe("/lake");
    });

    it("lets the next picture of an image entity through", async () => {
      const { hass } = home();
      pictureFor(hass, FRAME, vi.fn());
      const next = withState(hass, "image.frame", "later", { entity_picture: "/api/frame" });
      vi.advanceTimersByTime(MINUTE);
      pictureFor(next, FRAME, vi.fn());
      expect(images.all).toHaveLength(2);
      images.last().finish();
      await settle();
      expect(pictureFor(next, FRAME, vi.fn())?.url).toBe("/api/frame?state=later");
    });
  });

  it("writes a new failure to the console after the picture was there again", async () => {
    const { hass, callWS } = home("/lake");
    const ask = () => pictureFor(hass, LAKE, vi.fn());
    callWS.mockRejectedValueOnce(new Error("lost"));
    ask();
    await settle();
    vi.advanceTimersByTime(5 * MINUTE);
    await loaded(ask);
    expect(warn).toHaveBeenCalledTimes(1);
    callWS.mockRejectedValue(new Error("lost"));
    for (const wait of [23 * HOUR, 5 * MINUTE]) {
      vi.advanceTimersByTime(wait);
      ask();
      await settle();
    }
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("keeps the old picture after a failed renewal only as long as its address is valid", async () => {
    const { hass, callWS } = home("/lake");
    const now = () => pictureFor(hass, LAKE, vi.fn());
    now();
    await settle();
    images.last().finish();
    await settle();
    callWS.mockRejectedValue(new Error("lost"));
    vi.advanceTimersByTime(23 * HOUR);
    now();
    await settle();
    expect(now()?.url).toBe("/lake");
    vi.advanceTimersByTime(HOUR);
    expect(now()).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  describe("of an image entity", () => {
    const changed = (hass: HomeAssistant, state: string, token: string): HomeAssistant =>
      withState(hass, "image.frame", state, {
        entity_picture: `/api/image_proxy/image.frame?token=${token}`,
      });
    const urlIn = (hass: HomeAssistant): string | undefined =>
      pictureFor(hass, FRAME, vi.fn())?.url;

    it("shows the still picture of an image entity and follows its change", async () => {
      const { hass, callWS } = home();
      const first = "/api/image_proxy/image.frame?token=a&state=2026-01-05T09%3A00%3A00";
      expect(urlIn(hass)).toBeUndefined();
      images.last().finish();
      await settle();
      expect(urlIn(hass)).toBe(first);
      // Home Assistant tells of a new picture by the state alone; the address changes later.
      const next = changed(hass, "2026-01-05T10:00:00", "a");
      expect(urlIn(next)).toBe(first);
      images.last().finish();
      await settle();
      expect(urlIn(next)).toBe(
        "/api/image_proxy/image.frame?token=a&state=2026-01-05T10%3A00%3A00",
      );
      const renewed = changed(next, "2026-01-05T10:00:00", "b");
      urlIn(renewed);
      images.last().finish();
      await settle();
      expect(urlIn(renewed)).toContain("token=b");
      expect(images.all).toHaveLength(3);
      expect(callWS).not.toHaveBeenCalled();
    });

    it("lets a picture finish that is overtaken, so that a fast entity shows one at all", async () => {
      const { hass } = home();
      urlIn(hass);
      const next = changed(hass, "later", "a");
      urlIn(next);
      expect(images.all).toHaveLength(1);
      images.last().finish();
      await settle();
      expect(urlIn(next)).toContain("09%3A00");
      expect(images.all).toHaveLength(2);
    });

    it("counts one that is unavailable or missing as a failure, until it is back", async () => {
      const { hass } = home();
      urlIn(hass);
      images.last().finish();
      await settle();
      expect(urlIn(changed(hass, "unavailable", "a"))).toBeUndefined();
      expect(urlIn({ ...hass, states: {} })).toBeUndefined();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(urlIn(hass)).toContain("token=a");
      expect(images.all).toHaveLength(1);
    });

    it("shows one that was unavailable at first, and asks again for one that failed", async () => {
      const { hass } = home();
      expect(urlIn(changed(hass, "unavailable", "a"))).toBeUndefined();
      expect(images.all).toHaveLength(0);
      urlIn(hass);
      images.last().fail();
      await settle();
      urlIn(changed(hass, "unavailable", "a"));
      // Back with the same address as before.
      urlIn(hass);
      expect(images.all).toHaveLength(1);
      vi.advanceTimersByTime(5 * MINUTE);
      urlIn(hass);
      expect(images.all).toHaveLength(2);
      images.last().finish();
      await settle();
      expect(urlIn(hass)).toContain("token=a");
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it("tries again when the entity has another picture", async () => {
      const { hass } = home();
      urlIn(hass);
      images.last().fail();
      await settle();
      const next = changed(hass, "later", "a");
      urlIn(next);
      images.last().finish();
      await settle();
      expect(urlIn(next)).toContain("state=later");
    });
  });

  it("counts a stream as a failure", async () => {
    const { hass } = home("/api/image_proxy_stream/x");
    for (const image of [
      LAKE,
      "/api/image_proxy_stream/image.frame",
      "/api/camera_proxy_stream/camera.door?token=a",
      "/api/./camera_proxy_stream/camera.door",
    ]) {
      pictureFor(hass, image, vi.fn());
      await settle();
      expect(pictureFor(hass, image, vi.fn()), image).toBeUndefined();
    }
    expect(images.all).toHaveLength(0);
    expect(warn).toHaveBeenCalledTimes(4);
  });

  it("loads nothing from another host, and takes the path of an own full address", async () => {
    const own = window.location.origin;
    const cases = [
      ["https://example.com/lake.jpg", undefined],
      ["//example.com/lake.jpg", undefined],
      ["/\\example.com/lake.jpg", undefined],
      [`${own}//example.com/lake.jpg`, undefined],
      ["lake.jpg", undefined],
      ["data:image/png;base64,AAAA", undefined],
      [undefined, undefined],
      [`${own}/api/lake?authSig=1`, "/api/lake?authSig=1"],
    ] as const;
    for (const [answer, loaded] of cases) {
      forgetPictures();
      images.all.length = 0;
      pictureFor(home(answer as string).hass, LAKE, vi.fn());
      await settle();
      expect(images.all[0]?.src, String(answer)).toBe(loaded);
    }
  });

  it("counts a picture without a size as a failure", async () => {
    const { hass } = home();
    pictureFor(hass, "/local/a.svg", vi.fn());
    images.last().finish(0, 0);
    await settle();
    expect(pictureFor(hass, "/local/a.svg", vi.fn())).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("has none after a failure, warns once, and tries again when the connection is ready", async () => {
    const { hass, callWS, connection } = home("/lake");
    callWS.mockRejectedValue(new Error("lost"));
    const onReady = vi.fn();
    const ask = () => pictureFor(hass, LAKE, onReady);
    for (let time = 0; time < 3; time++) {
      expect(ask()).toBeUndefined();
      await settle();
    }
    expect(callWS).toHaveBeenCalledTimes(1);
    connection.reopen();
    ask();
    await settle();
    expect(callWS).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(connection.listeners.size).toBe(1);
    callWS.mockResolvedValue({ url: "/lake" });
    connection.reopen();
    ask();
    await settle();
    images.last().finish();
    await settle();
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(ask()?.url).toBe("/lake");
  });

  it("asks again five minutes after a failure, not before, and warns once only", async () => {
    // Home Assistant can be connected before its media sources are ready.
    const { hass, callWS } = home("/lake");
    callWS.mockRejectedValueOnce(new Error("unknown command"));
    callWS.mockRejectedValueOnce(new Error("unknown command"));
    const onReady = vi.fn();
    const askAfter = async (ms: number): Promise<number> => {
      vi.advanceTimersByTime(ms);
      expect(pictureFor(hass, LAKE, onReady)).toBeUndefined();
      await settle();
      return callWS.mock.calls.length;
    };
    expect(await askAfter(0)).toBe(1);
    expect(await askAfter(5 * MINUTE - 1000)).toBe(1);
    expect(await askAfter(1000)).toBe(2);
    expect(await askAfter(5 * MINUTE - 1000)).toBe(2);
    expect(await askAfter(1000)).toBe(3);
    images.last().finish();
    await settle();
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(pictureFor(hass, LAKE, onReady)?.url).toBe("/lake");
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("asks again after a failed renewal and keeps the old picture meanwhile", async () => {
    const { hass, callWS } = home("/lake?1", "/lake?2");
    const urlNow = (): string | undefined => pictureFor(hass, LAKE, vi.fn())?.url;
    urlNow();
    await settle();
    images.last().finish();
    await settle();
    callWS.mockRejectedValueOnce(new Error("lost"));
    vi.advanceTimersByTime(23 * HOUR);
    urlNow();
    await settle();
    expect(urlNow()).toBe("/lake?1");
    expect(callWS).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(5 * MINUTE);
    expect(urlNow()).toBe("/lake?1");
    await settle();
    expect(callWS).toHaveBeenCalledTimes(3);
    expect(urlNow()).toBe("/lake?1");
    images.last().finish();
    await settle();
    expect(urlNow()).toBe("/lake?2");
  });

  it("tries again when a page is opened, but only what failed", async () => {
    const { hass } = home();
    const ask = (image: string) => pictureFor(hass, image, vi.fn());
    ask("/local/good.jpg");
    images.last().finish();
    ask("/local/late.jpg");
    images.last().fail();
    await settle();
    retryPictures();
    ask("/local/good.jpg");
    ask("/local/late.jpg");
    expect(images.all.map(({ src }) => src)).toEqual([
      "/local/good.jpg",
      "/local/late.jpg",
      "/local/late.jpg",
    ]);
  });

  it("does not show an answer for a picture that is no longer wanted", async () => {
    const { hass } = home("/lake", "/wood");
    pictureFor(hass, LAKE, vi.fn());
    pictureFor(hass, WOOD, vi.fn());
    await settle();
    const [lake, wood] = images.all;
    wood!.finish();
    await settle();
    lake!.finish();
    await settle();
    expect(pictureFor(hass, WOOD, vi.fn())?.url).toBe("/wood");
    expect(pictureFor(hass, LAKE, vi.fn())?.url).toBe("/lake");
  });
});

describe("hasPictureFailed", () => {
  it("is known after the attempt, loads nothing, and ends with the next one", async () => {
    const { hass, callWS } = home("/lake");
    expect(hasPictureFailed(hass, LAKE)).toBe(false);
    expect(callWS).not.toHaveBeenCalled();
    const onAnswer = vi.fn();
    const stop = onPictureAnswer(onAnswer);
    pictureFor(hass, LAKE, vi.fn());
    await settle();
    expect(hasPictureFailed(hass, LAKE)).toBe(false);
    images.last().fail();
    await settle();
    expect(onAnswer).toHaveBeenCalledTimes(1);
    expect(hasPictureFailed(hass, LAKE)).toBe(true);
    vi.advanceTimersByTime(HOUR);
    expect(hasPictureFailed(hass, LAKE)).toBe(true);
    expect(callWS).toHaveBeenCalledTimes(1);
    pictureFor(hass, LAKE, vi.fn());
    await settle();
    images.last().finish();
    await settle();
    expect(onAnswer).toHaveBeenCalledTimes(2);
    expect(hasPictureFailed(hass, LAKE)).toBe(false);
    stop();
    pictureFor(hass, WOOD, vi.fn());
    await settle();
    images.last().finish();
    await settle();
    expect(onAnswer).toHaveBeenCalledTimes(2);
  });

  it("is not the case while the old picture is still shown", async () => {
    const { hass, callWS } = home("/lake");
    pictureFor(hass, LAKE, vi.fn());
    await settle();
    images.last().finish();
    await settle();
    callWS.mockRejectedValue(new Error("lost"));
    vi.advanceTimersByTime(23 * HOUR);
    pictureFor(hass, LAKE, vi.fn());
    await settle();
    expect(hasPictureFailed(hass, LAKE)).toBe(false);
    vi.advanceTimersByTime(HOUR);
    expect(hasPictureFailed(hass, LAKE)).toBe(true);
  });

  it("is the case for an image entity that is unavailable or missing", () => {
    const { hass } = home();
    expect(hasPictureFailed(hass, FRAME)).toBe(false);
    expect(hasPictureFailed(withState(hass, "image.frame", "unavailable"), FRAME)).toBe(true);
    expect(hasPictureFailed({ ...hass, states: {} }, FRAME)).toBe(true);
  });
});
