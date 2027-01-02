import { expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { agoText } from "./ago";

it.each([
  ["2027-01-02T12:00:30Z", "now"],
  ["2027-01-02T11:55:10Z", "5 minutes ago"],
  ["2027-01-02T09:30:00Z", "2 hours ago"],
  ["2026-12-30T12:00:00Z", "3 days ago"],
  ["2027-01-02T12:30:00Z", "now"],
])("says for %s: %s", (date, text) => {
  const now = new Date("2027-01-02T12:00:59Z");
  expect(agoText(fixtureHass({}, []), new Date(date), now)).toBe(text);
});
