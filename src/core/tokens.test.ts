import { describe, expect, it } from "vitest";
import { applyMode, installTokens, tokensCss } from "./tokens";

const names = (block: string): string[] => [...block.matchAll(/(--fh-[\w-]+):/g)].map((m) => m[1]!);

describe("tokens", () => {
  it("gives every light value a dark one", () => {
    const [light = "", dark = ""] = tokensCss().split("\n");
    const shared = [
      "--fh-radius",
      "--fh-radius-control",
      "--fh-radius-chip",
      "--fh-radius-popup",
      "--fh-thumb",
      "--fh-shadow-thumb",
      "--fh-radius-thumb",
    ];
    expect(names(dark)).toEqual(names(light).filter((name) => !shared.includes(name)));
  });

  it("is put on the page once", () => {
    installTokens();
    installTokens();
    expect(document.querySelectorAll("#full-house-tokens")).toHaveLength(1);
  });

  it("follows Home Assistant's dark mode", () => {
    applyMode({ themes: { darkMode: true } });
    expect(document.documentElement.dataset.fhMode).toBe("dark");
    applyMode({});
    expect(document.documentElement.dataset.fhMode).toBe("light");
  });
});
