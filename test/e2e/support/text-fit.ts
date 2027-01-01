import type { Page } from "@playwright/test";
import type { Locale } from "../../../src/core/locales/en";

/** Values that can hold a name, which may be cut. */
const NAMES = /\{(?:first|names|details)\}/;

/** Regular expressions for the texts of a language that are our own from beginning to end. */
export const ownTexts = (locale: Locale): string[] =>
  Object.values(locale)
    .flatMap((text) => (typeof text === "string" ? [text] : Object.values(text)))
    .filter((text) => !NAMES.test(text))
    // One of nothing but values, such as a day and a time, would be found in any title.
    .filter((text) => /\p{L}/u.test(text.replace(/\{\w+\}/g, "")))
    .map((text) => text.replace(/[.*+?^$()|[\]\\/]/g, "\\$&").replace(/\{\w+\}/g, ".{1,12}"))
    .map((text) => `^${text}$`);

/**
 * What does not fit in our cards and popups: a text that leaves its button, chip, tile or the
 * screen, and one of our own words that is cut or broken in the middle. What is inside of an
 * element named in `except` is left out.
 */
export const misfits = (page: Page, own: string[], except: string[] = []): Promise<string[]> =>
  page.evaluate(
    ([sources, except]) => {
      const TOLERANCE_PX = 1;
      const BOXES = "button, summary, select, dialog, .chip, .surface, .panel, .item, .bar, li";
      const patterns = sources.map((source) => new RegExp(source, "u"));
      const isOwn = (text: string): boolean => patterns.some((pattern) => pattern.test(text));

      const textsOf = (root: ParentNode, isOurs: boolean): Text[] =>
        [...root.querySelectorAll("*")].flatMap((element) => {
          const { localName, shadowRoot, childNodes } = element;
          const own = isOurs ? [...childNodes].filter((node) => node instanceof Text) : [];
          return [
            ...own.filter(({ data }) => data.trim() !== ""),
            // Inside of Home Assistant's own elements nothing is ours.
            ...(shadowRoot && !except.includes(localName)
              ? textsOf(shadowRoot, localName.startsWith("fh-"))
              : []),
          ];
        });
      const linesOf = (text: Text, start = 0, end = text.length): DOMRect[] => {
        const range = document.createRange();
        range.setStart(text, start);
        range.setEnd(text, end);
        return [...range.getClientRects()].filter(({ width }) => width > 0);
      };
      const isBroken = (text: Text): boolean =>
        [...text.data.matchAll(/[\p{L}\p{M}'’]+/gu)].some(({ 0: word, index }) => {
          // Chinese has no spaces and breaks anywhere.
          if (/\p{Script=Han}/u.test(word)) return false;
          const tops = linesOf(text, index, index + word.length).map(({ top }) => Math.round(top));
          return new Set(tops).size > 1;
        });

      /** What cuts the text; a window or a list that scrolls does not. */
      const clipOf = (element: Element | null): Element | undefined => {
        if (!element || element.localName === "dialog") return undefined;
        const { overflowX } = getComputedStyle(element);
        return overflowX === "hidden" ? element : clipOf(element.parentElement);
      };
      const isOutside = ({ left, right, top, bottom }: DOMRect, box: Element | null): boolean => {
        // With more than five pages, the bar at the bottom scrolls sideways.
        const bar = box?.parentElement?.closest("nav .bar");
        const canScroll =
          bar != null &&
          bar.scrollWidth > bar.clientWidth &&
          ["auto", "scroll"].includes(getComputedStyle(bar).overflowX);
        if (!canScroll && (left < -TOLERANCE_PX || right > window.innerWidth + TOLERANCE_PX))
          return true;
        // What scrolls is higher than its window.
        if (!box || box.localName === "dialog") return false;
        const edge = box.getBoundingClientRect();
        return (
          left < edge.left - TOLERANCE_PX ||
          right > edge.right + TOLERANCE_PX ||
          top < edge.top - TOLERANCE_PX ||
          bottom > edge.bottom + TOLERANCE_PX
        );
      };

      return textsOf(document, false).flatMap((text) => {
        const holder = text.parentElement!;
        const lines = linesOf(text);
        // Something for screen readers only is one pixel large.
        if (
          lines.length === 0 ||
          holder.clientWidth === 1 ||
          !holder.checkVisibility({ visibilityProperty: true })
        )
          return [];
        const words = text.data.replace(/\s+/g, " ").trim();
        const problems: string[] = [];
        const clip = clipOf(holder);
        if (clip) {
          const isCut =
            clip.scrollWidth > clip.clientWidth + TOLERANCE_PX ||
            clip.scrollHeight > clip.clientHeight + TOLERANCE_PX;
          // A long hint runs through its chip, so all of it can be read.
          const isRunning = clip.matches(".texts.long");
          if (isCut && !isRunning && isOwn(words)) problems.push("cut");
        } else if (lines.some((line) => isOutside(line, holder.closest(BOXES)))) {
          problems.push("outside");
        }
        if (isOwn(words) && isBroken(text)) problems.push("broken");
        return problems.map(
          (problem) => `${problem}: ${words} (${holder.localName}.${holder.className})`,
        );
      });
    },
    [own, except] as const,
  );
