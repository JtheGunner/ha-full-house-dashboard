/** What shows the hints on the page right now: their card, also while it hides, or a header with their chip. */
const places = new Set<object>();
const listeners = new Set<() => void>();

const tell = (): void => listeners.forEach((listener) => listener());

/** Announces a place while it is on the page; returns how to take it back. */
export function offerHints(place: object): () => void {
  places.add(place);
  tell();
  return () => {
    places.delete(place);
    tell();
  };
}

export const areHintsOffered = (): boolean => places.size > 0;

export function onHintsOffered(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
