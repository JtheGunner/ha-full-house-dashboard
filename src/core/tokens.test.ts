import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  applyLook,
  installTokens,
  KINDS,
  ROOM_COLORS,
  STYLES,
  STYLE_NAMES,
  styleOf,
  tokensCss,
} from "./tokens";

const files = import.meta.glob<string>(["../**/*.ts", "!../**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});
const design = readFileSync("DESIGN.md", "utf8");

describe("tokens", () => {
  it("gives every light value a dark one, in the same names for every style", () => {
    for (const name of STYLE_NAMES) {
      expect(Object.keys(STYLES[name].dark)).toEqual(Object.keys(STYLES[name].light));
      expect(Object.keys(STYLES[name].light)).toEqual(Object.keys(STYLES.focus.light));
      expect(Object.keys(STYLES[name].shared)).toEqual(Object.keys(STYLES.focus.shared));
    }
  });

  it("defines every variable the code reads", () => {
    const used = Object.values(files).flatMap((text) =>
      [...text.matchAll(/var\((--fh-[a-z0-9-]+)[),]/g)].map((match) => match[1]!),
    );
    expect(used.length).toBeGreaterThan(50);
    const css = tokensCss();
    expect([...new Set(used)].filter((name) => !css.includes(`${name}:`))).toEqual([]);
  });

  it("is put on the page once", () => {
    installTokens();
    installTokens();
    expect(document.querySelectorAll("#full-house-tokens")).toHaveLength(1);
  });

  it("follows Home Assistant's dark mode and the style of the dashboard", () => {
    const { dataset } = document.documentElement;
    applyLook({ themes: { darkMode: true } }, { style: "air" });
    expect([dataset.fhMode, dataset.fhStyle]).toEqual(["dark", "air"]);
    applyLook({}, {});
    expect([dataset.fhMode, dataset.fhStyle]).toEqual(["light", styleOf({})]);
  });
});

describe("DESIGN.md", () => {
  it.each(STYLE_NAMES)("lists the values of %s as the code has them", (name) => {
    const { shared, light, dark } = STYLES[name];
    const row = (cells: string[]): string => `| ${cells.join(" | ")} |`;
    const rows = [
      ...Object.entries(shared).map(([key, value]) => row([`\`${key}\``, `\`${value}\``])),
      ...Object.entries(light).map(([key, value]) =>
        row([`\`${key}\``, `\`${value}\``, `\`${(dark as Record<string, string>)[key]}\``]),
      ),
    ];
    const start = design.indexOf(`### Values of \`${name}\``);
    const section = design.slice(start, design.indexOf("\n### ", start + 1));
    expect(rows.filter((line) => !section.replace(/ {2,}/g, " ").includes(line))).toEqual([]);
  });

  it("lists the colours of the kinds of devices as the code has them", () => {
    for (const [name, value] of Object.entries(KINDS))
      expect(design).toContain(`\`${name}\` (\`${value}\`)`);
  });

  it("lists the colours of the rooms as the code has them", () => {
    expect(design).toContain(ROOM_COLORS.map((color) => `\`${color}\``).join(", "));
  });

  it("names the accent colour", () => {
    for (const value of tokensCss().match(/--fh-accent-(base|bright): #\w+/g)!)
      expect(design).toContain(value.split(": ")[1]);
  });

  it("is followed by icons and sizes in the code", () => {
    const code = Object.values(files).join("\n");
    expect(code).not.toMatch(/mdi:(home|eye|eye-off|pencil|map-marker)"/);
    expect(code).not.toMatch(/font-size: (\d|1[0-2])px/);
  });
});
