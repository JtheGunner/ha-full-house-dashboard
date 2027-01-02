/**
 * Looks for a key in what leaves the job that had it. This is the second line of defence: Claude never
 * gets the key (`key-proxy.ts`), and somebody who wanted to could still write it in a way that is not
 * looked for here.
 */
const SHORTEST_KEY = 20;
/** What a key can be broken up with: lines, escapes, quotes and commas. */
const BETWEEN = /\\+[nrt"']|["'\s,]/g;
/** The same with the mark at the start of a line in a patch, which base64 has as a character, too. */
const BETWEEN_IN_PATCH = /(\\+n|\n)[+\- ]|\\+[nrt"']|["'\s,]/g;
const HEX_MARKS = /%|\\+x|\\+u00|0x|["'\s,:]/gi;

const reversed = (text: string): string => [...text].reverse().join("");

/** The part of a key in base64 that is the same whatever stands before and after it. */
function inBase64(key: string, offset: number): string {
  const whole = Buffer.from("\0".repeat(offset) + key).toString("base64");
  const start = Math.ceil((offset * 8) / 6);
  const end = Math.floor(((offset + key.length) * 8) / 6);
  return whole.slice(start, end);
}

function includesKey(text: string, key: string): boolean {
  const encoded = encodeURIComponent(key);
  const forms = [key, encoded, encoded.replace(/%../g, (one) => one.toLowerCase())];
  const inBase64s = [0, 1, 2].map((offset) => inBase64(key, offset));
  const isThere = [text, text.replace(BETWEEN, ""), text.replace(BETWEEN_IN_PATCH, "")].some(
    (one) => {
      // Base64 for addresses has two other characters.
      const base64 = one.replaceAll("-", "+").replaceAll("_", "/");
      return (
        forms.some((form) => one.includes(form)) || inBase64s.some((part) => base64.includes(part))
      );
    },
  );
  const hex = text.replace(HEX_MARKS, "").toLowerCase();
  return isThere || hex.includes(Buffer.from(key).toString("hex"));
}

/** Whether the key is in a text: as it is, in base64, as hex, encoded for an address, or backwards. */
export function hasKey(content: string | Buffer, key: string): boolean {
  if (key.length < SHORTEST_KEY) throw new Error("There is no key to look for");
  const text = content.toString("utf8");
  return includesKey(text, key) || includesKey(reversed(text), key);
}
