import {
  BUILT_IN_SECTIONS,
  beforeHistory,
  resolvePopup,
  type BuiltInSection,
  type PopupConfig,
  type PopupsConfig,
  type PopupSection,
} from "./config";
import { domainOf } from "./state";

/** Whether a change applies to one device or to all devices of its kind. */
export type EditScope = "entities" | "domains";

export interface DraftItem {
  /** Stays the same while the list is sorted. */
  key: number;
  section: PopupSection;
  isVisible: boolean;
  /** Its code is being typed and not valid yet; `section` is the last valid content. */
  isInvalid?: boolean;
}

/** What the popup shows for this scope right now. */
export function currentSections(
  entityId: string,
  popups: PopupsConfig | undefined,
  scope: EditScope,
): PopupSection[] {
  return resolvePopup(entityId, scope === "entities" ? popups : { domains: popups?.domains })
    .sections;
}

/** What the popup would show for this scope without a change of its own. */
export function inheritedSections(
  entityId: string,
  popups: PopupsConfig | undefined,
  scope: EditScope,
): PopupSection[] {
  return resolvePopup(entityId, scope === "entities" ? { domains: popups?.domains } : undefined)
    .sections;
}

/**
 * The sections as an editable list; automatic ones that are not shown follow as hidden, but above
 * the history where that comes last, so that it stays there when they are shown again.
 */
export function draftOf(sections: PopupSection[], available: BuiltInSection[]): DraftItem[] {
  const shown = onlyAvailable(sections, available);
  const hidden = available.filter((section) => !shown.includes(section));
  return beforeHistory(
    shown.map((section) => ({ section, isVisible: true })),
    hidden.map((section) => ({ section, isVisible: false })),
    ({ section }) => section,
  ).map((item, key) => ({ key, ...item }));
}

export const visibleSections = (items: DraftItem[]): PopupSection[] =>
  items.filter(({ isVisible }) => isVisible).map(({ section }) => section);

/** The list with one item moved to another place. */
export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const target = Math.min(items.length - 1, Math.max(0, to));
  const rest = items.filter((_, index) => index !== from);
  return [...rest.slice(0, target), items[from]!, ...rest.slice(target)];
}

/** An entry without content is `null` in YAML. */
const hasOwnSections = (popup: PopupConfig | null | undefined): boolean =>
  popup?.sections !== undefined || popup?.add !== undefined;

/** How many other devices of the same kind keep content of their own. */
export function otherOwnPopups(entityId: string, popups: PopupsConfig | undefined): number {
  return Object.entries(popups?.entities ?? {}).filter(
    ([id, popup]) =>
      id !== entityId && domainOf(id) === domainOf(entityId) && hasOwnSections(popup),
  ).length;
}

/**
 * The popup configuration with new sections for one device or its kind. Only what differs from
 * the automatic content is kept; titles and icons stay as they are. `complete` adds what the popup
 * shows although it was not saved.
 */
export function applySections(
  popups: PopupsConfig | undefined,
  entityId: string,
  scope: EditScope,
  sections: PopupSection[],
  available: BuiltInSection[],
  complete: (sections: PopupSection[]) => PopupSection[] = (list) => list,
): PopupsConfig | undefined {
  const domain = domainOf(entityId);
  const shown = (list: PopupSection[]): PopupSection[] => onlyAvailable(complete(list), available);
  const isUnchanged = same(shown(sections), shown(inheritedSections(entityId, popups, scope)));
  const change: PopupConfig = isUnchanged ? {} : { sections };
  const entities = { ...popups?.entities };
  const domains = { ...popups?.domains };
  // Also when a whole kind is changed: this device should show what was just set for all.
  entities[entityId] = withoutSections(entities[entityId]);
  if (scope === "domains") {
    domains[domain] = { ...withoutSections(domains[domain]), ...change };
    // Other devices with own content keep all of it, also what they had from the kind.
    for (const [id, popup] of Object.entries(entities)) {
      if (domainOf(id) !== domain || !hasOwnSections(popup)) continue;
      const before = resolvePopup(id, popups).sections;
      if (!same(before, resolvePopup(id, { domains, entities }).sections))
        entities[id] = { ...withoutSections(popup), sections: before };
    }
  } else {
    // An own `sections` does not replace what `add` of the kind appends.
    const needsNoAdd = !isUnchanged && (domains[domain]?.add?.length ?? 0) > 0;
    entities[entityId] = { ...entities[entityId], ...change, ...(needsNoAdd && { add: [] }) };
  }
  return withoutEmpty({ domains: withoutEmpty(domains), entities: withoutEmpty(entities) });
}

/** The automatic sections that can show something for a kind of device. */
export function availableSections(
  entityId: string,
  hasControls: boolean,
  hasUpkeep = false,
): BuiltInSection[] {
  return BUILT_IN_SECTIONS.filter(
    (section) =>
      (section !== "controls" || hasControls) &&
      (section !== "members" || domainOf(entityId) === "light") &&
      (section !== "upkeep" || hasUpkeep || ["vacuum", "fan"].includes(domainOf(entityId))),
  );
}

/** Without the automatic sections that never show anything for this kind of device. */
const onlyAvailable = (sections: PopupSection[], available: BuiltInSection[]): PopupSection[] =>
  sections.filter((section) => typeof section !== "string" || available.includes(section));

function withoutSections(popup: PopupConfig | undefined): PopupConfig {
  const rest = { ...popup };
  delete rest.sections;
  delete rest.add;
  return rest;
}

function withoutEmpty<T extends object>(value: T): T | undefined {
  const entries = Object.entries(value).filter(
    ([, item]) => Object.keys((item as object | null | undefined) ?? {}).length > 0,
  );
  return entries.length === 0 ? undefined : (Object.fromEntries(entries) as T);
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
