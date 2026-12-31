import { afterEach, describe, expect, it, vi } from "vitest";
import {
  backgroundAt,
  backgroundProblem,
  isPicture,
  readStops,
  writeStop,
  paintableAt,
  type Backgrounds,
} from "./background";

describe("readStops", () => {
  it("spreads colours without a place evenly and sorts the others", () => {
    expect(readStops(["#000", "#fff", "1, 2, 3"]).map(({ place }) => place)).toEqual([0, 50, 100]);
    expect(readStops(["#fff 80", "#000 20"]).map(writeStop)).toEqual(["#000000 20", "#ffffff 80"]);
  });

  it("spreads by the position in the written list, beside colours with a place", () => {
    expect(readStops(["#111", "#222 90", "#333"]).map(writeStop)).toEqual([
      "#111111 0",
      "#222222 90",
      "#333333 100",
    ]);
  });

  it("keeps the written order of equal places", () => {
    expect(readStops(["#222 50", "#111 50"]).map(writeStop)).toEqual(["#222222 50", "#111111 50"]);
  });

  it("takes only the part after the last space for a place", () => {
    expect(readStops(["1, 2, 3"])).toEqual([{ color: [1, 2, 3], place: 0 }]);
    expect(readStops(["1, 2, 3 100"])).toEqual([{ color: [1, 2, 3], place: 100 }]);
  });
});

describe("isPicture", () => {
  it("tells a picture from colours", () => {
    expect(isPicture({ image: "/local/a.jpg" })).toBe(true);
    expect(isPicture({ colors: ["#fff"] })).toBe(false);
  });

  it("takes a key without a value for absent", () => {
    const colors = { colors: ["#fff"], image: undefined };
    expect(isPicture(colors)).toBe(false);
  });
});

describe("backgroundAt", () => {
  it("finds the background of the time, or none", () => {
    const evening = { colors: ["#123456"] };
    expect(backgroundAt({ sky: { evening } }, "sky", "evening")).toBe(evening);
    expect(backgroundAt({ sky: { evening } }, "sky", "day")).toBeUndefined();
    expect(backgroundAt({ sky: evening }, "sky", "day")).toBe(evening);
    expect(backgroundAt({ sky: null }, "sky", "day")).toBeUndefined();
    expect(backgroundAt({ sky: {} }, "sky", "day")).toBeUndefined();
    expect(backgroundAt({ sky: evening }, "rooms", "day")).toBeUndefined();
    expect(backgroundAt(undefined, "sky", "day")).toBeUndefined();
  });

  it("takes a key without a value for absent", () => {
    const evening = { colors: ["#123456"] };
    // As an editor may leave it behind after removing a background for the whole day.
    const sky = { colors: undefined, image: undefined, evening };
    expect(backgroundAt({ sky }, "sky", "evening")).toBe(evening);
    expect(backgroundProblem({ sky })).toBeUndefined();
  });
});

describe("paintableAt", () => {
  afterEach(() => vi.restoreAllMocks());
  const broken = (): Backgrounds =>
    ({ sky: { evening: { colors: ["red"] } }, rooms: { colors: ["#eee"] } }) as Backgrounds;

  it("says once in the console what is wrong, however many cards ask with a copy", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const backgrounds = broken();
    for (const own of [backgrounds, backgrounds, broken()])
      for (const style of ["sky", "rooms"] as const)
        expect(paintableAt(own, style, "evening")).toBeUndefined();
    expect(warn.mock.calls).toEqual([
      [
        'Full House: no own background is shown. backgrounds.sky.evening.colors needs one to eight colours such as "#2a7b9b 50" or "90, 160, 110"',
      ],
    ]);
  });

  it("speaks up again about another mistake, also where the whole block is one", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    for (const own of [{ moon: null }, "sky"])
      expect(paintableAt(own as Backgrounds, "sky", "day")).toBeUndefined();
    expect(warn.mock.calls.map(([text]) => String(text).split(" must")[0])).toEqual([
      "Full House: no own background is shown. backgrounds.moon",
      "Full House: no own background is shown. backgrounds",
    ]);
  });

  it("is silent about a correct block", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const colors = ["#eee"];
    expect(paintableAt({ sky: { colors } }, "sky", "day")).toEqual({ colors });
    expect(paintableAt(undefined, "sky", "day")).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("backgroundProblem", () => {
  const colors = ["#fff"];

  it.each([
    [{ loud: { colors } }, "loud", "config_background_style"],
    [{ loud: null }, "loud", "config_background_style"],
    [null, "", "config_background_style"],
    ["sky", "", "config_background_style"],
    [[{ colors }], "", "config_background_style"],
    [{ sky: "#fff" }, "sky", "config_background"],
    [{ sky: [{ colors }] }, "sky", "config_background"],
    [{ sky: { evening: null } }, "sky.evening", "config_background"],
    [{ sky: { evening: "#fff" } }, "sky.evening", "config_background"],
    [{ sky: { evening: {} } }, "sky.evening", "config_background"],
    [{ sky: { evening: { evening: { colors } } } }, "sky.evening", "config_background"],
    [{ sky: { noon: { colors } } }, "sky", "config_background"],
    [{ sky: { veil: 50 } }, "sky", "config_background"],
    [{ sky: { colors, colour: "#fff" } }, "sky", "config_background"],
    [{ sky: { colors, toString: "#fff" } }, "sky", "config_background"],
    [{ sky: { colors: "#fff" } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: null } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: [7] } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: [] } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: Array(9).fill("#fff") } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: ["#fff 120"] } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: ["#fff -5"] } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: ["300, 0, 0"] } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors: ["red"] } }, "sky.colors", "config_background_colors"],
    [{ sky: { colors, image: "/local/a.jpg" } }, "sky", "config_background"],
    [{ sky: { colors, evening: { colors } } }, "sky", "config_background"],
    [
      { sky: { evening: { image: "https://example.org/a.jpg" } } },
      "sky.evening.image",
      "config_background_image",
    ],
    [{ sky: { image: "//example.org/a.jpg" } }, "sky.image", "config_background_image"],
    // Browsers read a backslash as a slash, and drop tabs and line breaks from an address.
    [{ sky: { image: "/\\example.org/a.jpg" } }, "sky.image", "config_background_image"],
    [{ sky: { image: "/\t/example.org/a.jpg" } }, "sky.image", "config_background_image"],
    [{ sky: { image: "media-source://" } }, "sky.image", "config_background_image"],
    [{ sky: { image: 7 } }, "sky.image", "config_background_image"],
    // Cannot be turned into a text.
    [{ sky: { image: { toString: 1 } } }, "sky.image", "config_background_image"],
    [
      { sky: { image: "media-source://camera/camera.door" } },
      "sky.image",
      "config_background_camera",
    ],
    [{ sky: { image: "/local/a.jpg", veil: 101 } }, "sky.veil", "config_background_veil"],
    [{ sky: { image: "/local/a.jpg", veil: "50" } }, "sky.veil", "config_background_veil"],
    [{ sky: { colors, veil: 50 } }, "sky.veil", "config_background_veil"],
    [{ sky: { colors, shape: "round" } }, "sky.shape", "config_background_shape"],
    [{ sky: { image: "/local/a.jpg", shape: "linear" } }, "sky.shape", "config_background_shape"],
    [{ sky: { colors, angle: "up" } }, "sky.angle", "config_background_angle"],
    [{ sky: { colors, angle: Number.NaN } }, "sky.angle", "config_background_angle"],
    [{ sky: { image: "/local/a.jpg", angle: 90 } }, "sky.angle", "config_background_angle"],
  ])("explains the mistake in %j", (backgrounds, path, message) => {
    expect(backgroundProblem(backgrounds)).toEqual({ path, message });
  });

  it.each([
    undefined,
    {},
    { sky: null },
    { sky: {} },
    { sky: { colors: ["#abc", "1, 2, 3 100"], angle: 90 } },
    { rooms: { colors: Array(8).fill("#dfe8e4 50"), shape: "radial" } },
    { lamplight: { evening: { image: "media-source://image_upload/abc", veil: 0 } } },
    { focus: { image: "/local/a.jpg", veil: 100 }, theme: { night: { colors } } },
  ])("accepts %j", (backgrounds) => {
    expect(backgroundProblem(backgrounds)).toBeUndefined();
  });
});
