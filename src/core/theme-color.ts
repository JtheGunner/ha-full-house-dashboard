import { parseColor, type Rgb } from "./color";

/** Lets the browser work out any other way to write a colour, such as `rgb()`, `hsl()` or a name. */
function painted(text: string): Rgb | undefined {
  if (!globalThis.CSS?.supports?.("color", text)) return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.fillStyle = text;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  return alpha ? [red!, green!, blue!] : undefined;
}

let last: { text: string; color: Rgb | undefined } | undefined;

/**
 * The primary colour of the theme chosen in Home Assistant; none if it cannot be read. It is taken
 * from the page as a whole, because the dashboard gives this variable its own value further inside.
 */
export function themeColor(): Rgb | undefined {
  const text = getComputedStyle(document.documentElement)
    .getPropertyValue("--primary-color")
    .trim();
  if (text !== last?.text) last = { text, color: parseColor(text) ?? painted(text) };
  return last.color;
}
