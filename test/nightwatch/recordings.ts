import type { Item, Look } from "../../scripts/nightwatch/probe";
import { emptyRecording, type Recording } from "../../scripts/nightwatch/recording";
import type { Build, Comparison, Difference } from "../../scripts/nightwatch/types";

export const build = (id: string): Build => ({
  id,
  environment: `/builds/${id}`,
  core: { version: id },
  frontend: { version: "1" },
});

/** A readable text of 100 × 20 px, unless said otherwise. */
export const item = (path: string, changes: Partial<Item> = {}): Item => ({
  path,
  tag: path.split(/[/>]/).at(-1)!,
  kind: "own",
  text: "Ceiling light",
  box: [10, 10, 100, 20],
  visible: true,
  painted: true,
  shown: 1,
  covered: false,
  contrast: 12,
  colour: "rgb(20, 20, 20)",
  ownColour: false,
  font: "Roboto",
  defined: true,
  control: false,
  label: "",
  slides: false,
  ...changes,
});

export const look = (items: Item[], changes: Partial<Look> = {}): Look => ({
  roots: ["a-card"],
  items,
  around: [],
  errorCards: [],
  dialog: false,
  menus: 0,
  path: "/home",
  ...changes,
});

export const REST = "desktop at rest";

export const recording = (items: Item[], changes: Partial<Recording> = {}): Recording => ({
  ...emptyRecording(),
  looks: { [REST]: look(items) },
  ...changes,
});

export const comparison = (
  differences: Difference[],
  changes: Partial<Comparison> = {},
): Comparison => ({
  subject: "a-card",
  before: build("2026.12.2"),
  after: build("2027.1.0b0"),
  differences,
  ...changes,
});
