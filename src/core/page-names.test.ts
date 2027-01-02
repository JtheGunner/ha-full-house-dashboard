import { describe, expect, it } from "vitest";
import { topicHass } from "../../test/topics";
import type { FullHouseConfig, TopicsConfig } from "./config";
import { nameOfPage, nameOfTopic, ownNameOfPage, ownNameOfStart, topicsOfPage } from "./page-names";

const type = "custom:full-house";
const hass = topicHass([], {}, "de");
const named = (names: TopicsConfig["names"]): FullHouseConfig => ({ type, topics: { names } });

describe("the topics of a page", () => {
  it.each([
    ["today", ["today"]],
    ["household", ["household"]],
    ["security", ["security"]],
    ["home", ["household", "security"]],
    ["projects", ["development"]],
    ["technology", ["technology"]],
    ["projects_technology", ["development", "technology"]],
    ["energy", ["energy"]],
    ["good_to_know", ["energy", "environment", "media"]],
    ["activity", ["activity"]],
  ] as const)("of %s are %j", (topic, topics) => {
    expect(topicsOfPage(topic)).toEqual(topics);
  });
});

describe("the names of pages", () => {
  it("are the usual ones without a setting", () => {
    const pages = [
      "today",
      "household",
      "security",
      "home",
      "projects",
      "technology",
      "projects_technology",
      "good_to_know",
      "activity",
    ] as const;
    expect(pages.map((page) => nameOfPage(hass, { type }, page))).toEqual([
      "Heute",
      "Haushalt",
      "Sicherheit",
      "Zuhause",
      "Projekte",
      "Technik",
      "Projekte und Technik",
      "Gut zu wissen",
      "Aktivität",
    ]);
  });

  it("are those of the user, also on a shared page", () => {
    expect(nameOfPage(hass, named({ household: "Ämtli" }), "household")).toBe("Ämtli");
    expect(nameOfPage(hass, named({ household: "Ämtli" }), "home")).toBe("Ämtli und Sicherheit");
    expect(nameOfPage(hass, named({ development: "Arbeit" }), "projects_technology")).toBe(
      "Arbeit und Technik",
    );
    expect(nameOfTopic(hass, named({ security: "Wache" }), "security")).toBe("Wache");
    expect(nameOfPage(hass, named({ activity: "Bewegung" }), "activity")).toBe("Bewegung");
  });

  it("leave the list of what is good to know its own, and name its parts", () => {
    const config = named({ energy: "Strom" });
    expect(nameOfPage(hass, config, "good_to_know")).toBe("Gut zu wissen");
    expect(nameOfTopic(hass, config, "energy")).toBe("Strom");
    expect(nameOfTopic(hass, config, "media")).toBe("Medien");
  });

  it("take a blank name as none, and drop spaces at the ends", () => {
    expect(nameOfPage(hass, named({ today: "  " }), "today")).toBe("Heute");
    expect(nameOfPage(hass, named({ today: "Agenda " }), "today")).toBe("Agenda");
    expect(nameOfPage(hass, named({ development: " " }), "projects_technology")).toBe(
      "Projekte und Technik",
    );
  });

  it("are the user's own only where one of the topics is named", () => {
    expect(ownNameOfPage(hass, { type }, "household")).toBeUndefined();
    expect(ownNameOfPage(hass, named({ security: " " }), "home")).toBeUndefined();
    expect(ownNameOfPage(hass, named({ household: "Ämtli" }), "security")).toBeUndefined();
    expect(ownNameOfPage(hass, named({ security: "Wache" }), "home")).toBe("Haushalt und Wache");
  });

  it("include that of Start in the bar", () => {
    expect(ownNameOfStart({ type })).toBeUndefined();
    expect(ownNameOfStart({ type, bar: { home: " " } })).toBeUndefined();
    expect(ownNameOfStart({ type, bar: { home: "Daheim " } })).toBe("Daheim");
  });
});
