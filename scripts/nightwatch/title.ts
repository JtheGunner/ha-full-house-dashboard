import { cleanTexts } from "./finding.ts";

const LIMIT = 72;
const USUAL = "Work with the new Home Assistant";

/** Letters, digits and a few signs; a hyphen only between letters, as in `card-picker` and not in `GH-1`. */
const NOT_ALLOWED = /(?!(?<=\p{L})-(?=\p{L}))[^\p{L}\p{N} .,'()]/gu;

/**
 * The title of a commit and of its pull request, from words of Claude. GitHub takes orders from both: a
 * mention, the number of an issue, or `[skip ci]`, which would keep the checks from running. All of them
 * need a sign that is not among those that stay.
 */
export function titleFor(text: string): string {
  const words = cleanTexts(text.replace(/\s+/g, " ").normalize("NFKC"))
    .replace(NOT_ALLOWED, " ")
    .replace(/ +/g, " ")
    .trim();
  const title = `fix: ${words || USUAL}`;
  return title.length > LIMIT ? `${title.slice(0, LIMIT - 3).trim()}...` : title;
}
