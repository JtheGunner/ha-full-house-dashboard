import { blocksOf, readPython, type Value } from "./python-repr.ts";

type Record_ = { [key: string]: Value };

/** An entity as Home Assistant's tests know it: what the registry and what the state says. */
export interface TestEntity {
  id: string;
  platform: string;
  key?: string;
  name?: string;
  category?: "config" | "diagnostic";
  hidden?: true;
  disabled?: true;
  state: string;
  attributes: Record_;
}

/** A device of a test, or what most likely was one. */
export interface TestDevice {
  id: string;
  integration: string;
  /** What the test calls it, such as the model of a fixture. */
  model?: string;
  name: string;
  isService: boolean;
  entities: TestEntity[];
}

interface Sample {
  id: string;
  /** What is in the brackets of the test, without the entity. */
  params: string;
  entry?: Record_;
  state?: Record_;
}

export interface Statistics {
  blocks: number;
  unread: number;
  entities: number;
}

const SNAPSHOT = /^\s*(EntityRegistryEntrySnapshot|StateSnapshot|DeviceRegistryEntrySnapshot)\b/;

const isRecord = (value: Value | undefined): value is Record_ =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const textOf = (value: Value | undefined): string | undefined =>
  typeof value === "string" && !value.startsWith("<") ? value : undefined;
const slugOf = (text: string): string =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

/** The parameters of a test without the entity and the platform, which differ for one device. */
function paramsOf(name: string, entity: string): string {
  const start = name.indexOf("[");
  if (start < 0) return "";
  return name
    .slice(start)
    .replaceAll(entity, "")
    .replace(/(Platform\.\w+|<Platform[^>]*>|platforms?\d*|entity_ids\d*|:entity-registry)/g, "")
    .replace(/-(entry|state|registry|entity_entry)(?=\]|$)/g, "")
    .split(/[[\]]+/)
    .map((part) => part.replace(/^[-_]+|[-_]+$/g, ""))
    .filter((part) => part && !/^\.\d+$/.test(part))
    .join("-");
}

/**
 * The devices of an integration, from its snapshots. They hide the ids of the devices, so what has
 * the same parameters and a name that starts alike belongs together.
 */
export function devicesOf(
  integration: string,
  files: { path: string; text: string }[],
  services: ReadonlySet<string>,
): { devices: TestDevice[]; statistics: Statistics } {
  const samples = new Map<string, Sample>();
  const services_ = new Set<string>();
  const statistics: Statistics = { blocks: 0, unread: 0, entities: 0 };
  for (const { text } of files)
    for (const block of blocksOf(text)) {
      if (!SNAPSHOT.test(block.text)) continue;
      statistics.blocks++;
      let read;
      try {
        read = readPython(block.text);
      } catch {
        statistics.unread++;
        continue;
      }
      if (!isRecord(read.value)) continue;
      const { type, value } = read;
      if (type === "DeviceRegistryEntrySnapshot") {
        if (value.entry_type === "service") services_.add(slugOf(textOf(value.name) ?? ""));
        continue;
      }
      const id = textOf(value.entity_id);
      if (!id) continue;
      const params = paramsOf(block.name, id);
      const key = `${params}|${id}`;
      const sample = samples.get(key) ?? { id, params };
      samples.set(key, sample);
      if (type === "StateSnapshot") sample.state ??= value;
      else sample.entry ??= value;
    }
  // An entity that only a state tells belongs to the test that has its entry.
  const entries = [...samples.values()].filter(({ entry }) => entry);
  const registered = new Set(entries.map(({ id }) => id));
  for (const sample of samples.values())
    if (!sample.entry && !registered.has(sample.id)) {
      // Some tests compare states only; then the registry has nothing to add.
      sample.entry = { entity_id: sample.id, platform: integration };
      entries.push(sample);
      registered.add(sample.id);
    }
  const states = new Map([...samples.values()].map((sample) => [sample.id, sample.state]));
  const groups = new Map<string, { sample: Sample; prefix: string }[]>();
  for (const sample of entries) {
    sample.state ??= states.get(sample.id);
    statistics.entities++;
    const prefix = prefixOf(sample);
    const key = `${sample.params}|${textOf(sample.entry!.device_id) ?? ""}`;
    groups.set(key, [...(groups.get(key) ?? []), { sample, prefix }]);
  }
  const devices: TestDevice[] = [];
  for (const [key, members] of groups) {
    const model = key.split("|")[0]!;
    // A service has no devices that one could tell apart by their names.
    const isOne = !key.endsWith("|") || services.has(integration);
    for (const [name, list] of byPrefix(members, isOne)) {
      const isService =
        services.has(integration) || [...services_].some((service) => service && service === name);
      devices.push({
        id: [integration, model, name].filter(Boolean).join("/"),
        integration,
        ...(model && { model }),
        name: nameOf(list, name),
        isService,
        entities: list.map(entityOf),
      });
    }
  }
  return { devices: withUniqueIds(joined(devices)), statistics };
}

/**
 * Tests with other parameters may tell another part of the same device, or the same part in another
 * state. The former are one device, of the latter the first counts; only a model that a test names
 * with several entities stands for a device of its own.
 */
function joined(devices: TestDevice[]): TestDevice[] {
  const result: TestDevice[] = [];
  const known = new Map<string, TestDevice[]>();
  /** What one test tells apart stays apart. */
  const testOf = ({ id }: TestDevice): string => id.slice(0, id.lastIndexOf("/"));
  for (const device of devices) {
    const key = `${device.integration}/${device.name}`;
    const others = known.get(key) ?? [];
    known.set(key, others);
    const ids = new Set(device.entities.map(({ id }) => id));
    const isPartOf = (other: TestDevice): boolean =>
      (testOf(other) !== testOf(device) && other.entities.every(({ id }) => !ids.has(id))) ||
      (sameKinds(other, device) && device.entities.length === other.entities.length) ||
      (device.entities.length <= 2 &&
        [...ids].every((id) => other.entities.some((e) => e.id === id)));
    const other = others.find(isPartOf);
    if (!other) {
      const own = { ...device, entities: [...device.entities] };
      others.push(own);
      result.push(own);
      continue;
    }
    other.entities.push(
      ...device.entities.filter(({ id }) => other.entities.every((entity) => entity.id !== id)),
    );
  }
  return result;
}

/** Whether two devices have the same entities, so that only their states differ. */
function sameKinds(a: TestDevice, b: TestDevice): boolean {
  const kindsOf = ({ entities }: TestDevice): string =>
    entities
      .map(({ id, key, attributes }) => `${id} ${key} ${String(attributes.device_class)}`)
      .sort()
      .join();
  return kindsOf(a) === kindsOf(b);
}

/** What the id of an entity has in front of its own name: the name of the device. */
function prefixOf({ id, entry, state }: Sample): string {
  const object = id.split(".")[1]!;
  const attributes = state?.attributes;
  const friendly = isRecord(attributes) ? textOf(attributes.friendly_name) : undefined;
  const own = textOf(entry!.original_name);
  if (entry!.has_entity_name === true) {
    if (!own) return object.replace(/_\d+$/, "");
    const slug = slugOf(own);
    const bare = object.replace(/_\d+$/, "");
    for (const whole of [object, bare])
      if (whole.endsWith(`_${slug}`)) return whole.slice(0, -slug.length - 1);
    if (friendly?.endsWith(own)) return slugOf(friendly.slice(0, -own.length)) || object;
  }
  return object;
}

/** Joins the prefixes that are the start of each other, the shortest being the device. */
function byPrefix(
  members: { sample: Sample; prefix: string }[],
  isOne: boolean,
): Map<string, Sample[]> {
  const isNamed = ({ sample }: { sample: Sample }): boolean =>
    sample.entry!.has_entity_name === true;
  const known = [...new Set(members.filter(isNamed).map(({ prefix }) => prefix))].sort(
    (a, b) => a.length - b.length,
  );
  const result = new Map<string, Sample[]>();
  const add = (key: string, sample: Sample): void => {
    const list = result.get(key) ?? [];
    if (!list.some(({ id }) => id === sample.id)) result.set(key, [...list, sample]);
  };
  const loose = members.filter((member) => !isNamed(member));
  for (const member of members)
    if (isNamed(member)) add(isOne ? known[0]! : member.prefix, member.sample);
  // The names of old integrations hold that of the device: what shares its first words is one.
  const commons = commonStarts(loose.map(({ prefix }) => prefix));
  for (const { sample, prefix } of loose) {
    const start =
      known.find((name) => prefix === name || prefix.startsWith(`${name}_`)) ??
      (isOne ? (known[0] ?? commons.values().next().value!) : commons.get(prefix)!);
    add(start, sample);
  }
  return result;
}

/** For each name the longest start of whole words that it shares with another. */
function commonStarts(names: string[]): Map<string, string> {
  const counts = new Map<string, Set<string>>();
  const startsOf = (name: string): string[] => {
    const words = name.split("_");
    return words.map((_, index) => words.slice(0, index + 1).join("_"));
  };
  for (const name of new Set(names))
    for (const start of startsOf(name))
      counts.set(start, (counts.get(start) ?? new Set()).add(name));
  return new Map(
    names.map((name) => {
      const shared = startsOf(name).filter((start) => counts.get(start)!.size > 1);
      if (shared.length === 0) return [name, name];
      // The start with the most members, and of those the longest, is the device.
      const most = counts.get(shared[0]!)!.size;
      return [name, shared.filter((start) => counts.get(start)!.size === most).at(-1)!];
    }),
  );
}

function nameOf(samples: Sample[], fallback: string): string {
  for (const { entry, state } of samples) {
    const attributes = state?.attributes;
    const friendly = isRecord(attributes) ? textOf(attributes.friendly_name) : undefined;
    const own = textOf(entry!.original_name);
    if (!friendly || entry!.has_entity_name !== true) continue;
    if (!own) return friendly;
    if (friendly.endsWith(` ${own}`)) return friendly.slice(0, -own.length - 1);
  }
  return fallback.replaceAll("_", " ");
}

function entityOf({ id, entry, state }: Sample): TestEntity {
  const category = textOf(entry!.entity_category);
  const attributes = isRecord(state?.attributes) ? { ...state.attributes } : {};
  // Without a state, the registry still knows what the entity is.
  attributes.supported_features ??= entry!.supported_features ?? 0;
  const capabilities = entry!.capabilities;
  if (isRecord(capabilities))
    for (const [name, value] of Object.entries(capabilities)) attributes[name] ??= value;
  const deviceClass = textOf(entry!.device_class) ?? textOf(entry!.original_device_class);
  if (deviceClass) attributes.device_class ??= deviceClass;
  const unit = textOf(entry!.unit_of_measurement);
  if (unit) attributes.unit_of_measurement ??= unit;
  const key = textOf(entry!.translation_key);
  const name = textOf(entry!.original_name);
  return {
    id,
    platform: textOf(entry!.platform) ?? "",
    ...(key && { key }),
    ...(name && { name }),
    ...((category === "config" || category === "diagnostic") && { category }),
    ...(entry!.hidden_by && { hidden: true as const }),
    ...(entry!.disabled_by && { disabled: true as const }),
    state: textOf(state?.state) ?? "unknown",
    attributes,
  };
}

function withUniqueIds(devices: TestDevice[]): TestDevice[] {
  const counts = new Map<string, number>();
  return devices.map((device) => {
    const count = (counts.get(device.id) ?? 0) + 1;
    counts.set(device.id, count);
    return count === 1 ? device : { ...device, id: `${device.id}#${count}` };
  });
}
