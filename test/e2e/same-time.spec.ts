import type { Locator, Page } from "@playwright/test";
import { en } from "../../src/core/locales/en";
import { expect, test, type Press } from "./support/fixtures";
import { entryOf, openPages, save } from "./support/pages-settings";

interface Saved {
  strategy: { views?: { title: string; path: string }[] };
}

test("a page added on each of two open dashboards is there on both", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  const other = await page.context().newPage();
  const addPage = async (on: Page, title: string): Promise<Locator> => {
    const dialog = await openPages(on, press);
    await press(dialog.getByRole("button", { name: en.add_page }));
    await named(dialog, press, title);
    return dialog;
  };
  for (const each of [page, other]) await each.goto(`${dashboard}/home`);
  // Both are open before one of them is saved.
  const [here, there] = [await addPage(page, "Garden"), await addPage(other, "Attic")];
  await save(there, press);
  await save(here, press);

  const { strategy } = await homeAssistant.call<Saved>("lovelace/config", {
    url_path: dashboard.slice(1),
  });
  expect(strategy.views).toMatchObject([
    { title: "Attic", path: "page-1" },
    { title: "Garden", path: "page-2" },
  ]);
  for (const each of [page, other]) {
    await each.goto(`${dashboard}/home`);
    await expect(entryOf(each, "Attic")).toBeVisible();
    await press(entryOf(each, "Garden"));
    await expect(each).toHaveURL(`${dashboard}/page-2`);
  }
});

/** Types the name of the page whose row has just opened. */
async function named(dialog: Locator, press: Press, title: string): Promise<void> {
  const field = dialog.locator("[data-group=pages] li .form").getByRole("textbox").first();
  await expect(field).toBeVisible();
  await field.fill(title);
  await expect(dialog.getByRole("button", { name: `${en.edit}: ${title}` })).toBeVisible();
}
