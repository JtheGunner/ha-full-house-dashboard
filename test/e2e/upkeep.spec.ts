import type { Locator, Page } from "@playwright/test";
import { de } from "../../src/core/locales/de";
import { en } from "../../src/core/locales/en";
import { expect, test } from "./support/fixtures";

const LABELS = [de, en].flatMap((texts) => [texts.part_replaced, texts.part_replaced_confirm]);

/** The upkeep in the popup of the vacuum, opened from the page of its room. */
async function openUpkeep(
  page: Page,
  dashboard: string,
  press: (target: Locator) => Promise<void>,
): Promise<Locator> {
  await page.goto(`${dashboard}/room-wohnzimmer`);
  const card = page.locator("fh-entity-card").getByRole("button", { name: /^Staubsauger/ });
  await press(card.first());
  const upkeep = page.getByRole("dialog", { name: "Staubsauger" }).locator("fh-upkeep-controls");
  await expect(upkeep.locator(".part").first()).toBeVisible();
  return upkeep;
}

test("the level of a part ends before its button and its name is complete", async ({
  page,
  dashboard,
  press,
}) => {
  const upkeep = await openUpkeep(page, dashboard, press);
  await page.evaluate(() => document.fonts.ready);
  const parts = await upkeep.locator(".part").evaluateAll((lines) =>
    lines.map((line) => {
      const name = line.querySelector<HTMLElement>(".caption span")!;
      const right = (selector: string): number =>
        line.querySelector(selector)!.getBoundingClientRect().right;
      return {
        name: name.textContent,
        isCut: name.scrollWidth > name.clientWidth && name.clientWidth > 0,
        overlap: Math.max(
          0,
          Math.max(right(".value"), right(".level")) -
            line.querySelector("button")!.getBoundingClientRect().left,
        ),
      };
    }),
  );
  expect(parts.map(({ name }) => name)).toContain("Sensorreinigung");
  expect(parts.filter(({ isCut, overlap }) => isCut || overlap > 0)).toEqual([]);
});

test("no label of the reset button makes it wider", async ({ page, dashboard, press }) => {
  const upkeep = await openUpkeep(page, dashboard, press);
  await page.evaluate(() => document.fonts.ready);
  const widths = await upkeep
    .getByRole("button")
    .first()
    .evaluate((button, labels) => {
      const copy = button.cloneNode() as HTMLElement;
      button.after(copy);
      const measured = labels.map((label) => {
        copy.textContent = label;
        return copy.offsetWidth;
      });
      copy.remove();
      return measured;
    }, LABELS);
  expect(new Set(widths).size, `widths of ${LABELS.join(", ")}: ${widths.join(", ")}`).toBe(1);
});

test("the button that asks before a reset stays red under the mouse", async ({
  page,
  dashboard,
  press,
}) => {
  const upkeep = await openUpkeep(page, dashboard, press);
  const button = upkeep.getByRole("button").first();
  await press(button);
  await expect(button).toHaveClass(/\bask\b/);
  const red = await button.evaluate((element) => {
    const probe = document.createElement("div");
    probe.style.background = "var(--fh-warning)";
    element.after(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  });
  await expect(button).toHaveCSS("background-color", red);
});
