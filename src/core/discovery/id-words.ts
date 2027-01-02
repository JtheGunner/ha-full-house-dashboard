import type { Fact } from "./inventory";

const wordsIn = (id: string): string[] => id.slice(id.indexOf(".") + 1).split("_");

/**
 * The id without the words that most ids of the device begin with, which are its name; an entity
 * that somebody renamed does not count. Empty when nothing shows what belongs to the name.
 */
export function wordsOfId({ id }: Pick<Fact, "id">, beside: readonly Pick<Fact, "id">[]): string {
  const own = wordsIn(id);
  const others = beside.filter((fact) => fact.id !== id).map((fact) => wordsIn(fact.id));
  const isShared = (index: number): boolean =>
    others.filter(
      (words) => words.slice(0, index + 1).join("_") === own.slice(0, index + 1).join("_"),
    ).length *
      2 >=
    Math.max(others.length, 1);
  let start = 0;
  while (start < own.length - 1 && isShared(start)) start++;
  return start === 0 ? "" : own.slice(start).join("_");
}
