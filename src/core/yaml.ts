const PLAIN = /^[A-Za-zÀ-ž][\wÀ-ž ./-]*$/;
const RESERVED = /^(true|false|null|yes|no|on|off|y|n)$/i;

function scalar(value: unknown): string {
  if (typeof value !== "string") return JSON.stringify(value) ?? "null";
  const isPlain = PLAIN.test(value) && !RESERVED.test(value) && !value.endsWith(" ");
  return isPlain ? value : JSON.stringify(value);
}

const isEmpty = (value: object): boolean => Object.keys(value).length === 0;

/** Plain data as YAML, for people who keep their dashboard in a file. */
export function toYaml(value: unknown, indent = ""): string {
  if (typeof value !== "object" || value === null) return `${indent}${scalar(value)}`;
  if (isEmpty(value)) return `${indent}${Array.isArray(value) ? "[]" : "{}"}`;
  const inner = `${indent}  `;
  if (Array.isArray(value))
    return value.map((item) => `${indent}- ${toYaml(item, inner).trimStart()}`).join("\n");
  return Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .map(([key, item]) =>
      typeof item === "object" && item !== null && !isEmpty(item)
        ? `${indent}${scalar(key)}:\n${toYaml(item, inner)}`
        : `${indent}${scalar(key)}: ${toYaml(item)}`,
    )
    .join("\n");
}
