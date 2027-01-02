// @vitest-environment node
import { describe, expect, it } from "vitest";
import { outcomeOf, testDifferences, type Report } from "../../scripts/nightwatch/browser-tests";

const report = (results: Record<string, "expected" | "unexpected">): Report => ({
  suites: [
    {
      title: "tap.spec.ts",
      specs: Object.entries(results).map(([title, status]) => ({
        title,
        file: "tap.spec.ts",
        tests: [
          {
            projectName: "phone",
            status,
            results: [{ error: { message: "\u001b[31mExpected 1\u001b[0m\n\n  but got 2" } }],
          },
        ],
      })),
    },
  ],
});

describe("the browser tests", () => {
  const failing = outcomeOf(report({ opens: "unexpected", closes: "expected" }));
  const passing = outcomeOf(report({ opens: "expected", closes: "expected" }));

  it("say which failed, and with which words", () => {
    expect([...failing.failed]).toEqual([["phone: tap.spec.ts: opens", "Expected 1 but got 2"]]);
  });

  it("count only what fails twice and passes with the build before", () => {
    expect(testDifferences(failing, failing, passing, "2026.12.2").differences).toMatchObject([
      { kind: "test", aspect: "test", where: "phone: tap.spec.ts: opens", before: "passes" },
    ]);
    expect(testDifferences(passing, failing, passing, "2026.12.2").differences).toEqual([]);
    expect(testDifferences(failing, failing, failing, "2026.12.2").differences).toEqual([]);
  });

  it("tell a setup that fails with the new build from a run that fails altogether", () => {
    const stuck = outcomeOf({ errors: [{ message: "Home Assistant did not start" }] });
    expect(testDifferences(stuck, stuck, passing, "2026.12.2")).toMatchObject({
      differences: [{ aspect: "setup", after: "Home Assistant did not start" }],
      failures: [],
    });
    expect(testDifferences(stuck, stuck, stuck, "2026.12.2")).toMatchObject({
      differences: [],
      failures: [expect.stringContaining("2026.12.2")],
    });
  });
});
