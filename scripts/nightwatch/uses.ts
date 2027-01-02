import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** What a bundle takes from Home Assistant, read from its code. */
export interface Uses {
  /** Elements it writes into its templates or creates. */
  elements: string[];
  /** WebSocket commands such as `lovelace/config`. */
  commands: string[];
  /** Services it names itself, such as `light.toggle`. */
  services: string[];
  /** Members of `hass` that it reads without checking first. */
  members: string[];
  /** CSS variables it gives no other value for. */
  variables: string[];
  /** Everything it asks for by name, to find out what it takes from `loadCardHelpers()`. */
  names: string[];
}

const QUOTE = "[\"'`]";
/** Prefixes of the elements of Home Assistant and of the libraries it brings along. */
const ELEMENT =
  "(?:ha|hui|state|more-info|mwc|wa|md|paper|app|iron|search|dialog)-[a-z0-9-]*[a-z0-9]";

function all(source: string, pattern: string): string[] {
  const found = source.matchAll(new RegExp(pattern, "g"));
  const names = [...found].map((match) => match.slice(1).filter(Boolean).join("."));
  return [...new Set(names)].sort();
}

/** True when the code asks whether the element exists, and so can do without it. */
const isGuarded = (source: string, element: string): boolean =>
  new RegExp(`(?:\\.get|whenDefined)\\(${QUOTE}${element}${QUOTE}\\)`).test(source);

const HASS = "(?:\\bhass|\\._hass)";

/** True when every use of a member is one that a missing member does no harm to. */
function isOptionalMember(source: string, member: string): boolean {
  const uses = source.match(new RegExp(`${HASS}\\.${member}\\b.{0,2}`, "g")) ?? [];
  return uses.some((use) => /(\?\.|\?|&&|\|\||==|!=)/.test(use.slice(use.indexOf(member))));
}

export function usesOf(source: string): Uses {
  const tags = all(source, `<(${ELEMENT})[\\s>/]`);
  const created = all(source, `createElement\\(${QUOTE}(${ELEMENT})${QUOTE}`);
  const defined = new Set(all(source, `define\\(${QUOTE}([a-z0-9-]+)${QUOTE}`));
  const plain = all(source, `var\\((--[\\w-]+)\\)`);
  return {
    elements: [...new Set([...tags, ...created])]
      .filter((name) => !defined.has(name) && !isGuarded(source, name))
      .sort(),
    commands: all(source, `type:\\s*${QUOTE}([a-z_]+(?:/[a-z_]+)+)${QUOTE}`),
    services: all(
      source,
      `callService\\(\\s*${QUOTE}([a-z_]+)${QUOTE}\\s*,\\s*${QUOTE}([a-z_]+)${QUOTE}`,
    ),
    members: all(source, `${HASS}\\.([a-zA-Z_]\\w*)`).filter(
      (member) => !isOptionalMember(source, member),
    ),
    variables: plain,
    names: all(source, `\\.([a-zA-Z_]\\w{3,})\\b`),
  };
}

const FRONTEND = "hass_frontend/frontend_latest";

function frontendFolder(environment: string): string {
  const python = readdirSync(join(environment, "lib")).find((name) => name.startsWith("python"));
  if (!python) throw new Error(`${environment} is no Python environment`);
  return join(environment, "lib", python, "site-packages", FRONTEND);
}

/** The elements that a frontend defines anywhere, also those it loads only when they are needed. */
export function elementsOf(environment: string): Set<string> {
  const folder = frontendFolder(environment);
  const names = new Set<string>();
  // A decorator, as `[(0,s.EM)("ha-icon")]` or `[n.E("ha-icon")]`, or a plain definition.
  const definition =
    /(?:\[(?:\(0,)?[\w$.]+\)?\(|customElements\.define\()["'`]([a-z][a-z0-9]*-[a-z0-9-]+)["'`]/g;
  for (const file of readdirSync(folder).filter((name) => name.endsWith(".js"))) {
    for (const [, name] of readFileSync(join(folder, file), "utf8").matchAll(definition))
      names.add(name!);
  }
  return names;
}
