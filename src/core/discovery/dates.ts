import { entityOf } from "../everyday-values";
import type { HomeAssistant } from "../types";
import type { Found } from "./abilities";
import type { Fact, Inventory, Thing } from "./inventory";

const word = (words: string): RegExp => new RegExp(`(^|_)(${words})(?=_|$)`);

const WASTE = word("waste|garbage|trash|rubbish|refuse|recycl(e|ing|ables?)|bins?");
/** What is waste only where it is fetched: paper alone can be that of a printer. */
const MATTER = word(
  "paper|cardboard|organics?|bio|compost|food|plastics?|glass|metals?|textiles?|garden|green|" +
    "residuals?|landfill|packag(es|ing)|christmas_trees?",
);
const FETCHED = word("collections?|pickups?|pick_up");
const PAST = word("last|previous|emptied|cleaned|since|created|updated?");
const KIND = word("types?|kinds?");
/** Such a device has a bin of its own. */
const WITH_A_BIN = ["vacuum", "lawn_mower"];

const DEPARTURE = word("departures?\\d*");
const ARRIVAL = word("arrivals?\\d*");
export const LINE = /(^|_)(line|route)(_(number|name|public))*$/;
export const DESTINATION = /(^|_)(destination|direction|headsign)(_name)?$/;

/** The key, or where there is none the id without the name of the device. */
export function wordsOf(hass: HomeAssistant, id: string): string {
  const entry = hass.entities[id];
  return entry && hass.states[id] ? entityOf(hass, entry).words : id.slice(id.indexOf(".") + 1);
}

/**
 * Sensors that tell a day or a time which belongs under Today: the next collection of waste, and
 * the next departures of a stop or a connection.
 */
export function findDates(hass: HomeAssistant, { things }: Inventory): Found[] {
  return things.flatMap((thing) => {
    const sensors = thing.facts.filter(({ domain, category }) => domain === "sensor" && !category);
    const dated = sensors.filter(tellsDate);
    if (dated.length === 0) return [];
    return [...collectionOf(hass, thing, sensors, dated), ...departureOf(hass, thing, sensors)];
  });
}

const isTimestamp = ({ deviceClass }: Fact): boolean => deviceClass === "timestamp";
const tellsDate = (fact: Fact): boolean =>
  fact.deviceClass === "date" || isTimestamp(fact) || fact.options.includes("tomorrow");

function collectionOf(hass: HomeAssistant, thing: Thing, sensors: Fact[], dated: Fact[]): Found[] {
  if (thing.facts.some(({ domain }) => WITH_A_BIN.includes(domain))) return [];
  const isOfWaste = ({ id, platform }: Fact): boolean => {
    const words = wordsOf(hass, id);
    if (PAST.test(words)) return false;
    return WASTE.test(words) || (MATTER.test(words) && FETCHED.test(words)) || WASTE.test(platform);
  };
  const dates = dated.filter(isOfWaste);
  if (dates.length === 0) return [];
  // What is fetched, where one date stands for whatever comes next.
  const kind =
    dates.length === 1 &&
    sensors.find(
      (fact) => !tellsDate(fact) && isOfWaste(fact) && KIND.test(wordsOf(hass, fact.id)),
    );
  return [
    {
      ability: "collection",
      thing,
      entities: dates.map(({ id }) => id),
      ...(kind && { about: [kind.id] }),
    },
  ];
}

/**
 * Of a device one can touch only with a line and where it goes: a car that says when it arrives is
 * no bus.
 */
function departureOf(hass: HomeAssistant, thing: Thing, sensors: Fact[]): Found[] {
  const isAbout = (words: string): boolean => LINE.test(words) || DESTINATION.test(words);
  const about = sensors.filter((fact) => !tellsDate(fact) && isAbout(wordsOf(hass, fact.id)));
  const times = sensors.filter((fact) => {
    if (!isTimestamp(fact)) return false;
    const names = Object.keys(hass.states[fact.id]!.attributes).filter(isAbout);
    if ([LINE, DESTINATION].every((part) => names.some((name) => part.test(name)))) return true;
    const words = wordsOf(hass, fact.id);
    if (!thing.isService || PAST.test(words)) return false;
    if (names.length > 0) return true;
    return DEPARTURE.test(words) || (ARRIVAL.test(words) && about.length > 0);
  });
  if (times.length === 0) return [];
  const idsOf = (facts: Fact[]): string[] => facts.map(({ id }) => id);
  return [{ ability: "departure", thing, entities: idsOf(times), about: idsOf(about) }];
}
