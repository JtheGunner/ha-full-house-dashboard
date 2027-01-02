import { describe, expect, it } from "vitest";
import { differencesBetween, identityOf } from "../../scripts/nightwatch/difference";
import type { Item } from "../../scripts/nightwatch/probe";
import { item, look, recording, REST } from "./recordings";

const PATH = "a-card/span";

const aspects = (...both: Parameters<typeof differencesBetween>): (string | undefined)[] =>
  differencesBetween(...both).map(({ aspect }) => aspect);

describe("two looks", () => {
  const before = recording([item(PATH)]);
  const changed = (changes: Parameters<typeof item>[1]) => recording([item(PATH, changes)]);

  it("do not differ when nothing changed", () => {
    expect(differencesBetween(before, before)).toEqual([]);
  });

  it.each([
    ["invisible", { visible: false }],
    ["empty", { painted: false }],
    ["cut", { shown: 0.5 }],
    ["covered", { covered: true }],
    ["unreadable", { contrast: 1.3 }],
    ["unstyled", { font: "Times" }],
    ["colour", { colour: "rgb(90, 90, 90)" }],
    ["text", { text: "undefined" }],
    ["size", { box: [10, 10, 300, 20] }],
  ] as const)("tell that something is %s", (aspect, changes) => {
    expect(aspects(before, changed(changes as Parameters<typeof item>[1]))).toEqual([aspect]);
  });

  it("name an element the browser does not know any more once, without what was in it", () => {
    const button = (defined: boolean) => item("a-card/ha-button", { defined, kind: "part" });
    const old = recording([button(true), item("a-card/ha-button>/span")]);
    const now = recording([button(false)]);
    expect(differencesBetween(old, now)).toMatchObject([
      { kind: "missing", aspect: "element", where: `a-card/ha-button (${REST})` },
    ]);
  });

  it("do not count times, dates and what changes by itself", () => {
    const since = (text: string) => recording([item(PATH, { text })]);
    expect(aspects(since("5 minutes ago"), since("1 hour ago"))).toEqual([]);
    expect(aspects(since("12:30"), since("12:31"))).toEqual([]);
    const restless = recording([item(PATH, { text: "3" })], {
      unsteady: { [REST]: [`${PATH} text`] },
    });
    expect(aspects(restless, since("4"))).toEqual([]);
  });

  it("tell a colour of the subject, and one whose variable is gone, from one of Home Assistant", () => {
    const red = { colour: "rgb(200, 0, 0)" };
    const grey = changed({ colour: "rgb(90, 90, 90)" });
    expect(aspects(changed({ ...red, ownColour: true }), grey)).toEqual(["own-colour"]);
    const old = changed(red);
    old.available.variables = ["--state-light-color"];
    expect(aspects(old, grey)).toEqual(["hint", "unstyled"]);
  });

  it("tell things that lie on each other or changed places, but no shift", () => {
    const two = (left: number, top: number) =>
      recording([item("a-card/span"), item("a-card/span2", { box: [left, top, 100, 20] })]);
    expect(aspects(two(120, 10), two(140, 14))).toEqual([]);
    expect(aspects(two(120, 10), two(10, 40))).toEqual(["moved"]);
    expect(aspects(two(120, 10), two(40, 12))).toEqual(["overlap"]);
  });

  it("show a new error card", () => {
    const now = recording([item(PATH)]);
    now.looks[REST]!.errorCards = ["Configuration error"];
    expect(aspects(before, now)).toEqual(["card"]);
  });
});

describe("two reactions", () => {
  const PRESS = "desktop: press on a-card/button";
  const reacting = (effects: string[], where = PRESS) =>
    recording([], { reactions: { [where]: effects } });

  it("do not differ when on became off, or only colours differ", () => {
    const on = reacting(["calls light.turn_on light.desk", "changes a colour"]);
    expect(aspects(on, reacting(["calls light.turn_off light.desk"]))).toEqual([]);
  });

  it("tell a press that does nothing, less, something else or more", () => {
    const dialog = reacting(["opens a dialog"]);
    expect(aspects(dialog, reacting([]))).toEqual(["lost"]);
    expect(aspects(dialog, reacting(["goes to /x"]))).toEqual(["changed"]);
    expect(aspects(dialog, reacting(["opens a dialog", "goes to /x"]))).toEqual(["added"]);
  });

  it("are judged the same on the dashboard made by hand", () => {
    const where = "desktop, by hand: press on a-card/button";
    const press = reacting(["calls light.toggle light.desk", "changes a colour"], where);
    expect(aspects(press, reacting([], where))).toEqual(["lost"]);
    expect(aspects(press, reacting(["calls light.toggle light.desk"], where))).toEqual([]);
  });

  it("tell a card that no longer follows the state", () => {
    const where = "desktop: light.desk becomes off";
    const both = ["changes a colour", "changes a text"];
    expect(aspects(reacting(both, where), reacting(["changes a text"], where))).toEqual(["lost"]);
  });

  it("do not compare a double press that does what one press does", () => {
    const double = "desktop: double press on a-card/button";
    const old = recording([], {
      reactions: { [PRESS]: ["opens a dialog"], [double]: ["opens a dialog"] },
    });
    const now = recording([], { reactions: { [PRESS]: ["opens a dialog"], [double]: [] } });
    expect(aspects(old, now)).toEqual([]);
  });

  describe("of the fields of a form", () => {
    const WHERE = "desktop: editor of custom:a-card: form";
    const form = (fields: Record<string, boolean>) =>
      recording([], {
        pictures: { "desktop editor of custom:a-card": "editor.png" },
        reactions: Object.fromEntries(
          Object.entries(fields).map(([name, works]) => [
            `${WHERE} field ${name}`,
            works ? ["changes the configuration"] : [],
          ]),
        ),
      });
    const all = { entity: true, name: true, icon: true };

    it("are one when most do nothing", () => {
      expect(
        differencesBetween(form(all), form({ entity: true, name: false, icon: false })),
      ).toMatchObject([{ aspect: "field", where: WHERE, measured: { before: 3, after: 1 } }]);
    });

    it("name each single one that does nothing, with pictures", () => {
      expect(differencesBetween(form(all), form({ ...all, entity: false }))).toMatchObject([
        {
          ...{ aspect: "field", where: `${WHERE} field entity`, after: "does nothing" },
          pictures: { before: "editor.png", after: "editor.png" },
        },
      ]);
    });

    it("do not count one that never worked, or is built in another way now", () => {
      const old = form({ ...all, color: false, layout: true, "layout 2": true });
      const now = form({ ...all, color: false, layout: false, "layout 2": true });
      expect(differencesBetween(old, now)).toEqual([]);
      expect(differencesBetween(old, form({ ...all, layout: true }))).toEqual([]);
    });
  });

  it("tell a menu that is no longer hidden", () => {
    const hiding = (isHidden: boolean) =>
      recording([], {
        around: { desktop: ["ha-sidebar"] },
        looks: { [REST]: look([], { around: isHidden ? [] : ["ha-sidebar"] }) },
      });
    expect(aspects(hiding(true), hiding(false))).toEqual(["lost"]);
  });
});

describe("a page that was loaded directly", () => {
  const card = item("a-card/div");
  const loaded = (...loads: Item[][]) =>
    recording([], { loads: { desktop: loads.map((items) => look(items)) } });

  it("differs when a card or its text is never there any more", () => {
    const old = loaded([card], [card], [card]);
    expect(aspects(old, loaded([], [], []))).toEqual(["gone"]);
    const empty = item("a-card/div", { text: "" });
    expect(aspects(old, loaded([empty], [empty], [empty]))).toEqual(["text"]);
    const flat = item("a-card/div", { box: [10, 10, 100, 4] });
    expect(aspects(old, loaded([flat], [flat], [flat]))).toEqual(["size"]);
  });

  it("does not differ when either build shows it only now and then", () => {
    expect(aspects(loaded([card], [], [card]), loaded([], [], []))).toEqual([]);
    expect(aspects(loaded([card], [card], [card]), loaded([], [card], []))).toEqual([]);
  });

  it("is not compared for colours, which may come by luck", () => {
    const red = item("a-card/div", { colour: "rgb(200, 0, 0)" });
    expect(aspects(loaded([card]), loaded([red]))).toEqual([]);
  });

  it("names what is missing on every page only once", () => {
    const old = { ...loaded([card]), looks: { [REST]: look([card]) } };
    const now = { ...loaded([]), looks: { [REST]: look([]) } };
    expect(aspects(old, now)).toEqual(["gone"]);
  });

  it("is shown in pictures of both", () => {
    const pictures = (name: string) => ({ "desktop loaded directly": `/${name}.png` });
    const old = { ...loaded([card]), pictures: pictures("before") };
    const now = { ...loaded([]), pictures: pictures("after") };
    const both = { before: "/before.png", after: "/after.png" };
    expect(differencesBetween(old, now)[0]).toMatchObject({ aspect: "gone", pictures: both });
    const opens = { "desktop: open directly": ["shows the subject"] };
    const isOpen = { ...recording([], { reactions: opens }), pictures: pictures("before") };
    const isEmpty = {
      ...recording([], { reactions: { "desktop: open directly": [] } }),
      pictures: pictures("after"),
    };
    expect(differencesBetween(isOpen, isEmpty)[0]).toMatchObject({
      ...{ aspect: "lost", pictures: both },
    });
  });

  it("tells an error card that every load shows", () => {
    const now = recording([], {
      loads: { desktop: [1, 2].map(() => look([card], { errorCards: ["Configuration error"] })) },
    });
    expect(aspects(loaded([card], [card]), now)).toEqual(["card"]);
  });
});

describe("what is missing or wrong", () => {
  it("is what was there before", () => {
    const old = recording([]);
    old.available = { ...old.available, commands: ["a/b", "c/d"], services: ["light.toggle"] };
    const now = recording([]);
    now.available = { ...now.available, commands: ["a/b"] };
    expect(differencesBetween(old, now).map(({ where }) => where)).toEqual([
      "command c/d",
      "service light.toggle",
    ]);
  });

  it("are new errors, and those of Home Assistant alone are told apart", () => {
    const problem = (text: string, isOwn: boolean) => ({
      aspect: "exception" as const,
      text,
      isOwn,
    });
    const old = recording([], { problems: [problem("old", true)] });
    const now = recording([], {
      problems: [problem("old", true), problem("new", true), problem("else", false)],
    });
    expect(aspects(old, now)).toEqual(["exception", "other"]);
  });

  it("are no errors of a single load of the page", () => {
    const loads = { desktop: [1, 2, 3].map(() => look([])) };
    const stray = (...numbers: number[]) =>
      recording([], {
        loads,
        problems: numbers.map((number) => ({
          ...{ aspect: "console" as const, text: "stray", isOwn: true },
          load: { dashboard: "desktop", number },
        })),
      });
    expect(aspects(stray(), stray(1))).toEqual([]);
    expect(aspects(stray(), stray(0, 2, 2))).toEqual([]);
    expect(aspects(stray(), stray(0, 1, 2))).toEqual(["console"]);
    expect(aspects(stray(1), stray(0, 1, 2))).toEqual([]);
    // Seen elsewhere as well, it is no matter of a load.
    const now = stray(1);
    now.problems.push({ aspect: "console", text: "stray", isOwn: true });
    expect(aspects(stray(), now)).toEqual(["console"]);
  });
});

it("recognizes a difference on the other screen", () => {
  const difference = { kind: "look", aspect: "gone", before: "", after: "" } as const;
  expect(identityOf({ ...difference, where: "a-card (phone at rest)" })).toBe(
    identityOf({ ...difference, where: "a-card (desktop at rest)" }),
  );
});
