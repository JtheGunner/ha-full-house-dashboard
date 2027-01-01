import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support/fixtures";

/** The lists to choose from in the popup of the vacuum, one of them without effect right now. */
async function openSettings(
  page: Page,
  dashboard: string,
  press: (target: Locator) => Promise<void>,
): Promise<{ usable: Locator; disabled: Locator }> {
  await page.goto(`${dashboard}/room-wohnzimmer`);
  const card = page.locator("fh-entity-card").getByRole("button", { name: /^Staubsauger/ });
  await press(card.first());
  const controls = page.getByRole("dialog", { name: "Staubsauger" }).locator("fh-vacuum-controls");
  const usable = controls.getByRole("combobox", { name: "Reinigungsmodus" });
  const disabled = controls.getByRole("combobox", { name: "Feuchtigkeit des Mopps" });
  await expect(usable).toBeEnabled();
  await expect(disabled).toBeDisabled();
  return { usable, disabled };
}

/** Where the drawn part of the arrow lies in its field, and what a finger on it would reach. */
const measure = (field: Locator) =>
  field.evaluate(async (select) => {
    const findPath = (root: ParentNode): SVGPathElement | undefined => {
      for (const element of root.querySelectorAll("*")) {
        if (element instanceof SVGPathElement && element.getAttribute("d")) return element;
        const path = element.shadowRoot && findPath(element.shadowRoot);
        if (path) return path;
      }
      return undefined;
    };
    const icon = select.nextElementSibling;
    if (!icon) return undefined;
    let path: SVGPathElement | undefined;
    // Home Assistant loads the icon after the popup has opened, which also still moves then.
    for (let tries = 0; tries < 100 && !path; tries++) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      path = icon.shadowRoot ? findPath(icon.shadowRoot) : undefined;
    }
    if (!path) return undefined;
    await new Promise((resolve) => setTimeout(resolve, 500));
    const [box, arrow] = [select.getBoundingClientRect(), path.getBoundingClientRect()];
    const style = getComputedStyle(select);
    const isRtl = style.direction === "rtl";
    const middle = [(arrow.left + arrow.right) / 2, (arrow.top + arrow.bottom) / 2] as const;
    return {
      height: box.height,
      direction: style.direction,
      // From the edge where a line starts or ends, whichever side that is.
      textStart: parseFloat(style.paddingInlineStart),
      spaceForArrow: parseFloat(style.paddingInlineEnd),
      arrowGap: isRtl ? arrow.left - box.left : box.right - arrow.right,
      arrowReach: isRtl ? arrow.right - box.left : box.right - arrow.left,
      offMiddle: Math.abs(middle[1] - (box.top + box.bottom) / 2),
      isReached: (select.getRootNode() as ShadowRoot).elementFromPoint(...middle) === select,
      faintness: [style.opacity, getComputedStyle(icon).opacity],
    };
  });

for (const direction of ["ltr", "rtl"])
  test(`the arrow of a list keeps the distance of the text and stays out of its way, ${direction}`, async ({
    page,
    dashboard,
    press,
  }) => {
    const { usable, disabled } = await openSettings(page, dashboard, press);
    // Home Assistant sets the direction here, not on the document.
    await page
      .locator("home-assistant")
      .evaluate((app: HTMLElement, dir) => (app.style.direction = dir), direction);
    for (const field of [usable, disabled]) {
      const measured = await measure(field);
      expect(measured, "a field with an arrow").toMatchObject({ direction, height: 48 });
      const { textStart, spaceForArrow, arrowGap, arrowReach, offMiddle } = measured!;
      expect(textStart).toBe(12);
      expect(Math.abs(arrowGap - textStart)).toBeLessThanOrEqual(1);
      expect(spaceForArrow).toBeGreaterThan(arrowReach);
      expect(offMiddle).toBeLessThanOrEqual(1);
    }
  });

test("a press on the arrow reaches the list, and the arrow is as faint as its field", async ({
  page,
  dashboard,
  press,
}) => {
  const { usable, disabled } = await openSettings(page, dashboard, press);
  expect(await measure(usable)).toMatchObject({ isReached: true, faintness: ["1", "1"] });
  expect(await measure(disabled)).toMatchObject({ faintness: ["0.4", "0.4"] });
});
