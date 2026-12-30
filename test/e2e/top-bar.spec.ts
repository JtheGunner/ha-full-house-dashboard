import type { Page } from "@playwright/test";
import { contrast, type Rgb } from "../../src/core/color";
import { TIMES } from "../../src/core/time-of-day";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";

/** Colours may be rounded differently, at the edge of a star by two steps of 255. */
const TOLERANCE = 2;
/** A colour that covers less is a star, which is smaller than a letter, or the edge of a shape. */
const GROUND_PX = 50;
const CLOCK_PX = 36;

const chooseMode = (client: HomeAssistantClient, dark?: boolean): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "theme", value: { theme: "", dark } });

// The choice belongs to the user, so every other test would see it, too.
test.afterEach(({ homeAssistant }) => chooseMode(homeAssistant));

/** What the bar has of its own; the text in it does not matter. */
const barLook = (page: Page): Promise<string[]> =>
  page.locator("hui-root .header").evaluate((bar) => {
    const look = getComputedStyle(bar);
    return [look.backgroundColor, look.backgroundImage, look.boxShadow, look.color];
  });

const pictureOf = async (page: Page): Promise<string> => (await barLook(page))[1]!;

/** Goes to another page as a tap does, without loading anything again. */
const open = (page: Page, path: string): Promise<void> =>
  page.evaluate((to) => {
    window.history.pushState(null, "", to);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }, path);

/** Leaves room for the clock, as the app of a phone does, and hides what the bar holds. */
async function prepareBar(page: Page): Promise<void> {
  await page.evaluate((height) => {
    document.documentElement.style.setProperty("--app-safe-area-inset-top", `${height}px`);
  }, CLOCK_PX);
  await page
    .locator("hui-root .header .toolbar")
    .evaluate((toolbar) => (toolbar.style.visibility = "hidden"));
}

/** What is to be seen where the bar is. */
async function pictureAtBar(page: Page): Promise<string> {
  const clip = (await page.locator("hui-root .header").boundingBox())!;
  return (await page.screenshot({ clip, scale: "css" })).toString("base64");
}

/** The colours of the first picture and their pixels, and how far a channel of the second is from it at most. */
const compare = (page: Page, ...pictures: [string, string]) =>
  page.evaluate(async (both) => {
    const read = async (data: string): Promise<Uint8ClampedArray> => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, image.width, image.height).data;
    };
    const [first, second] = [await read(both[0]), await read(both[1])];
    let difference = first.length === second.length ? 0 : 255;
    const colors: Record<string, number> = {};
    for (let index = 0; index < first.length; index += 4) {
      const color = first.slice(index, index + 3).join();
      colors[color] = (colors[color] ?? 0) + 1;
      for (let part = index; part < index + 3; part++)
        difference = Math.max(difference, Math.abs(first[part]! - second[part]!));
    }
    return { difference, colors };
  }, pictures);

/** From how the browser writes a colour. */
const rgbOf = (text: string): Rgb => {
  const [red, green, blue] = text.match(/[0-9.]+/g)!.map(Number);
  return [red!, green!, blue!];
};

const lowestContrast = (text: Rgb, grounds: Rgb[]): number =>
  Math.min(...grounds.map((ground) => contrast(text, ground)));

for (const style of ["lamplight", "rooms", "sky", "focus", "theme"])
  for (const mode of ["light", "dark"])
    test(`the bar at the top is one with the background in ${style}, ${mode}`, async ({
      page,
      dashboard,
      homeAssistant,
    }, { project }) => {
      await chooseMode(homeAssistant, mode === "dark");
      await saveDashboard(homeAssistant, dashboardPath(project.name), { style });
      await page.goto(`${dashboard}/home`);
      await page.locator("fh-room-card").first().waitFor();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.dataset.fhMode))
        .toBe(mode);
      await prepareBar(page);
      const bar = page.locator("hui-root .header");
      const inks = page.locator("hui-root .header :is(ha-menu-button, .main-title, .action-items)");
      expect(await inks.count()).toBe(3);

      const hasPicture = style !== "focus" && style !== "theme";
      for (const time of hasPicture ? TIMES : TIMES.slice(0, 1))
        // A card puts the real time back whenever the home changes.
        await expect(async () => {
          const setTime = (): Promise<void> =>
            page.evaluate((value) => void (document.documentElement.dataset.fhTime = value), time);
          await bar.evaluate((element) => (element.style.visibility = ""));
          await setTime();
          const shown = await pictureAtBar(page);
          await bar.evaluate((element) => (element.style.visibility = "hidden"));
          await setTime();
          const behind = await pictureAtBar(page);
          await bar.evaluate((element) => (element.style.visibility = ""));
          const { difference, colors } = await compare(page, shown, behind);
          expect(difference, `${time}: a seam`).toBeLessThanOrEqual(TOLERANCE);
          await setTime();
          const grounds = Object.keys(colors).filter((color) => colors[color]! >= GROUND_PX);
          expect(grounds.length).toBeGreaterThan(0);
          const texts = await inks.evaluateAll((parts) =>
            parts.map((part) => getComputedStyle(part).color),
          );
          for (const ink of texts)
            expect(
              lowestContrast(rgbOf(ink), grounds.map(rgbOf)),
              `${time}: ${ink}`,
            ).toBeGreaterThan(4.5);

          await page.evaluate(() => window.scrollTo(0, 150));
          await expect(page.locator("hui-root[scrolled]")).toBeAttached();
          await setTime();
          const scrolled = await pictureAtBar(page);
          const shadow = (await barLook(page))[2];
          await page.evaluate(() => window.scrollTo(0, 0));
          await expect(page.locator("hui-root[scrolled]")).not.toBeAttached();
          expect(
            (await compare(page, shown, scrolled)).difference,
            `${time}: text shines through`,
          ).toBe(0);
          // The styles without a picture keep the shadow of Home Assistant.
          expect(shadow === "none").toBe(hasPicture);
        }).toPass();
    });

test("the bar shows the background on every page, and on the next dashboard its own look", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  const other = dashboardPath(project.name === "phone" ? "desktop" : "phone");
  await savePlainDashboard(homeAssistant, other, [{ type: "heading", heading: "Plain" }]);
  await page.goto(`/${other}/plain`);
  await page.locator("hui-heading-card").waitFor();
  const own = await barLook(page);
  expect(own[1]).toBe("none");

  await page.goto(`${dashboard}/home`);
  await page.locator("fh-room-card").first().waitFor();
  for (const view of ["room-wohnzimmer", "topic-security", "home"]) {
    await open(page, `${dashboard}/${view}`);
    await expect(page).toHaveURL(`${dashboard}/${view}`);
    await expect(page.locator("fh-header-card").first()).toBeVisible();
    await expect.poll(() => pictureOf(page), view).toContain("gradient(");
  }
  await open(page, `/${other}/plain`);
  await page.locator("hui-heading-card").waitFor();
  await expect.poll(() => barLook(page)).toEqual(own);
  await expect(page.locator("hui-view-background")).not.toHaveAttribute("style", /fixed/);
});

const HEADER = { type: "custom:fh-header-card", dashboard: { type: "custom:full-house" } };
const NAVIGATION = {
  type: "custom:fh-navigation-card",
  dashboard: { type: "custom:full-house" },
  current: "home",
  pages: [
    { title: "Ours", path: "ours" },
    { title: "Red", path: "red" },
  ],
};
const RED = "rgb(200, 0, 0)";

/** A dashboard with a page that has our background and one that has its own. */
const saveTwoPages = (
  client: HomeAssistantClient,
  dashboard: string,
  cards: object[],
): Promise<unknown> => {
  const view = { type: "sections", sections: [{ cards }], subview: true };
  return client.call("lovelace/config/save", {
    url_path: dashboard.slice(1),
    config: {
      views: [
        { ...view, title: "Ours", path: "ours", background: "var(--fh-background)" },
        { ...view, title: "Red", path: "red", background: RED },
      ],
    },
  });
};

for (const [name, cards] of [
  ["a header", [HEADER]],
  ["a header and the bar at the bottom", [HEADER, NAVIGATION]],
] as const)
  test(`the bar follows the background from page to page and back, with ${name}`, async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    await saveTwoPages(homeAssistant, dashboard, [...cards]);
    await page.goto(`${dashboard}/ours`);
    const bar = page.locator("hui-root .header");
    const height = (await bar.boundingBox())!.height;
    const layerTop = (): Promise<number> =>
      page
        .locator("hui-view-background")
        .evaluate((element) => element.getBoundingClientRect().top);
    const expectOurs = async (visit: string): Promise<void> => {
      await expect.poll(() => pictureOf(page), visit).toContain("gradient(");
      await expect.poll(layerTop, visit).toBe(0);
    };
    const expectOwn = async (visit: string): Promise<void> => {
      await expect(page.locator("hui-view-background"), visit).toHaveCSS("background-color", RED);
      await expect.poll(() => pictureOf(page), visit).toBe("none");
      await expect.poll(layerTop, visit).toBe(height);
    };
    await expectOurs("first visit");
    await open(page, `${dashboard}/red`);
    await expectOwn("first visit");

    // From now on Home Assistant has both pages and puts them back as they were.
    await page.evaluate((red) => {
      const root = document
        .querySelector("home-assistant")!
        .shadowRoot!.querySelector("home-assistant-main")!
        .shadowRoot!.querySelector("ha-panel-lovelace")!
        .shadowRoot!.querySelector("hui-root")!.shadowRoot!;
      const wrong: string[] = [];
      const look = (): void => {
        const layer = getComputedStyle(root.querySelector("hui-view-background")!);
        const image = getComputedStyle(root.querySelector(".header")!).backgroundImage;
        if ((layer.backgroundColor === red) !== (image === "none"))
          wrong.push(`${window.location.pathname}: ${image.slice(0, 30)}`);
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
      Object.assign(window, { wrong });
    }, RED);
    for (const visit of ["second visit", "third visit"]) {
      await open(page, `${dashboard}/ours`);
      await expectOurs(visit);
      await open(page, `${dashboard}/red`);
      await expectOwn(visit);
    }
    const wrong = await page.evaluate(() => (window as unknown as { wrong: string[] }).wrong);
    expect(wrong, "frames with the bar of the other page").toEqual([]);
  });

test("the bar keeps its colour while cards are edited", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  await saveTwoPages(homeAssistant, dashboard, [HEADER]);
  await page.goto(`${dashboard}/ours`);
  await expect.poll(() => pictureOf(page)).toContain("gradient(");
  const [, , , before] = await barLook(page);
  await page.goto(`${dashboard}/ours?edit=1`);
  const done = page.locator("hui-root").getByRole("button", { name: "Done", exact: true });
  await expect(done).toBeVisible();
  await expect.poll(() => pictureOf(page)).toBe("none");
  await done.dispatchEvent("click");
  await expect(done).toBeHidden();
  await expect.poll(() => pictureOf(page)).toContain("gradient(");
  expect((await barLook(page))[3]).toBe(before);
});
