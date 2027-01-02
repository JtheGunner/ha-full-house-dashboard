import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { discoveryOf } from "@src/core/discovery/discovery";
import { canSwitch } from "@src/core/features";
import { buildHome } from "@src/core/home-model";
import type { HomeAssistant } from "@src/core/types";
import type { FullHousePopup } from "@src/popup/popup";
import type { TestDevice } from "./devices.ts";

export interface Call {
  service: string;
  data: Record<string, unknown>;
  /** The entity whose popup sent it. */
  from: string;
}

/** What the popup of an entity offers. */
export interface PopupReport {
  controls: string[];
  /** The captions, buttons and lists of these controls. */
  labels: string[];
  hasSwitch: boolean;
  /** What else it lists of the device. */
  lists: string[];
  /** What it lists after one more tap, on "Show all". */
  rest: string[];
  calls: Call[];
  error?: string;
}

export interface DeviceReport {
  id: string;
  /** By entity, where the dashboard shows it. One without a place is missing. */
  places: Record<string, string[]>;
  popups: Record<string, PopupReport>;
  doubts: { entity: string; question: string }[];
  error?: string;
}

/** For check_calls.py: also the popups of entities without a place, and the ends of each scale. */
const EVERY_POPUP = process.env.COVERAGE_EVERY_POPUP === "1";

const ROOM = "room";
const ROOM_LISTS = ["climates", "covers", "media", "devices", "presence", "openings"];

const fixtureOf = (device: TestDevice): FixtureEntity[] =>
  device.entities
    .filter(({ disabled }) => !disabled)
    .map(({ id, platform, key, name, category, hidden, state, attributes }) => ({
      id,
      platform,
      key,
      name,
      category,
      hidden,
      state,
      attributes,
      area: ROOM,
      device: "device",
      deviceName: device.name,
      service: device.isService,
      changed: new Date().toISOString(),
      updated: new Date().toISOString(),
    }));

/** The device alone in a room, with a lamp, so that the area counts as a room. */
export const homeWith = (device: TestDevice): HomeAssistant =>
  fixtureHass({ [ROOM]: "Room" }, [
    {
      id: "light.anchor_lamp",
      state: "on",
      area: ROOM,
      device: "anchor",
      attributes: { friendly_name: "Anchor lamp", supported_color_modes: ["onoff"] },
    },
    ...fixtureOf(device),
  ]);

interface DatedSource {
  entities: string[];
}

const CONFIG = { type: "custom:full-house" as const };

export function placesOf(hass: HomeAssistant): Pick<DeviceReport, "places" | "doubts"> {
  const home = buildHome(hass, CONFIG);
  const discovery = discoveryOf(hass, CONFIG, home);
  const places: Record<string, string[]> = {};
  const add = (place: string, ids: (string | undefined)[]): void => {
    for (const id of ids) {
      if (!id || id === "light.anchor_lamp") continue;
      const list = (places[id] ??= []);
      if (!list.includes(place)) list.push(place);
    }
  };
  for (const room of home.rooms) {
    add("room:lights", [...room.lights, ...Object.values(room.lightMembers).flat()]);
    const lists = room as unknown as Record<string, unknown>;
    // Lists that a later version adds count as well.
    for (const [name, list] of Object.entries(lists))
      if (Array.isArray(list) && name !== "lights") add(`room:${name}`, list as string[]);
    for (const name of ROOM_LISTS) if (!(name in lists)) throw new Error(`No ${name} in a room`);
    add("room:temperature", [room.temperature]);
    add("room:humidity", [room.humidity]);
  }
  const { readings = {} } = home as unknown as { readings?: Record<string, string[]> };
  add("room:readings", Object.values(readings).flat());
  add("weather", [home.weather]);
  add("battery", home.batteries);
  add("danger", home.problems);
  for (const item of discovery.items.household) add(`household:${item.ability}`, item.entities);
  for (const item of discovery.items.security) add(`security:${item.ability}`, item.entities);
  const { today, people, unassigned } = discovery.layout;
  // An older version has neither dates nor companions. The dates of the test devices are long over,
  // so this counts what stands there while they are current: of departures only the next one.
  const { collections = [], departures = [] } = (today ?? {}) as Record<string, DatedSource[]>;
  const { companions = [] } = discovery.layout as { companions?: string[] };
  add("today", [
    ...(today?.calendars ?? []),
    ...(today?.lists ?? []),
    ...collections.flatMap(({ entities }) => entities),
    ...departures.map(({ entities }) => entities[0]),
  ]);
  add("people", [...people, ...companions]);
  add("unassigned", unassigned.entities);
  const onPages = pageEntitiesOf(discovery, hass);
  for (const field of discovery.fields.fields) {
    // Of what has a page, only its lines are seen; a question is about everything.
    const isOnPage = ["clear", "accepted"].includes(field.status) && onPages.has(field.name);
    for (const source of field.sources)
      add(
        `field:${field.name}:${field.status}`,
        isOnPage
          ? onPages.get(field.name)!
          : [...source.values.flatMap(({ entities }) => entities), ...source.faults],
      );
  }
  for (const source of discovery.fields.candidates)
    add(
      "candidate",
      source.values.flatMap(({ entities }) => entities),
    );
  return {
    places,
    doubts: discovery.doubts.map(({ entity, question }) => ({ entity, question })),
  };
}

/** What the lines of the pages have, by field. Loose, because an older version has less of it. */
interface PageItems {
  development: {
    projects: Record<string, unknown>[];
    accounts: Record<string, unknown>[];
    others: string[];
  };
  technology: {
    servers: Record<"cpu" | "memory" | "status" | "running", string | undefined>[];
    services: string[];
    storages: { id: string; free?: string; isListed: boolean }[];
    lines: Record<string, unknown>[];
    keepers?: { headline?: string[]; entities: string[] }[];
    faults: { id: string; fault: string }[];
    others: string[];
  };
  notes?: { field: string; headline: string[]; warnings: string[] }[];
}

/**
 * What a page says of each field on its lines, not what it only reads for them and not what a tap
 * opens. A device counts also where it alone is too little for a page of its own.
 */
function pageEntitiesOf(
  { fieldItems }: { fieldItems: unknown },
  hass: HomeAssistant,
): Map<string, (string | undefined)[]> {
  const { development, technology, notes } = fieldItems as PageItems;
  const { projects, accounts } = development;
  const idIn = (value: unknown): string[] =>
    (Array.isArray(value) ? value : [value]).flatMap((item) =>
      typeof item === "string" ? item : ((item as { id?: string } | undefined)?.id ?? []),
    );
  const named = (items: Record<string, unknown>[], names: string[]): string[] =>
    items.flatMap((item) => names.flatMap((name) => idIn(item[name])));
  const isActive = ({ id, fault }: { id: string; fault: string }): boolean =>
    hass.states[id]?.state === fault;
  const pages = new Map<string, (string | undefined)[]>([
    [
      "development",
      [
        ...named(projects, ["commits", "solved", "open", "critical", "pulls", "builds", "active"]),
        ...named(accounts, ["commits", "solved"]),
        ...development.others,
      ],
    ],
    [
      "technology",
      [
        ...technology.servers.flatMap(({ cpu, memory }) => [cpu, memory]),
        ...technology.services,
        ...technology.storages
          .filter(({ isListed }) => isListed)
          .flatMap(({ id, free }) => [id, free]),
        ...named(technology.lines, ["down", "up", "latency", "others", "unclear"]),
        ...(technology.keepers ?? []).flatMap(({ headline, entities }) => headline ?? entities),
        ...technology.faults.filter(isActive).map(({ id }) => id),
        ...technology.others,
      ],
    ],
  ]);
  if (notes)
    for (const field of ["energy", "environment", "media"])
      pages.set(
        field,
        notes
          .filter((note) => note.field === field)
          .flatMap(({ headline, warnings }) => [
            ...headline,
            ...warnings.filter((id) => isActive({ id, fault: "on" })),
          ]),
      );
  return pages;
}

const CONTROLS = /^fh-.*-controls$/;
const PASSIVE = new Set(["fh-embedded-card", "fh-entity-card"]);

/** All elements inside, through every shadow root, but not into cards, which have their own. */
function* within(root: ParentNode): Generator<Element> {
  for (const element of root.querySelectorAll("*")) {
    yield element;
    if (element.shadowRoot && !PASSIVE.has(element.localName)) yield* within(element.shadowRoot);
  }
}

const settle = async (root: ParentNode): Promise<void> => {
  for (let round = 0; round < 3; round++)
    for (const element of within(root))
      await (element as Element & { updateComplete?: Promise<unknown> }).updateComplete;
};

const labelOf = (element: Element): string =>
  (
    element.getAttribute("aria-label") ??
    element.getAttribute("label") ??
    (element as { label?: string }).label ??
    element.textContent ??
    ""
  )
    .replace(/\s+/g, " ")
    .trim();

/** Opens the popup of an entity and presses, moves and picks everything that its controls have. */
export async function popupOf(hass: HomeAssistant, entityId: string): Promise<PopupReport> {
  const calls: Call[] = [];
  const own: HomeAssistant = {
    ...hass,
    callService: async (domain: string, service: string, data?: Record<string, unknown>) => {
      calls.push({ service: `${domain}.${service}`, data: data ?? {}, from: entityId });
      return undefined;
    },
  } as HomeAssistant;
  const popup = document.createElement("fh-popup") as FullHousePopup;
  document.body.append(popup);
  try {
    popup.hass = own;
    popup.open(CONFIG, { entityId });
    await popup.updateComplete;
    const root = popup.shadowRoot!;
    await settle(root);
    const lists = listedIn(root, entityId);
    const all = root.querySelector<HTMLElement>("button.all");
    all?.click();
    await settle(root);
    const rest = listedIn(root, entityId).filter((id) => !lists.includes(id));
    all?.click();
    await settle(root);
    const panels = [...within(root)].filter(
      (element) => CONTROLS.test(element.localName) && !element.hasAttribute("hidden"),
    );
    const toggle = root.querySelector("header fh-switch");
    const labels: string[] = [];
    const operate = async (element: Element): Promise<void> => {
      const { localName } = element;
      if ((element as { disabled?: boolean }).disabled) return;
      if (localName === "button") {
        const before = calls.length;
        (element as HTMLElement).click();
        await settle(root);
        // What asks first needs a second press.
        if (calls.length === before && element.isConnected) (element as HTMLElement).click();
      } else if (localName === "fh-slider") {
        const { min = 0, max = 100 } = element as Element & { min?: number; max?: number };
        const value = Math.round(min + (max - min) / 2);
        for (const next of EVERY_POPUP ? [value, min, max] : [value])
          element.dispatchEvent(new CustomEvent("fh-change", { detail: { value: next } }));
      } else if (localName === "fh-dial") {
        const {
          value = 20,
          min = value,
          max = value,
        } = element as Element & { value?: number; min?: number; max?: number };
        for (const next of EVERY_POPUP ? [value, min, max] : [value])
          element.dispatchEvent(new CustomEvent("fh-change", { detail: { value: next } }));
      } else if (localName === "fh-switch") {
        element.dispatchEvent(new CustomEvent("fh-toggle", { detail: { on: true } }));
        element.dispatchEvent(new CustomEvent("fh-toggle", { detail: { on: false } }));
      } else if (localName === "select") {
        const select = element as HTMLSelectElement;
        const others = [...select.options].filter(({ value }) => value && value !== select.value);
        const chosen = EVERY_POPUP ? [others[0], others.at(-1)] : [others[0]];
        for (const option of chosen) {
          if (!option) return;
          select.value = option.value;
          select.dispatchEvent(new Event("change"));
        }
      } else if (localName === "input") {
        if (EVERY_POPUP) typeInto(element as HTMLInputElement);
        element.dispatchEvent(new Event("change"));
      }
      await settle(root);
    };
    const targets = panels.flatMap((panel) =>
      [...within(panel.shadowRoot!)].filter(
        (element) =>
          ["button", "select", "input", "fh-slider", "fh-dial", "fh-switch"].includes(
            element.localName,
          ) && !isPartOfControl(element),
      ),
    );
    for (const target of targets) labels.push(labelOf(target));
    const isOff = (element: Element): boolean => !!(element as { disabled?: boolean }).disabled;
    const waiting = targets.filter(isOff);
    for (const target of targets) if (target.isConnected) await operate(target);
    // What waited for a code can be pressed now.
    if (EVERY_POPUP) for (const target of waiting) if (target.isConnected) await operate(target);
    if (toggle) {
      const { checked = false } = toggle as Element & { checked?: boolean };
      const press = (on: boolean): boolean =>
        toggle.dispatchEvent(new CustomEvent("fh-toggle", { detail: { on } }));
      press(!checked);
      // The other way counts only if the device has a switch in its other state as well.
      const state = hass.states[entityId]!;
      if (canSwitch({ ...state, state: checked ? "off" : "on" })) press(checked);
    }
    return {
      controls: panels.map(({ localName }) => localName),
      labels: [...new Set(labels.filter(Boolean))],
      hasSwitch: toggle !== null,
      lists,
      rest,
      calls: unique(calls),
    };
  } finally {
    popup.remove();
  }
}

/** Something else than the field has, as a person would type it. */
function typeInto(field: HTMLInputElement): void {
  const typed: Record<string, string> = {
    number: field.max || "1",
    date: "2027-01-15",
    time: "12:30",
    "datetime-local": "2027-01-15T12:30",
  };
  field.value = typed[field.type] ?? "1234";
  field.dispatchEvent(new Event("input"));
}

/** Sliders and dials have buttons of their own, which do the same. */
const isPartOfControl = (element: Element): boolean => {
  const host = (element.getRootNode() as ShadowRoot).host?.localName;
  return host === "fh-slider" || host === "fh-dial" || host === "fh-switch";
};

function listedIn(root: ShadowRoot, entityId: string): string[] {
  const ids = [...root.querySelectorAll("fh-embedded-card, fh-entity-card")].flatMap((card) => {
    const { config } = card as Element & {
      config?: { type?: string; entity?: string; entities?: (string | { entity: string })[] };
    };
    if (config?.type === "history-graph") return [];
    const all = [...(config?.entities ?? []), ...(config?.entity ? [config.entity] : [])];
    return all.map((item) => (typeof item === "string" ? item : item.entity));
  });
  const keys = [...root.querySelectorAll("fh-key-controls")].flatMap(
    (pad) => (pad as Element & { keys?: string[] }).keys ?? [],
  );
  return [...new Set([...ids, ...keys])].filter((id) => id !== entityId);
}

function unique(calls: Call[]): Call[] {
  const known = new Set<string>();
  return calls.filter((call) => {
    const key = JSON.stringify(call);
    return known.has(key) ? false : known.add(key);
  });
}

const everyEntity = ({ entities }: TestDevice): string[] =>
  entities.filter(({ disabled }) => !disabled).map(({ id }) => id);

/** Everything that is measured on one device. */
export async function reportOf(device: TestDevice): Promise<DeviceReport> {
  const report: DeviceReport = { id: device.id, places: {}, popups: {}, doubts: [] };
  try {
    const hass = homeWith(device);
    Object.assign(report, placesOf(hass));
    for (const entityId of EVERY_POPUP ? everyEntity(device) : Object.keys(report.places)) {
      if (!EVERY_POPUP && report.places[entityId]!.every((place) => place === "battery")) continue;
      try {
        report.popups[entityId] = await popupOf(hass, entityId);
      } catch (error) {
        const none = { controls: [], labels: [], hasSwitch: false, lists: [], rest: [], calls: [] };
        report.popups[entityId] = { ...none, error: String(error) };
      }
    }
  } catch (error) {
    report.error = String(error);
  }
  return report;
}
