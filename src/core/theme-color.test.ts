import { afterEach, describe, expect, it } from "vitest";
import { themeColor } from "./theme-color";

const { style } = document.documentElement;
afterEach(() => void style.removeProperty("--primary-color"));

describe("themeColor", () => {
  it("reads the primary colour of the page", () => {
    style.setProperty("--primary-color", "#3f8f5b");
    expect(themeColor()).toEqual([63, 143, 91]);
    style.setProperty("--primary-color", " #abc ");
    expect(themeColor()).toEqual([170, 187, 204]);
  });

  it("knows none without a theme or with something that is no colour", () => {
    expect(themeColor()).toBeUndefined();
    style.setProperty("--primary-color", "wrong");
    expect(themeColor()).toBeUndefined();
  });
});
