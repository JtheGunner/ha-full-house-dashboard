import { cleanTexts } from "./finding.ts";

const LIMIT = 72;
const USUAL = "Work with the new Home Assistant";

/**
 * The title of a commit and of its pull request, from words of Claude. GitHub takes orders from both: a
 * mention, the number of an issue, or `[skip ci]`, which would keep the checks from running.
 */
export function titleFor(text: string): string {
  const words = cleanTexts(text.replace(/\s+/g, " "))
    .replace(/\b[a-z]+:\/\/\S*/gi, " ")
    .replace(/\bGH-(?=\d)/gi, "GH ")
    .replace(/\bskip-checks\s*:/gi, "skip checks ")
    .replace(/[[\]]/g, " ")
    .replace(/[`@#<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const title = `fix: ${words || USUAL}`;
  return title.length > LIMIT ? `${title.slice(0, LIMIT - 3).trim()}...` : title;
}
