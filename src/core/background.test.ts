import { describe, expect, it } from "vitest";
import { backgroundAt, backgroundProblem, isPicture, readStops, writeStop } from "./background";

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
