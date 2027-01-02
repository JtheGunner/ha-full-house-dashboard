import type { CDPSession, Locator, Page } from "@playwright/test";
import type { StyleBackground } from "../../src/core/background";
import { de } from "../../src/core/locales/de";
import { en } from "../../src/core/locales/en";
import {
  compare,
  LOWEST_LINE_TOLERANCE,
  pictureAtBar,
  prepareBar,
  seamAtBar,
  TOLERANCE,
} from "./support/bar";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { drawPicture, removePictures, uploadPicture } from "./support/pictures";
import { openSettingsGroup } from "./support/settings";
import { removeSun, setSun } from "./support/sun";

const FINGER_PX = 44;
/** Buttons and fields may be a fraction of a pixel smaller, by the way the browser rounds. */
const ROUNDING_PX = 0.5;
const NOON = 40;
const SUNSET = 0;

interface Saved {
  strategy: { type: string; backgrounds?: Record<string, StyleBackground> };
}

const savedBackgrounds = async (
  client: HomeAssistantClient,
  dashboard: string,
): Promise<Saved["strategy"]["backgrounds"]> => {
  const url_path = dashboard.slice(1);
  return (await client.call<Saved>("lovelace/config", { url_path })).strategy.backgrounds;
};

const chooseMode = (client: HomeAssistantClient, dark?: boolean): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "theme", value: { theme: "", dark } });

const speak = (client: HomeAssistantClient, language: string): Promise<unknown> =>
  client.call("frontend/set_user_data", { key: "language", value: { language } });

/** What the page is painted with, as it stands in the look of the dashboard. */
const backgroundOf = (page: Page): Promise<string> =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--fh-background"),
  );

const openHome = async (page: Page, dashboard: string): Promise<void> => {
  await page.goto(`${dashboard}/home`);
  await page.locator("fh-room-card").first().waitFor();
};

const expectMode = (page: Page, mode: string): Promise<void> =>
  expect.poll(() => page.evaluate(() => document.documentElement.dataset.fhMode)).toBe(mode);

/**
 * Bar and page are one at the top, and the bar shows exactly the same, in its full height, while the
 * page is scrolled: no text shines through.
 */
async function expectNoSeam(page: Page, where: string, lowestLine = TOLERANCE): Promise<void> {
  const above = async (): Promise<number> => (await seamAtBar(page)).above;
  const lowest = async (): Promise<number> => (await seamAtBar(page)).lowest;
  await expect.poll(above, where).toBeLessThanOrEqual(TOLERANCE);
  await expect.poll(lowest, `${where}, lowest line`).toBeLessThanOrEqual(lowestLine);
  const atTop = await pictureAtBar(page);
  await page.evaluate(() => window.scrollTo(0, 150));
  await expect(page.locator("hui-root[scrolled]")).toBeAttached();
  const change = async (): Promise<number> =>
    (await compare(page, atTop, await pictureAtBar(page))).difference;
  await expect.poll(change, `${where}, scrolled`).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("hui-root[scrolled]")).not.toBeAttached();
}

test.beforeEach(() => setSun(NOON));
test.afterEach(async ({ homeAssistant }) => {
  // Every other test would see what stays, so each step is taken, also after one that failed.
  const steps = await Promise.allSettled([
    removeSun(),
    removePictures(homeAssistant),
    chooseMode(homeAssistant),
    speak(homeAssistant, "en"),
  ]);
  const failures = steps.flatMap((step) =>
    step.status === "rejected" ? [String(step.reason)] : [],
  );
  expect(failures, "what could not be restored").toEqual([]);
});

const COLORS = ["#2A7B9B 0", "#57C785 50", "#EDDD53 100"];
const GRADIENTS = {
  lamplight: { colors: COLORS },
  rooms: { colors: COLORS, angle: 90 },
  sky: { colors: COLORS, shape: "radial" },
  focus: { colors: COLORS, angle: 35 },
  theme: { colors: ["#dfe8e4"] },
};

for (const [style, own] of Object.entries(GRADIENTS))
  test(`own colours fill page and bar without a seam in ${style}`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    await saveDashboard(homeAssistant, dashboardPath(project.name), {
      style,
      backgrounds: { [style]: own },
    });
    for (const mode of ["light", "dark"]) {
      await chooseMode(homeAssistant, mode === "dark");
      await openHome(page, dashboard);
      await expectMode(page, mode);
      const kind = style === "sky" ? "radial-gradient(circle at center" : "linear-gradient(";
      await expect.poll(() => backgroundOf(page), mode).toContain(kind);
      await prepareBar(page);
      await expectNoSeam(page, mode);
    }
  });

for (const [name, [width, height]] of [
  ["wide", [1600, 400]],
  ["tall", [400, 1600]],
] as const)
  test(`a ${name} picture covers page and bar without a seam`, async ({
    page,
    dashboard,
    homeAssistant,
  }, { project }) => {
    await page.goto(`${dashboard}/home`);
    const image = await uploadPicture(await drawPicture(page, width, height));
    for (const [style, mode] of [
      ["sky", "light"],
      ["focus", "dark"],
    ] as const) {
      await chooseMode(homeAssistant, mode === "dark");
      await saveDashboard(homeAssistant, dashboardPath(project.name), {
        style,
        backgrounds: { [style]: { image } },
      });
      await openHome(page, dashboard);
      await expectMode(page, mode);
      await expect.poll(() => backgroundOf(page), style).toContain("/api/image/serve/");
      await prepareBar(page);
      await expectNoSeam(page, `${style}, ${mode}`, LOWEST_LINE_TOLERANCE);
      // It covers the page: as wide, and as high, and not larger than it has to be.
      const { size, box } = await page.locator("hui-view-background").evaluate((layer) => {
        const { width, height } = layer.getBoundingClientRect();
        const [, pixels] = /max\(100%, ([\d.]+)px\) auto/.exec(
          getComputedStyle(layer).backgroundSize,
        )!;
        return { size: Math.max(width, Number(pixels)), box: { width, height } };
      });
      expect(size).toBeCloseTo(Math.max(box.width, (box.height * width) / height), 0);
    }
  });

test("an own evening stands beside the built-in day, without a reload", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  await saveDashboard(homeAssistant, dashboardPath(project.name), { style: "sky" });
  await openHome(page, dashboard);
  const time = (): Promise<string | undefined> =>
    page.evaluate(() => document.documentElement.dataset.fhTime);
  await expect.poll(time).toBe("day");
  const builtIn = await backgroundOf(page);

  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    style: "sky",
    backgrounds: { sky: { evening: { colors: COLORS, angle: 90 } } },
  });
  await openHome(page, dashboard);
  await page.evaluate(() => Object.assign(window, { isSamePage: true }));
  await expect.poll(time).toBe("day");
  expect(await backgroundOf(page)).toBe(builtIn);
  await prepareBar(page);
  await setSun(SUNSET);
  await expect.poll(time).toBe("evening");
  await expect.poll(() => backgroundOf(page)).toContain("linear-gradient(90deg");
  await expectNoSeam(page, "evening");
  await setSun(NOON);
  await expect.poll(time).toBe("day");
  await expect.poll(() => backgroundOf(page)).toBe(builtIn);
  await expectNoSeam(page, "day");
  expect(await page.evaluate(() => "isSamePage" in window)).toBe(true);
});

test("a picture that is gone leaves the built-in background", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}, { project }) => {
  const path = dashboardPath(project.name);
  await saveDashboard(homeAssistant, path, { style: "rooms" });
  await openHome(page, dashboard);
  const builtIn = await backgroundOf(page);
  const image = await uploadPicture(await drawPicture(page, 400, 300));
  await saveDashboard(homeAssistant, path, { style: "rooms", backgrounds: { rooms: { image } } });
  await openHome(page, dashboard);
  await expect.poll(() => backgroundOf(page)).toContain("/api/image/serve/");

  await removePictures(homeAssistant);
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Full House")) warnings.push(message.text());
  });
  await openHome(page, dashboard);
  await expect.poll(() => warnings).toHaveLength(1);
  expect(warnings[0]).toContain(image);
  expect(await backgroundOf(page)).toBe(builtIn);
  await prepareBar(page);
  await expectNoSeam(page, "gone");
  const settings = await openSettings(page, press);
  await expect(settings).toContainText(en.background_picture_failed);
});

/** Opens the settings behind the gear and returns the part for the background. */
async function openSettings(
  page: Page,
  press: (target: Locator) => Promise<void>,
  texts: typeof en = en,
): Promise<Locator> {
  await press(page.getByRole("button", { name: texts.dashboard_settings }));
  const dialog = page.getByRole("dialog", { name: texts.dashboard_settings });
  await expect(dialog).toBeVisible();
  const group = dialog.locator("[data-group=style_and_background]");
  const settings = group.locator("fh-background-settings");
  await expect(settings).toBeHidden();
  await openSettingsGroup(dialog, "style_and_background", press);
  await expect(settings.locator("h3")).toBeVisible();
  return settings;
}

const inDialog = (page: Page, name: string): Locator =>
  page.locator("fh-settings-dialog").getByRole("button", { name, exact: true });

test("a gradient made in the settings is saved and shown", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await openHome(page, dashboard);
  await page.evaluate(() => Object.assign(window, { isSamePage: true }));
  const builtIn = await backgroundOf(page);
  const settings = await openSettings(page, press);
  await press(inDialog(page, en.background_colors));
  const points = settings.locator(".point");
  const count = await points.count();
  const track = settings.locator(".track");
  await track.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await track.boundingBox())!;
  const between = { position: { x: width / 4, y: height / 2 } };
  // Beside the points: those of the built-in background are spread evenly.
  const isFree = await page.evaluate(
    ([left, top]) => {
      let hit = document.elementFromPoint(left, top);
      while (hit?.shadowRoot?.elementFromPoint(left, top))
        hit = hit.shadowRoot.elementFromPoint(left, top)!;
      return !hit?.closest(".point");
    },
    [x + between.position.x, y + between.position.y] as const,
  );
  expect(isFree).toBe(true);
  if (test.info().project.name === "phone") await track.tap(between);
  else await track.click(between);
  await expect(points).toHaveCount(count + 1);
  const field = settings.locator("li.selected input.hex");
  await field.fill("#2a7b9b");
  await press(inDialog(page, en.gradient_radial));
  // Behind the dialog everything stays until it is saved.
  expect(await backgroundOf(page)).toBe(builtIn);
  await press(inDialog(page, en.save));
  await expect(page.locator("fh-settings-dialog")).toBeHidden();
  await expect.poll(() => backgroundOf(page)).toContain("radial-gradient(circle at center");
  expect(await page.evaluate(() => "isSamePage" in window)).toBe(true);
  const own = (await savedBackgrounds(homeAssistant, dashboard))!.lamplight as {
    colors: string[];
    shape: string;
  };
  expect(own.shape).toBe("radial");
  expect(own.colors).toHaveLength(count + 1);
  expect(own.colors.filter((color) => color.startsWith("#2a7b9b 2"))).toHaveLength(1);

  await openSettings(page, press);
  await press(inDialog(page, en.background_reset));
  await press(inDialog(page, en.save));
  await expect(page.locator("fh-settings-dialog")).toBeHidden();
  await expect.poll(() => backgroundOf(page)).toBe(builtIn);
  expect(await savedBackgrounds(homeAssistant, dashboard)).toBeUndefined();
});

test("a picture can be uploaded in the settings", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await openHome(page, dashboard);
  await page.evaluate(() => Object.assign(window, { isSamePage: true }));
  const builtIn = await backgroundOf(page);
  const drawn = await drawPicture(page, 800, 600);
  const settings = await openSettings(page, press);
  await press(inDialog(page, en.background_picture));
  const file = { name: "drawn.png", mimeType: "image/png", buffer: drawn };
  await settings.locator("ha-form input[type=file]").setInputFiles(file);
  await expect(settings.locator("ha-form")).toContainText("drawn.png");
  // The previews show it before it is saved.
  await expect
    .poll(() =>
      settings
        .locator("fh-background-preview:not([small]) .ground")
        .evaluateAll((grounds) =>
          grounds.every((ground) => getComputedStyle(ground).backgroundImage.includes("url(")),
        ),
    )
    .toBe(true);
  await settings.getByRole("slider", { name: en.background_veil }).fill("80");
  await press(inDialog(page, en.save));
  await expect(page.locator("fh-settings-dialog")).toBeHidden();
  await expect.poll(() => backgroundOf(page)).toContain("/api/image/serve/");
  expect(await page.evaluate(() => "isSamePage" in window)).toBe(true);
  expect(await savedBackgrounds(homeAssistant, dashboard)).toEqual({
    lamplight: { image: expect.stringMatching(/^media-source:\/\/image_upload\/\w+$/), veil: 80 },
  });

  // Only the id is stored; the field still shows a name and a small picture.
  await openSettings(page, press);
  await expect(settings.locator("ha-form .title")).toHaveText(en.background_picture);
  await expect(settings.locator("ha-form ha-media-browser-thumbnail")).toBeVisible();
  // Home Assistant's own dialog for pictures opens in front of ours, which stays.
  await press(settings.locator("ha-form .title"));
  const browser = page.locator("ha-media-player-browse");
  await expect(browser).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(browser).toBeHidden();
  await press(settings.getByRole("button", { name: "Clear picture" }));
  await expect(settings).toContainText(en.background_no_picture);
  await press(inDialog(page, en.save));
  await expect(page.locator("fh-settings-dialog")).toBeHidden();
  await expect.poll(() => backgroundOf(page)).toBe(builtIn);
  expect(await savedBackgrounds(homeAssistant, dashboard)).toBeUndefined();
});

test("a click that leaves a half-typed colour counts", async ({ page, dashboard, press }) => {
  await openHome(page, dashboard);
  const settings = await openSettings(page, press);
  await press(inDialog(page, en.background_colors));
  const rows = settings.locator("li");
  const count = await rows.count();
  const field = rows.last().locator("input.hex");
  await field.fill("#12");
  const add = settings.locator("button.add");
  await add.evaluate((button) => button.scrollIntoView({ block: "center" }));
  const { x, y } = (await add.boundingBox())!;
  // Near the upper edge, where the button is no more once a line has appeared above it.
  if (test.info().project.name === "phone") await page.touchscreen.tap(x + 20, y + 4);
  else await page.mouse.click(x + 20, y + 4, { delay: 60 });
  await expect(rows).toHaveCount(count + 1);
  await expect(settings).toContainText(en.gradient_color_invalid);
});

test("title and buttons of the dialog stay where they are while colours are edited", async ({
  page,
  dashboard,
  press,
}) => {
  await openHome(page, dashboard);
  const settings = await openSettings(page, press);
  await press(settings.locator("[data-time=evening]"));
  const colors = settings.locator("#time-settings").getByRole("button", { name: "Colours" });
  await press(colors);
  await settings.locator("button.add").evaluate((add) => add.scrollIntoView({ block: "start" }));
  const dialog = page.locator("fh-settings-dialog dialog");
  // Only what is between them may scroll, also when the browser brings a field into view.
  expect(
    await dialog.evaluate((box) => [box.scrollTop, box.scrollHeight - box.clientHeight]),
  ).toEqual([0, 0]);
});

test("the preview speaks the language of the user", async ({
  page,
  dashboard,
  press,
  homeAssistant,
}) => {
  await speak(homeAssistant, "de");
  await page.addInitScript(() => localStorage.setItem("selectedLanguage", JSON.stringify("de")));
  await openHome(page, dashboard);
  const settings = await openSettings(page, press, de as typeof en);
  const states = settings.locator("fh-background-preview:not([small]) .state");
  await expect(states).toHaveText(["Aus", "Ein", "Aus", "Ein"]);
});

/** Our own fields and buttons that are smaller than a finger, and what is wider than its place. */
const misfitsIn = (settings: Locator) =>
  settings.evaluate((host, least) => {
    const found: string[] = [];
    const search = (root: ShadowRoot): void => {
      for (const element of root.querySelectorAll<HTMLElement>("*")) {
        // The field for the picture is Home Assistant's own.
        if (element.localName.startsWith("ha-")) continue;
        const name = `${element.localName}.${element.className}`;
        const { width, height, right } = element.getBoundingClientRect();
        if (element.matches("button, input, .point") && (width < least || height < least))
          found.push(`${name}: ${width} x ${height}`);
        if (right > window.innerWidth) found.push(`${name} ends at ${right}`);
        if (element.shadowRoot) search(element.shadowRoot);
      }
    };
    search(host.shadowRoot!);
    const body = host.getRootNode() as ShadowRoot;
    const dialog = (body.host.getRootNode() as ShadowRoot).querySelector(".body")!;
    if (dialog.scrollWidth > dialog.clientWidth) found.push("the dialog scrolls sideways");
    return found;
  }, FINGER_PX - ROUNDING_PX);

/** Moves a finger in small steps, as a hand does. */
async function drag(session: CDPSession, page: Page, from: Locator, x: number, y: number) {
  const box = (await from.boundingBox())!;
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const touch = (type: string, touchPoints: object[]): Promise<unknown> =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints } as never);
  await touch("touchStart", [start]);
  for (let step = 1; step <= 10; step++) {
    await touch("touchMove", [{ x: start.x + (x * step) / 10, y: start.y + (y * step) / 10 }]);
    await page.waitForTimeout(16);
  }
  await touch("touchEnd", []);
}

test("the settings fit a phone, and every point can be touched", async ({
  page,
  dashboard,
  press,
  isMobile,
}) => {
  test.skip(!isMobile, "only a phone is this narrow");
  await openHome(page, dashboard);
  const settings = await openSettings(page, press);
  expect(await misfitsIn(settings), "through the day").toEqual([]);
  await press(settings.locator("[data-time=evening]"));
  await press(settings.locator("#time-settings").getByRole("button", { name: "Colours" }));
  await expect(settings.locator(".point").first()).toBeVisible();
  expect(await misfitsIn(settings), "colours of the evening").toEqual([]);

  const session = await page.context().newCDPSession(page);
  const first = settings.locator(".point").first();
  const body = page.locator("fh-settings-dialog .body");
  await settings.locator(".track").evaluate((bar) => bar.scrollIntoView({ block: "center" }));
  const scrolled = (): Promise<number> => body.evaluate((element) => element.scrollTop);
  const before = await scrolled();
  // Not quite level: the dialog may not take the finger for a scroll.
  await drag(session, page, first, 60, 12);
  expect(await scrolled()).toBe(before);
  const place = Number(await first.getAttribute("aria-valuenow"));
  expect(place).toBeGreaterThan(15);
  // Upwards from a point the dialog scrolls, and the point stays.
  await drag(session, page, first, 2, -120);
  await expect.poll(scrolled).toBeGreaterThan(before);
  await expect(first).toHaveAttribute("aria-valuenow", String(place));

  await press(settings.locator("#time-settings").getByRole("button", { name: "Picture" }));
  await expect(settings.locator("ha-form")).toBeVisible();
  expect(await misfitsIn(settings), "picture of the evening").toEqual([]);
});
