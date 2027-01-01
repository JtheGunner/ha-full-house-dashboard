import { describe, expect, it } from "vitest";
import { isTakenFromBefore, lostTests } from "../../scripts/nightwatch/original-tests";

describe("for the run that decides", () => {
  it.each([
    ["src/cards/room-card.test.ts", "", true],
    ["test/e2e/home.spec.ts", "", true],
    ["test/fixture.ts", "", true],
    ["test/e2e/support/fixtures.ts", "", true],
    ["test/e2e/support/a.ts", "export const expect = 1;", true],
    ["test/e2e/support/a.ts", 'export { test } from "./b";', true],
    ["test/e2e/support/a.ts", 'export { b as expect } from "./b";', true],
    ["test/e2e/support/a.ts", 'export * from "@playwright/test";', true],
    ["test/e2e/support/a.ts", 'import { expect } from "@playwright/test";', true],
    ["test/e2e/support/server.ts", "export const start = 1;", false],
    ["test/e2e/configuration.yaml", "http:", false],
    ["dev/custom_components/demo/const.py", "A = 1", false],
    ["src/cards/room-card.ts", "export const a = 1;", false],
  ])("%s with %j is taken from before: %s", (path, after, isExpected) => {
    expect(isTakenFromBefore({ path, before: "", after })).toBe(isExpected);
    expect(isTakenFromBefore({ path, before: after, after: "" })).toBe(isExpected);
  });

  it("every test that passed has to pass, and is missed when it is skipped or gone", () => {
    const before = new Map([
      ["a", "passed"],
      ["b", "passed"],
      ["c", "passed"],
      ["d", "failed"],
    ]);
    const after = new Map([
      ["a", "passed"],
      ["b", "skipped"],
      ["d", "failed"],
      ["e", "failed"],
    ]);
    expect(lostTests(before, after)).toEqual(["b: skipped", "c: was not run"]);
  });
});
