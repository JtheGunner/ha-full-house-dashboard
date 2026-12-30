import { afterEach, describe, expect, it } from "vitest";
import { isFurtherDown } from "./hints-place";

/** An element with this place on the page; x, y, width, height. */
function box(parent: Element, ...[x, y, width, height]: number[]): HTMLElement {
  const element = parent.appendChild(document.createElement("div"));
  element.getBoundingClientRect = () => new DOMRect(x, y, width, height);
  return element;
}
const page = (width: number): HTMLElement => box(document.body, 0, 0, width, 2000);

afterEach(() => document.body.replaceChildren());

describe("whether the hints are further down than the header", () => {
  it("is so in one column, not beside it", () => {
    const phone = page(375);
    expect(isFurtherDown(box(phone, 8, 60, 359, 90), box(phone, 8, 900, 359, 300))).toBe(true);
    const desktop = page(1280);
    expect(isFurtherDown(box(desktop, 30, 60, 800, 90), box(desktop, 860, 24, 390, 300))).toBe(
      false,
    );
  });

  it("goes by what is around the card while it has no hint and so no size", () => {
    const hidden = (sidebar: HTMLElement): HTMLElement => box(sidebar, 0, 0, 0, 0);
    const phone = page(375);
    const header = box(phone, 8, 60, 359, 90);
    expect(isFurtherDown(header, hidden(box(phone, 8, 900, 359, 300)))).toBe(true);
    const desktop = page(1280);
    const wide = box(desktop, 30, 60, 800, 90);
    expect(isFurtherDown(wide, hidden(box(desktop, 860, 24, 390, 300)))).toBe(false);
  });

  it("goes by the width of the header where nothing but the page is around both", () => {
    const [phone, desktop] = [page(375), page(1280)];
    expect(isFurtherDown(box(phone, 8, 60, 359, 90), box(phone, 0, 0, 0, 0))).toBe(true);
    expect(isFurtherDown(box(desktop, 30, 60, 800, 90), box(desktop, 0, 0, 0, 0))).toBe(false);
  });

  it("looks beyond shadow roots", () => {
    const phone = page(375);
    const host = box(phone, 8, 900, 359, 300);
    const inside = document.createElement("div");
    host.attachShadow({ mode: "open" }).append(inside);
    expect(isFurtherDown(box(phone, 8, 60, 359, 90), inside)).toBe(true);
  });

  it("is not so for a card above the header, or while the header has no size", () => {
    const phone = page(375);
    expect(isFurtherDown(box(phone, 8, 400, 359, 90), box(phone, 8, 60, 359, 300))).toBe(false);
    expect(isFurtherDown(box(phone, 0, 0, 0, 0), box(phone, 8, 900, 359, 300))).toBe(false);
  });
});
