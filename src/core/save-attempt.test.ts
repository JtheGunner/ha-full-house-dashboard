import { describe, expect, it } from "vitest";
import type { FullHouseConfig, ViewConfig } from "./config";
import { saveEdited } from "./save-attempt";
import { addPage, changePage, changeSettings, ownPaths } from "./settings-edit";

const type = "custom:full-house";
const DASHBOARD = "my-home";
const page = (path: string, title = path, cards: ViewConfig["cards"] = []): ViewConfig => ({
  title,
  path,
  cards,
});
const opened: FullHouseConfig = { type, views: [page("garden")] };
const added = addPage(opened, "New page");
const ADDED = ["garden", undefined];

const titlesOf = ({ views = [] }: FullHouseConfig): string[] => views.map(({ title }) => title);

describe("saving again after an answer that was lost", () => {
  const options = { origins: ADDED, dashboard: DASHBOARD };
  const first = saveEdited(opened, opened, added, options);

  it("adds a page once when it had been saved", () => {
    const again = saveEdited(first.settings, opened, added, options, first.attempt);
    expect(again.settings).toEqual(added);
  });

  it("adds it beside an equal one that another device has added since", () => {
    const both = addPage(first.settings, "New page");
    const again = saveEdited(both, opened, added, options, first.attempt);
    expect(again.settings).toEqual(both);
    expect(ownPaths(again.settings)).toEqual(["garden", "page-2", "page-3"]);
  });

  it("adds it beside an equal one when something else tells that it had not been saved", () => {
    const edited = changeSettings(added, { style: "sky" });
    const { attempt } = saveEdited(opened, opened, edited, options);
    const again = saveEdited(added, opened, edited, options, attempt);
    expect(ownPaths(again.settings)).toEqual(["garden", "page-2", "page-3"]);
    expect(again.settings.style).toBe("sky");
  });

  it("keeps two equal pages without such an attempt", () => {
    const { settings } = saveEdited(added, opened, added, options);
    expect(ownPaths(settings)).toEqual(["garden", "page-2", "page-3"]);
    expect(titlesOf(settings)).toEqual(["garden", "New page", "New page"]);
  });

  it("knows a page again that was saved under another address", () => {
    const link = { type: "button", tap_action: { navigation_path: `/${DASHBOARD}/page-2` } };
    const edited = { type, views: [page("garden"), page("page-2", "Mine", [link])] };
    const theirs = addPage(opened, "Theirs");
    const { settings, attempt } = saveEdited(theirs, opened, edited, options);
    expect(ownPaths(settings)).toEqual(["garden", "page-2", "page-3"]);
    expect(saveEdited(settings, opened, edited, options, attempt).settings).toEqual(settings);
    // What was changed since goes to that page, and not to the one that has its address.
    const renamed = changePage(edited, 1, { title: "Renamed" }).config;
    const again = saveEdited(settings, opened, renamed, options, attempt);
    expect(titlesOf(again.settings)).toEqual(["garden", "Theirs", "Renamed"]);
    // The answer can be lost once more.
    const more = addPage(renamed, "More");
    const last = saveEdited(
      again.settings,
      opened,
      more,
      { ...options, origins: [...ADDED, undefined] },
      again.attempt,
    );
    expect(titlesOf(last.settings)).toEqual(["garden", "Theirs", "Renamed", "More"]);
    expect(ownPaths(last.settings)).toEqual(["garden", "page-2", "page-3", "page-4"]);
  });

  it("knows a page again whose typed address another device had taken", () => {
    const edited = { type, views: [page("attic", "Mine")] };
    const theirs = { type, views: [page("garden"), page("attic", "Theirs")] };
    const typed = { origins: ["garden"], dashboard: DASHBOARD };
    const { settings, attempt } = saveEdited(theirs, opened, edited, typed);
    expect(ownPaths(settings)).toEqual(["attic-2", "attic"]);
    const again = saveEdited(settings, opened, edited, typed, attempt);
    expect(again.settings).toEqual(settings);
  });
});
