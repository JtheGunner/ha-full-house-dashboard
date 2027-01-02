/** Small square tables that tell for each two sensors how alike they are. */
export type Matrix = number[][];

export const square = (size: number, valueAt: (row: number, column: number) => number): Matrix =>
  Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (__, column) => valueAt(row, column)),
  );

export const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0);

/** The cosine of two lists; 0 when one of them is empty of values. */
export function cosine(a: readonly number[], b: readonly number[]): number {
  let both = 0;
  let one = 0;
  let other = 0;
  for (let index = 0; index < a.length; index += 1) {
    both += a[index]! * b[index]!;
    one += a[index]! ** 2;
    other += b[index]! ** 2;
  }
  return both / (Math.sqrt(one * other) || 1);
}

/** How alike two lists go up and down, where both are known; `NaN` with fewer than `least`. */
export function correlation(a: ArrayLike<number>, b: ArrayLike<number>, least: number): number {
  const x: number[] = [];
  const y: number[] = [];
  for (let index = 0; index < a.length; index += 1) {
    if (Number.isNaN(a[index]! + b[index]!)) continue;
    x.push(a[index]!);
    y.push(b[index]!);
  }
  if (x.length < least) return Number.NaN;
  const meanX = sum(x) / x.length;
  const meanY = sum(y) / y.length;
  const [fromX, fromY] = [x.map((value) => value - meanX), y.map((value) => value - meanY)];
  return isFlat(fromX) || isFlat(fromY) ? Number.NaN : cosine(fromX, fromY);
}

const isFlat = (differences: readonly number[]): boolean =>
  differences.every((difference) => Math.abs(difference) < 1e-9);
