import { describe, expect, it } from "vitest";
import { mergeList, mergeOrder, placesByContent, placesByKey, type Versions } from "./list-merge";

const split = (text: string): string[] => text.split("");

const merged = (saved: string, opened: string, edited: string): string => {
  const versions: Versions<string> = {
    saved: split(saved),
    opened: split(opened),
    edited: split(edited),
  };
  return mergeList(versions, {
    places: {
      saved: placesByKey(versions.opened, versions.saved, (item) => item),
      edited: placesByKey(versions.opened, versions.edited, (item) => item),
    },
    isTwin: (a, b) => a === b,
    isChanged: () => false,
    merge: (item) => item,
  }).join("");
};

describe("mergeList", () => {
  it.each([
    ["nobody changed anything", "abc", "abc", "abc", "abc"],
    ["only this device", "abc", "abc", "cxa", "cxa"],
    ["only the other device", "cxa", "abc", "abc", "cxa"],
    ["both add at the end", "abx", "ab", "aby", "abxy"],
    ["both add several", "axyb", "ab", "ampb", "axympb"],
    ["both add at the front", "xab", "ab", "yab", "xyab"],
    ["both add the same", "abx", "ab", "abx", "abx"],
    ["both begin a list that was not there", "x", "", "y", "xy"],
    ["both remove", "ab", "abc", "bc", "b"],
    ["both remove the same", "ab", "abc", "ab", "ab"],
    ["one adds beside what the other removes", "abxc", "abc", "ac", "axc"],
    ["this device empties the list", "abx", "ab", "", "x"],
    ["the other device empties the list", "", "ab", "aby", "y"],
    ["this device sorts, the other adds", "abxc", "abc", "cba", "cbxa"],
    ["the other device sorts, this one adds", "cba", "abc", "abyc", "cbya"],
    ["both sort", "bac", "abc", "cba", "cba"],
  ])("%s", (_, saved, opened, edited, expected) => {
    expect(merged(saved, opened, edited)).toBe(expected);
    // Saved again, for example after an answer that was lost.
    expect(merged(expected, opened, edited)).toBe(expected);
  });
});

describe("placesByContent", () => {
  const item = (text: string): { name: string; value: string } => {
    const [name = "", value = ""] = text.split(":");
    return { name, value };
  };

  it.each<[string, string[], string[], unknown[]]>([
    ["what moved as it was", ["a:1", "b:2"], ["b:2", "a:1"], [1, 0]],
    ["equal ones, one by one", ["a:1", "a:1"], ["a:1", "a:1", "a:1"], [0, 1, undefined]],
    ["what was changed and moved, by its name", ["a:1", "b:2"], ["b:3", "a:1"], [1, 0]],
    ["what got another name, by its place", ["a:1", "b:2"], ["a:1", "c:2"], [0, 1]],
    ["several in a row", ["a:1", "b:2", "c:3"], ["x:1", "y:2", "c:3"], [0, 1, 2]],
    ["nothing where two have the name", ["a:1", "a:2"], ["a:3"], [undefined]],
    ["nothing that is another one at the same place", ["a:1"], ["b:2"], [undefined]],
  ])("finds %s", (_, before, after, expected) => {
    const places = placesByContent(before.map(item), after.map(item), {
      nameOf: ({ name }) => name,
      isAlike: (a, b) => a.value === b.value,
    });
    expect(places).toEqual(expected);
  });
});

describe("mergeOrder", () => {
  it.each([
    ["after its neighbour", "abxc", "cba", "x", "cbxa"],
    ["before it where nothing is in front", "xab", "ba", "x", "bxa"],
    ["several in their order", "axyb", "ba", "xy", "baxy"],
    ["not where no neighbour is in the list", "xa", "b", "x", "b"],
    ["nothing that was known here", "abc", "ba", "", "ba"],
  ])("takes over what is unknown here: %s", (_, saved, edited, unknown, expected) => {
    const order = mergeOrder(split(saved), split(edited), (name) => unknown.includes(name));
    expect(order.join("")).toBe(expected);
  });
});
