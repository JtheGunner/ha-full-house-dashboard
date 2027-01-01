import type { Locator } from "@playwright/test";
import { dictionaries } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import type { HomeAssistantClient } from "./support/client";
import { dashboardPath, saveDashboard, savePlainDashboard } from "./support/dashboards";
import { expect, test } from "./support/fixtures";
import { watchLayout } from "./support/layout";

const WASHER = "sensor.washer_state";
const DRYER = "sensor.dryer_state";
const TOLERANCE_PX = 1;
/** Every kind of state a machine can have, and what its card says then. */
const STATES = [
  ["off", en.program_off],
  ["running", "min"],
  ["user_paused", en.program_paused],
  ["finished", en.program_finished],
  ["unavailable", en.device_not_reachable],
  ["running", "min"],
] as const;

interface State {
  entity_id: string;
  state: string;
  attributes: object;
}

const boxOf = async (target: Locator) => (await target.boundingBox())!;

/** Side by side, in the same row and equally wide. */
async function expectBeside(first: Locator, second: Locator): Promise<void> {
  const [left, right] = [await boxOf(first), await boxOf(second)];
  expect(Math.abs(left.y - right.y)).toBeLessThanOrEqual(TOLERANCE_PX);
  expect(Math.abs(left.width - right.width)).toBeLessThanOrEqual(TOLERANCE_PX);
  expect(Math.abs(left.height - right.height)).toBeLessThanOrEqual(TOLERANCE_PX);
  expect(right.x).toBeGreaterThanOrEqual(left.x + left.width);
}

/** Changes what the machine says, without the device, which cannot be unavailable. */
async function withStates(
  client: HomeAssistantClient,
  run: (say: (state: string) => Promise<void>) => Promise<void>,
): Promise<void> {
  const states = await client.call<State[]>("get_states");
  const { state: before, attributes } = states.find(({ entity_id }) => entity_id === WASHER)!;
  const say = async (state: string): Promise<void> => {
    const { ok } = await fetch(`${process.env.E2E_URL}/api/states/${WASHER}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.E2E_TOKEN}` },
      body: JSON.stringify({ state, attributes }),
    });
    expect(ok).toBe(true);
  };
  try {
    await run(say);
  } finally {
    await say(before);
  }
}

test("two machines stand side by side, and a robot beside a single one", async ({
  page,
  dashboard,
  homeAssistant,
}, { project }) => {
  const washer = page.locator("fh-appliance-card", { hasText: "Waschmaschine" });
  const robot = page.locator("fh-entity-card", { hasText: "Staubsauger" });
  await page.goto(`${dashboard}/topic-household`);
  await expect(washer).toBeVisible();
  await watchLayout(page);
  await expectBeside(washer, page.locator("fh-appliance-card", { hasText: "Wäschetrockner" }));

  await saveDashboard(homeAssistant, dashboardPath(project.name), {
    topics: { leave_out: [DRYER] },
  });
  await page.goto(`${dashboard}/topic-household`);
  await expect(robot).toBeVisible();
  await watchLayout(page);
  await expectBeside(washer, robot);
});

test("machines with cards of their own stand side by side, too", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  const cards = [WASHER, DRYER].map((entity) => ({ type: "custom:fh-appliance-card", entity }));
  await savePlainDashboard(homeAssistant, dashboard.slice(1), cards);
  await page.goto(`${dashboard}/plain`);
  const machines = page.locator("fh-appliance-card");
  await expect(machines.nth(1)).toBeVisible();
  await watchLayout(page);
  await expectBeside(machines.nth(0), machines.nth(1));
});

test("a machine moves nothing when it starts, stops or cannot be reached", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  await page.goto(`${dashboard}/topic-household`);
  const washer = page.locator("fh-appliance-card", { hasText: "Waschmaschine" });
  await expect(washer).toBeVisible();
  await withStates(homeAssistant, async (say) => {
    for (const [state, says] of STATES) {
      // Only the household's own cards: lines beside them come and go with what needs the user.
      const layout = await watchLayout(page);
      await say(state);
      await expect(washer).toContainText(says);
      const shifts = (await layout.finish()).filter(({ card }) =>
        /^fh-(appliance|entity|devices)-card/.test(card),
      );
      expect(shifts.length).toBeGreaterThan(2);
      const moved = shifts.filter(
        ({ position, height }) => position > TOLERANCE_PX || height > TOLERANCE_PX,
      );
      expect(moved, `cards that moved with the state ${state}`).toEqual([]);
    }
  });
});

test.describe("on the narrowest phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test.skip(({ isMobile }) => !isMobile, "only a phone is this narrow");

  test("none of our own words on a machine is cut or broken in any language", async ({
    page,
    dashboard,
    homeAssistant,
  }) => {
    await page.goto(`${dashboard}/topic-household`);
    const washer = page.locator("fh-appliance-card", { hasText: "Waschmaschine" });
    const word = washer.locator(".figure.word > span");
    await withStates(homeAssistant, async (say) => {
      await say("off");
      await expect(word).toBeVisible();
      await watchLayout(page);
      const texts = Object.entries(dictionaries).map(([language, own]) => {
        const time = language === "en" ? "12:42 PM" : "22:42";
        return {
          language,
          figures: [
            own!.program_running,
            own!.program_paused,
            own!.program_waiting,
            own!.program_finished,
            own!.program_stopped,
            own!.program_off,
            own!.device_not_reachable,
          ],
          lines: [own!.program_paused, own!.program_waiting, own!.done_at.replace("{time}", time)],
        };
      });
      expect(texts.length).toBeGreaterThan(10);
      const cut = await washer.evaluate((card, all) => {
        const root = card.shadowRoot!;
        const figure = root.querySelector<HTMLElement>(".figure > span")!;
        const line = root.querySelector<HTMLElement>(".label")!;
        const fits = (element: HTMLElement): boolean =>
          element.scrollWidth <= element.clientWidth &&
          element.scrollHeight <= element.clientHeight + 1;
        /** Alone on one line, every word has to be as narrow as the card. */
        const isWhole = (element: HTMLElement, text: string): boolean =>
          text.split(/\s+/).every((part) => {
            const copy = element.cloneNode() as HTMLElement;
            copy.style.cssText = "position: absolute; display: inline-block; white-space: nowrap";
            copy.textContent = /\p{Script=Han}/u.test(part) ? part[0]! : part;
            element.parentElement!.append(copy);
            const { width } = copy.getBoundingClientRect();
            copy.remove();
            return width <= element.parentElement!.clientWidth;
          });
        const problems = (element: HTMLElement, texts: string[]): string[] =>
          texts.filter((text) => {
            element.textContent = text;
            return !fits(element) || !isWhole(element, text);
          });
        return all.flatMap(({ language, figures, lines }) => [
          ...problems(figure, figures).map((text) => `${language}, figure: ${text}`),
          ...problems(line, lines).map((text) => `${language}, line: ${text}`),
        ]);
      }, texts);
      expect(cut).toEqual([]);
    });
  });
});
