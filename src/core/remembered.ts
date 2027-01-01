/** Works something out again only when a part of the key is another one than the last time. */
export function remembered<T>(): (key: unknown[], workOut: () => T) => T {
  let last: { key: unknown[]; value: T } | undefined;
  return (key, workOut) => {
    if (!last || key.some((part, index) => part !== last!.key[index]))
      last = { key, value: workOut() };
    return last.value;
  };
}
