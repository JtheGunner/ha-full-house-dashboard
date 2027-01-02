import type { Item, Look } from "./probe.ts";
import type { Effects } from "./recording.ts";

/** A call of a service, as Home Assistant announces it to everybody who listens. */
export interface ServiceCall {
  domain: string;
  service: string;
  service_data: Record<string, unknown>;
}

const PROPERTIES = ["text", "colour", "background", "visible", "box"] as const;
type Property = (typeof PROPERTIES)[number];

const same = (before: Item, after: Item, property: Property): boolean =>
  String(before[property]) === String(after[property]);

const byPath = (look: Look): Map<string, Item> =>
  new Map(look.items.map((item) => [item.path, item]));

/** What differs between two looks at the same page, as `path property`. */
export function changesOf(before: Look, after: Look): string[] {
  const old = byPath(before);
  const changes: string[] = [];
  for (const item of after.items) {
    const was = old.get(item.path);
    old.delete(item.path);
    if (!was) changes.push(`${item.path} visible`);
    else
      for (const property of PROPERTIES)
        if (!same(was, item, property)) changes.push(`${item.path} ${property}`);
  }
  for (const path of old.keys()) changes.push(`${path} visible`);
  return changes;
}

/** Which services were called, on what and with which settings; the values may differ a little. */
function describeCall({ domain, service, service_data: data }: ServiceCall): string {
  const { entity_id: target, ...settings } = data;
  const names = Object.entries(settings).map(([name, value]) =>
    value === null || value === undefined ? `${name} (empty)` : name,
  );
  const on = [target ?? []].flat().join(", ");
  return [
    "calls",
    `${domain}.${service}`,
    on,
    names.length ? `with ${names.sort().join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

const WORDS: Partial<Record<Property, string>> = {
  text: "changes a text",
  colour: "changes a colour",
  background: "changes a colour",
  visible: "shows or hides something",
};

/** The menu at the side, which some cards open and close. */
export const hasSidebar = ({ around }: Look): boolean => around.includes("ha-sidebar");

/** What a step led to, in words that are the same in every build that does the same. */
export function effectsOf(
  before: Look,
  after: Look,
  calls: ServiceCall[],
  unsteady: ReadonlySet<string> = new Set(),
): Effects {
  const effects: string[] = [];
  const counts = new Map<string, number>();
  for (const call of calls) {
    const text = describeCall(call);
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  for (const [text, count] of counts) effects.push(count > 1 ? `${text} (${count} times)` : text);
  if (after.path !== before.path) effects.push(`goes to ${after.path}`);
  if (after.dialog && !before.dialog) effects.push("opens a dialog");
  if (after.path === before.path && hasSidebar(after) !== hasSidebar(before))
    effects.push("opens or closes the menu of Home Assistant");
  if (after.menus > before.menus) effects.push("opens a menu");
  // Behind a dialog or on another page nothing of the subject can be compared.
  if (after.path === before.path)
    for (const change of changesOf(before, after)) {
      if (unsteady.has(change)) continue;
      const word = WORDS[change.slice(change.lastIndexOf(" ") + 1) as Property];
      if (word) effects.push(word);
    }
  return [...new Set(effects)].sort();
}
