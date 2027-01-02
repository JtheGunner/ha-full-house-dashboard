/**
 * Devices and services that only keep other technology going: a router, a switch of the network, a
 * filter for its addresses, a watched address, a computer that tells little, the backup. Told by
 * what they measure and by the words of their keys, never by a name or an integration.
 */
import type { Fact, Thing } from "./inventory";
import { isDataRate } from "./meanings";

export type TechnicalKind = "network" | "computer" | "files" | "backup";

export interface Technical {
  kind: TechnicalKind;
  /** What it says and what one operates of it, the most important first. */
  entities: string[];
}

/** What a device of everyday life has; its network is only a part of it. */
const EVERYDAY_DOMAINS = [
  ...["light", "climate", "cover", "media_player", "vacuum", "lawn_mower", "fan", "humidifier"],
  ...["water_heater", "valve", "lock", "camera", "siren", "alarm_control_panel", "weather"],
  ...["device_tracker", "person", "plant", "remote", "assist_satellite"],
];
const WIRELESS = ["wifi", "wlan", "ssid"];
const LINES = ["wan", "dsl", "ftth", "internet"];
const FILTERS = ["dns", "firewall", "queries"];
/** What only a device of the network switches or asks for. */
const OPERATED = [...WIRELESS, "poe", "vpn", "wireguard", "upnp", "reconnect", "ether"];
/** What only a device of the network tells of. */
const NETWORK = ["clients", "uplink", "wan", "vlan", "vpn", "wireguard", "dhcp", "nat", "packets"];
/** How long an answer takes, which one reads where the network is watched. */
const ANSWERS = ["ping", "latency", "jitter", "response", "rtt"];
const ROOM_LEFT = ["used", "remaining", "free", "total", "quota"];
/** What could be at most, or what the line itself could do, is not what goes through it. */
const AT_MOST = ["max", "maximum", "peak", "highest", "limit", "link", "phy", "bandwidth", "plc"];
/** What has gone through since ever says nothing about now. */
const COUNTED = ["total", "alltime", "overall", "lifetime", "session"];
/** What a technician looks up once. */
const ODD = [
  "id",
  "rsrq",
  "sinr",
  "rsrp",
  "snr",
  "ip",
  "ipv4",
  "ipv6",
  "mac",
  "fan",
  "gpu",
  "swap",
];
const STATES = ["status", "state", "connection", "connected"];
/** What a device of everyday life measures, whose network is only a part of it. */
const EVERYDAY_CLASSES = [
  ...["energy", "humidity", "carbon_dioxide", "pm25", "gas", "water", "moisture", "ph", "volume"],
  ...["energy_storage", "irradiance", "precipitation", "volume_storage", "illuminance"],
];
/** So many are seen on the page and in the popup. */
const MAX_ENTITIES = 8;

interface Item {
  fact: Fact;
  words: ReadonlySet<string>;
  /** Without a key, the end of the id says what is not worth showing. */
  ending: string;
}

const wordsOf = ({ key }: Fact): ReadonlySet<string> =>
  new Set(key.toLowerCase().replace("wi_fi", "wifi").split("_"));
const hasAny = ({ words }: Item, wanted: string[]): boolean =>
  wanted.some((word) => words.has(word));
const isSensor = ({ fact }: Item): boolean => fact.domain === "sensor";
const isBinary = ({ fact }: Item): boolean => fact.domain === "binary_sensor";
const isMain = ({ fact }: Item): boolean => !fact.category;
const ofClass =
  (deviceClass: string) =>
  ({ fact }: Item): boolean =>
    fact.deviceClass === deviceClass;

/** Undefined for everything that is, or may be, something else. */
export function technicalOf(thing: Pick<Thing, "facts" | "isService">): Technical | undefined {
  const { facts, isService } = thing;
  if (facts.some(isOfEverydayLife)) return undefined;
  const items = facts.map((fact): Item => ({
    fact,
    words: wordsOf(fact),
    ending: fact.key ? "" : (fact.id.split("_").at(-1) ?? ""),
  }));
  const found =
    partOf(items) ??
    networkOf(items, isService) ??
    computerOf(items) ??
    (isService ? (backupOf(items) ?? filesOf(items)) : undefined);
  if (!found) return undefined;
  const ids = found.telling.flat().map(({ fact }) => fact.id);
  return { kind: found.kind, entities: [...new Set(ids)].slice(0, MAX_ENTITIES) };
}

const isOfEverydayLife = ({ domain, deviceClass, unit, options, category }: Fact): boolean =>
  EVERYDAY_DOMAINS.includes(domain) ||
  (domain === "sensor" && !category && EVERYDAY_CLASSES.includes(deviceClass)) ||
  (domain === "sensor" && deviceClass === "battery" && unit === "%") ||
  options.includes("printing");

interface Telling {
  kind: TechnicalKind;
  /** In the order of their importance. */
  telling: Item[][];
}

function networkOf(items: Item[], isService: boolean): Telling | undefined {
  const connections = items.filter((item) => isBinary(item) && ofClass("connectivity")(item));
  const lines = LINES.flatMap((word) => connections.filter((item) => hasAny(item, [word])));
  const rates = items.filter((item) => isSensor(item) && isDataRate(item.fact));
  const operated = items.filter(
    (item) => ["switch", "button"].includes(item.fact.domain) && hasAny(item, OPERATED),
  );
  // A filter on the internet can tell all it does as diagnostics, but any device can name its server.
  const filters = items.filter(
    (item) => isSensor(item) && hasAny(item, FILTERS) && (isMain(item) || item.fact.unit !== ""),
  );
  const told = items.filter(
    (item) =>
      isMain(item) &&
      (isSensor(item) || isBinary(item)) &&
      (hasAny(item, NETWORK) || isIpOfLine(item)),
  );
  const answers = items.filter(
    (item) =>
      isMain(item) && isSensor(item) && TIMES.includes(item.fact.unit) && hasAny(item, ANSWERS),
  );
  // A phone or a plug tells the strength of its own signal once; a modem tells that of its line.
  const signals = items.filter(
    (item) => isMain(item) && isSensor(item) && ofClass("signal_strength")(item),
  );
  // What a service is there to say is whether something else answers.
  const states = items.filter((item) => isMain(item) && isSensor(item) && isUpOrDown(item.fact));
  const watched = isService ? [...connections.filter(isMain), ...states] : [];
  const isNetwork =
    [lines, rates, operated, filters, told, answers, watched].some((list) => list.length > 0) ||
    signals.length > 1;
  if (!isNetwork) return undefined;
  const now = rates.filter((item) => isMain(item) && isNow(item));
  const main = items.filter((item) => isMain(item) && isSensor(item));
  const shares = filters.filter(({ fact }) => fact.unit === "%");
  const switches = items.filter(({ fact }) => fact.domain === "switch");
  const telling = [
    lines,
    connections.filter(isMain),
    // A router has one connection that counts; of several without a word for it, none does.
    connections.length === 1 ? connections : [],
    watched,
    main.filter((item) => item.fact.unit === "" && isNow(item) && hasAny(item, STATES)),
    shares,
    switches.filter(({ fact }) => fact.key === "protection"),
    told.filter((item) => item.words.has("clients")),
    switches.filter((item) => item.words.has("guest")),
    loadsOf(items),
    now,
    operated,
    answers,
    // The share says it better than how many there were.
    shares.length > 0 ? [] : filters,
    switches.filter(isMain),
    main.filter(
      (item) =>
        isNow(item) &&
        !rates.includes(item) &&
        !filters.includes(item) &&
        (!isCounter(item) || item.words.has("usage") || item.ending === "usage"),
    ),
  ];
  // Where it tells nothing else, a limit still says what it is.
  return {
    kind: "network",
    telling: telling.some((list) => list.length > 0) ? telling : [rates, main],
  };
}

const NOT_NOW = [...AT_MOST, ...COUNTED, ...ODD];
const isNow = (item: Item): boolean => !hasAny(item, NOT_NOW) && !NOT_NOW.includes(item.ending);
const isCounter = ({ fact }: Item): boolean =>
  fact.stateClass === "total_increasing" || fact.deviceClass === "data_size";
const isIpOfLine = (item: Item): boolean =>
  item.words.has("ip") && hasAny(item, ["external", "public", "wan"]);
/** How busy it is: the processor, then the memory. */
const loadsOf = (items: Item[]): Item[] =>
  [
    ["cpu", "processor", "load"],
    ["memory", "ram"],
  ].flatMap((words) =>
    items
      .filter(
        (item) =>
          isSensor(item) && item.fact.unit === "%" && hasAny(item, words) && !hasAny(item, ODD),
      )
      .slice(0, 1),
  );

const TIMES = ["ms", "s"];
const isUpOrDown = ({ options }: Fact): boolean =>
  options.includes("up") && options.includes("down");

/** What is kept on the internet, by how much room is left or how many files there are. */
function filesOf(items: Item[]): Telling | undefined {
  // The size of the backup alone is nothing to look at.
  const sizes = items.filter(
    (item) => isSensor(item) && ofClass("data_size")(item) && !hasAny(item, ["backup", "backups"]),
  );
  const isLibrary = items.some((item) => isSensor(item) && item.fact.unit === "files");
  const known = sizes.filter((item) => isLibrary || hasAny(item, ROOM_LEFT));
  const isOfFilm = ["movie", "movies", "episodes", "tv"];
  if (known.length === 0 || items.some((item) => hasAny(item, isOfFilm))) return undefined;
  return { kind: "files", telling: [known, items.filter((i) => isMain(i) && isSensor(i))] };
}

const isTemperature = (item: Item): boolean => isSensor(item) && ofClass("temperature")(item);

/** The processor or the graphics card of a computer, each as a device of its own. */
function partOf(items: Item[]): Telling | undefined {
  // A heating has a load as well, but tells it as something to read.
  if (items.some(isMain)) return undefined;
  const loads = items.filter(
    (item) => isSensor(item) && item.fact.unit === "%" && item.words.has("load"),
  );
  const temperatures = items.filter(isTemperature);
  return loads.length > 0 && temperatures.length > 0
    ? { kind: "computer", telling: [loads.slice(0, 1), temperatures, loads] }
    : undefined;
}

/** A machine that tells too little for a server: its fans, or that it can be shut down. */
function computerOf(items: Item[]): Telling | undefined {
  const has = (fits: (item: Item) => boolean): boolean => items.some(fits);
  const isFan = (item: Item): boolean =>
    isSensor(item) && item.fact.unit.toLowerCase() === "rpm" && item.words.has("fan");
  const isFanOfAny = (item: Item): boolean => isSensor(item) && item.words.has("fan");
  const isStart = (item: Item): boolean =>
    isSensor(item) && (ofClass("uptime")(item) || item.words.has("uptime"));
  // A machine of the household can be switched off as well, but not started anew.
  const canShutDown =
    has(({ fact, words }) => fact.domain === "button" && words.has("shutdown")) &&
    has(({ fact }) => fact.domain === "button" && fact.deviceClass === "restart");
  // A fan in the household tells its speed as something to read, and has one.
  const isBoard =
    !has(isMain) && items.filter(isFanOfAny).length > 1 && has(isTemperature) && has(isFan);
  // A device of the network that tells how busy it is and since when it runs, and nothing else.
  const isBusy = loadsOf(items).length > 0 && has(isStart);
  if (!canShutDown && !isBusy && !(has(isFan) && has(isStart)) && !isBoard) return undefined;
  const updates = items
    .filter(({ fact }) => fact.domain === "update")
    .sort((a, b) => a.fact.key.length - b.fact.key.length);
  return {
    kind: "computer",
    telling: [
      items.filter((item) => isBinary(item) && ofClass("problem")(item)),
      loadsOf(items),
      items.filter(isTemperature),
      items.filter(
        (item) => isMain(item) && isSensor(item) && !hasAny(item, ODD) && !isCounter(item),
      ),
      updates,
    ],
  };
}

/** When something was last saved. */
function backupOf(items: Item[]): Telling | undefined {
  const last = items.filter(
    (item) =>
      isSensor(item) &&
      ofClass("timestamp")(item) &&
      item.words.has("backup") &&
      item.words.has("last"),
  );
  if (last.length === 0) return undefined;
  const isDone = ({ words }: Item): boolean => words.has("successful") || words.has("completed");
  return { kind: "backup", telling: [last.filter(isDone), last, items.filter(isMain)] };
}
