/**
 * Tells vehicles and the trackers of animals by what they report: the distance driven, the range,
 * the tyres, a switch for the buzzer of a collar. Free of other parts of the discovery, so that
 * people, rooms and popups can all ask.
 */
import { wordsOfId } from "./id-words";
import type { Fact } from "./inventory";

type Told = Pick<Fact, "id" | "domain" | "deviceClass" | "unit" | "key" | "category"> &
  Partial<Pick<Fact, "platform">>;

/**
 * The app of Home Assistant on a phone or computer; its entities say nothing else that tells it.
 * What they know is kept to their owner, whatever they are called.
 */
export const COMPANION_APP = "mobile_app";

const word = (words: string): RegExp => new RegExp(`(^|_)(${words})(_|$)`);

const DISTANCE_UNITS = ["km", "mi"];
const ODOMETER = word("odometer|mileage");
const RANGE = word("range");
/** What only a vehicle has; two different ones of these tell it, also without an odometer. */
const PARTS = [
  word("tires?|tyres?|tpms"),
  word("trunk|boot|bonnet|hood|frunk|tailgate|sunroof|sun_roof"),
  word("ignition|driving|driving_state|drive_state|shift_state|parking_brake"),
  word("licen[cs]e_plate|vin"),
  word("honk|horn|flash_lights|keyless_driving"),
  word("fuel_level|fuel"),
];
const SEVERAL_DOORS = 3;
/** A charger tells what it knows of the car that is connected. */
const OF_CONNECTED = /^vehicle_(soc|range|eta|battery)/;
const ANIMAL = word("pet|pets|cat|dog|animal");
/** What one rings or follows to find a collar, which no phone has as a switch. */
const SEARCH = word("buzzer|live_tracking");
const PLACE = word(
  "location|address|latitude|longitude|altitude|elevation|gps|destination|route|in_zones|heading|" +
    "parking_position|street|city|postcode|geocoded|geofence|located_at_(?!home(?:_|$))\\w+",
);

/** How much a car uses in the city. */
const IN_TOWN = word("consumption|economy");

const isSensor = ({ domain }: Told): boolean => domain === "sensor";
const isDistance = (fact: Told): boolean =>
  isSensor(fact) && (fact.deviceClass === "distance" || DISTANCE_UNITS.includes(fact.unit));
export const isOdometer = (fact: Told): boolean => isDistance(fact) && ODOMETER.test(fact.key);
export const isRange = (fact: Told): boolean =>
  isDistance(fact) && RANGE.test(fact.key) && !OF_CONNECTED.test(fact.key);
/** How full the tank is; its key is the only thing that says so. */
export const isFuel = (fact: Told): boolean =>
  isSensor(fact) &&
  word("fuel").test(fact.key) &&
  (["%", "L", "gal"].includes(fact.unit) || fact.deviceClass === "volume_storage");

function isVehicle(facts: Told[]): boolean {
  if (facts.some(isOdometer)) return true;
  // Of a lawn mower or a hood, one word alone could be the same.
  const parts = PARTS.filter((part) => facts.some(({ key }) => part.test(key))).length;
  const doors = facts.filter(
    ({ domain, deviceClass }) =>
      domain === "binary_sensor" && ["door", "window"].includes(deviceClass),
  ).length;
  const isOnTheRoad =
    facts.some(isRange) || facts.some(({ domain }) => domain === "device_tracker");
  return parts + (isOnTheRoad ? 1 : 0) + (doors >= SEVERAL_DOORS ? 1 : 0) >= 2;
}

/** The tracker may be a device of its own; what rings the collar is then on the other one. */
const isOfAnimal = (facts: Told[]): boolean =>
  facts.some(
    ({ domain, key }) =>
      (domain === "device_tracker" && ANIMAL.test(key)) ||
      (domain === "switch" && SEARCH.test(key)),
  );

/** Any word of those above: most devices have none, and a home has thousands of entities. */
const HINT = new RegExp([ODOMETER, RANGE, ...PARTS, ANIMAL, SEARCH].map((e) => e.source).join("|"));

/**
 * With the words of the id where an integration gives no key, as many for cars do. Only for what has
 * a position or a distance: for anything else they decide nothing here.
 */
export function withWords<T extends Told>(facts: T[]): T[] {
  const isWanted =
    facts.some(({ key }) => !key) &&
    facts.some((fact) => fact.domain === "device_tracker" || isDistance(fact));
  return isWanted
    ? facts.map((fact) => (fact.key ? fact : { ...fact, key: wordsOfId(fact, facts) }))
    : facts;
}

/** Whether a device is a vehicle or the tracker of an animal. */
export function trackedKindOf(told: Told[]): "vehicle" | "animal" | undefined {
  if (told.some(({ platform }) => platform === COMPANION_APP)) return undefined;
  const facts = withWords(told);
  if (!facts.some(({ key }) => HINT.test(key))) return undefined;
  if (isVehicle(facts)) return "vehicle";
  return isOfAnimal(facts) ? "animal" : undefined;
}

/** Whether it says where something is. Of what is tracked, only "at home" or "away" is shown. */
export const tellsPlace = ({ domain, key }: Pick<Told, "domain" | "key">): boolean =>
  domain === "device_tracker" || (PLACE.test(key) && !IN_TOWN.test(key));
