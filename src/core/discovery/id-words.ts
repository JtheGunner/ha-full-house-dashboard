import type { Fact } from "./inventory";

const wordsIn = (id: string): string[] => id.slice(id.indexOf(".") + 1).split("_");

/**
 * The id without the words that most ids of the device begin with, which are its name; an entity
 * that somebody renamed does not count. Empty when nothing is left, or when nothing shows what
 * belongs to the name. A word that `keep` finds at the beginning of the rest is never taken for a
 * part of the name: what is kept to somebody must not get lost there.
 */
export function wordsOfId(
  { id }: Pick<Fact, "id">,
  beside: readonly Pick<Fact, "id">[],
  keep?: RegExp,
): string {
  const own = wordsIn(id);
  const others = beside.filter((fact) => fact.id !== id).map((fact) => wordsIn(fact.id).join("_"));
  const rest = (start: number): string => own.slice(start).join("_");
  const isShared = (count: number): boolean => {
    const begin = own.slice(0, count).join("_");
    const sharing = others.filter((other) => `${other}_`.startsWith(`${begin}_`));
    return sharing.length > 0 && sharing.length * 2 >= others.length;
  };
  let start = 0;
  while (start < own.length && !keep?.test(rest(start)) && isShared(start + 1)) start++;
  return start === 0 && !keep?.test(rest(0)) ? "" : rest(start);
}
