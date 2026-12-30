/** Which sources measure the same, so that they can be one question and one line. */
import { isOfEverydayLife, type Source } from "../discovery/fields";
import { isIntegration } from "./private";

/** What a source measures of everyday life, by the integration that says it. */
export function measuredBy({ values, things }: Source): Map<string, string[]> {
  const ids = new Set(values.flatMap(({ entities }) => entities));
  const measured = new Map<string, string[]>();
  for (const { facts } of things)
    for (const fact of facts) {
      if (!ids.has(fact.id) || !isOfEverydayLife(fact)) continue;
      const classes = measured.get(fact.platform);
      if (!classes) measured.set(fact.platform, [fact.deviceClass]);
      else if (!classes.includes(fact.deviceClass)) classes.push(fact.deviceClass);
    }
  for (const classes of measured.values()) classes.sort();
  return measured;
}

/** The integration that it measures with, which is not always the first one on the device. */
export const platformOf = (source: Source): string =>
  measuredBy(source).keys().next().value ?? source.platform;

/** In groups that measure the same, in the order of the first of each. */
export function alikeAmong(sources: Source[]): Map<string, Source[]> {
  const kinds = new Map<string, Source[]>();
  for (const source of sources) {
    const measured = [...measuredBy(source)].map(([from, classes]) => [from, ...classes].join(" "));
    // An integration stands for itself, and so does what measures nothing of everyday life.
    const isAlone = isIntegration(source) || measured.length === 0;
    const kind = isAlone ? `source ${source.id}` : `alike ${measured.sort().join(" + ")}`;
    const alike = kinds.get(kind);
    if (alike) alike.push(source);
    else kinds.set(kind, [source]);
  }
  return kinds;
}
