import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium, type BrowserContext, type CDPSession, type Page } from "@playwright/test";
import { HomeAssistantClient } from "../../test/e2e/support/client.ts";
import { setUp } from "../../test/e2e/support/first-setup.ts";
import { install, start, type Server } from "../../test/e2e/support/server.ts";
import { changesOf, effectsOf, hasSidebar, type ServiceCall } from "./effects.ts";
import { installProbe, type Item, type Look } from "./probe.ts";
import { emptyRecording, type Problem, type Recording } from "./recording.ts";
import type { Build, Subject } from "./types.ts";
import { elementsOf, usesOf } from "./uses.ts";

const SUBJECT = "watched-subject";
const HAND_MADE = "watched-hand-made";
const CONTROL = "watched-control";
/** A card of Home Assistant itself: where not even this works, the subject is not to blame. */
const CONTROL_CARD = { type: "tile", entity: "light.living_ceiling" };

/** The integrations of the invented home begin with this. */
const HOME = "full_house_demo";
const RELOAD = { domain: "homeassistant", service: "reload_config_entry" };

const SCREENS = {
  // Taller than real ones, so that more can be seen and pressed without scrolling.
  desktop: { viewport: { width: 1280, height: 1400 } },
  phone: { viewport: { width: 375, height: 1400 }, hasTouch: true, isMobile: true },
};
type Screen = keyof typeof SCREENS;

const LIMITS = {
  controls: 14,
  alike: 2,
  controlsByHand: 24,
  entities: 6,
  fields: 14,
  editors: 2,
  opened: 6,
};
/** How often a page is loaded directly: what comes first then is luck, see `enter`. */
const LOADS = 3;
const SHOW_TIMEOUT_MS = 40_000;
const LONG_PRESS_MS = 800;

interface State {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
}

/** Everything one page needs while it is explored. */
interface Session {
  page: Page;
  devtools: CDPSession;
  client: HomeAssistantClient;
  calls: ServiceCall[];
  recording: Recording;
  screen: Screen;
  /** The dashboard that is looked at, and how it is called in what is written down. */
  dashboard: string;
  name: string;
  url: string;
  token: string;
  folder: string;
  /** What goes wrong now belongs to this. */
  during: Pick<Problem, "load">;
}

const look = (page: Page): Promise<Look> => page.evaluate(() => window.nightWatch.look());

/** Waits until nothing has changed for a while; a page that never rests is taken as it is. */
async function settle(page: Page, quiet = 200, limit = 1_500): Promise<void> {
  const end = Date.now() + limit;
  do await sleep(50);
  while (Date.now() < end && (await page.evaluate(() => window.nightWatch.quietFor())) < quiet);
}

/** Waits until something of the subject is there. */
async function appears({ page }: Session, limit = SHOW_TIMEOUT_MS): Promise<boolean> {
  const end = Date.now() + limit;
  while (Date.now() < end) {
    const now = await look(page).catch(() => undefined);
    if (now && (now.roots.length || now.items.length || now.errorCards.length)) return true;
    await sleep(200);
  }
  return false;
}

/** Loads a page of Home Assistant from the start. */
async function open(session: Session, dashboard: string, query = ""): Promise<boolean> {
  const { page, url } = session;
  await page.goto(`${url}/${dashboard}/0${query}`, { waitUntil: "domcontentloaded" });
  const isShown = await appears(session);
  await settle(page, 500, 6_000);
  return isShown;
}

/**
 * Goes to the dashboard from another one, when the bundle runs already. While a page loads, the bundle
 * and Home Assistant race: what changes the cards of others, such as card-mod, leaves those alone that
 * were drawn before it. They stay like that, so a look at a page just loaded differs by luck.
 */
async function enter(session: Session): Promise<void> {
  const { page, dashboard } = session;
  await page.evaluate((path) => window.nightWatch.go(path), `/${CONTROL}/0`);
  await settle(page, 500, 4_000);
  await page.evaluate((path) => window.nightWatch.go(path), `/${dashboard}/0`);
  await appears(session, 10_000);
  await settle(page, 500, 6_000);
}

/** Moves the mouse and the focus away, which colour what they are on. */
async function letGo({ page, screen }: Session): Promise<void> {
  if (screen === "desktop") await page.mouse.move(1, 1);
  await page.evaluate(() => {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    (active as HTMLElement | null)?.blur();
  });
}

/** Remembers a look with its picture, and what of it changes by itself. */
async function remember(session: Session, moment: string): Promise<Look> {
  const { page, recording, folder } = session;
  await letGo(session);
  await settle(page, 300, 3_000);
  let first = await look(page);
  let second = first;
  // Some styles and texts arrive late. What still differs after that never rests.
  for (let attempt = 0; attempt < 4; attempt++) {
    await sleep(400);
    first = second;
    second = await look(page);
    if (!changesOf(first, second).length) break;
  }
  recording.looks[moment] = second;
  recording.unsteady[moment] = changesOf(first, second);
  const count = Object.keys(recording.looks).length;
  const picture = join(folder, `${count}-${moment.replace(/\W+/g, "-").slice(0, 80)}.png`);
  await page.screenshot({ path: picture });
  recording.pictures[moment] = picture;
  return second;
}

/** Notes what a step leads to. What seems to do nothing gets more time before it is believed. */
async function effectsAfter(
  session: Session,
  before: Look,
  act: () => Promise<void>,
  unsteady: ReadonlySet<string>,
): Promise<{ effects: string[]; after: Look }> {
  const { page, calls } = session;
  calls.length = 0;
  await act();
  await settle(page, 250, 1_200);
  let after = await look(page);
  let effects = effectsOf(before, after, calls, unsteady);
  const isLocal = (effect: string): boolean => /^(changes|shows)/.test(effect);
  if (effects.every(isLocal)) {
    // Some cards wait for more presses before they call a service. What seems to do nothing gets more
    // time as well.
    const end = Date.now() + (effects.length ? 2_500 : 700);
    while (Date.now() < end && !calls.length) await sleep(50);
    await settle(page, 250, 1_200);
    after = await look(page);
    effects = effectsOf(before, after, calls, unsteady);
  }
  return { effects, after };
}

/** What the subject shows only after a press, in a dialog or on another page of its own. */
async function rememberOpened(
  session: Session,
  name: string,
  rest: Look,
  now: Look,
): Promise<void> {
  const { looks } = session.recording;
  const { name: place } = session;
  const opened = now.roots.filter((root) => !rest.roots.includes(root));
  const isElsewhere = now.path !== rest.path && now.roots.length > 0;
  const count = Object.keys(looks).filter((moment) => moment.startsWith(`${place} after`)).length;
  if ((!opened.length && !isElsewhere) || count >= LIMITS.opened) return;
  const moment = `${place} after ${name}`;
  const { items, ...others } = await remember(session, moment);
  const isOpened = ({ path }: Item): boolean =>
    isElsewhere || opened.some((root) => path === root || /^[/>]/.test(path.replace(root, "")));
  looks[moment] = { ...others, items: items.filter(isOpened) };
}

/**
 * Puts the invented home back to how it was at the start. Otherwise a press is judged by what the ones
 * before it left: another lamp is first in a list, and a break shows in places it has nothing to do with.
 */
async function resetHome(session: Session): Promise<void> {
  const { client, page } = session;
  const entries = await client.call<{ domain: string; entry_id: string }[]>("config_entries/get");
  for (const { domain, entry_id } of entries)
    if (domain.startsWith(HOME))
      await client.call("call_service", { ...RELOAD, service_data: { entry_id } });
  await settle(page, 400, 3_000);
}

/** Closes what was opened and comes back to the subject. */
async function restore(session: Session, moment: Look): Promise<void> {
  const { page } = session;
  await letGo(session);
  let now = await look(page);
  if (now.path === moment.path && (now.dialog || now.menus > moment.menus)) {
    await page.keyboard.press("Escape");
    await settle(page, 250, 1_500);
    now = await look(page);
  }
  const isBack = (): boolean =>
    now.path === moment.path &&
    !now.dialog &&
    now.menus <= moment.menus &&
    hasSidebar(now) === hasSidebar(moment) &&
    (now.roots.length > 0 || !moment.roots.length);
  if (now.path !== moment.path && !now.dialog) {
    // Much faster than to load everything again.
    await page.evaluate((path) => window.nightWatch.go(path), moment.path);
    await settle(page, 300, 3_000);
    now = await look(page);
  }
  if (isBack()) return;
  await open(session, session.dashboard);
  await enter(session);
}

/** Different controls first: of many that are alike, a few are enough. */
function controlsOf(
  { items }: Look,
  /** Each card is set up in its own way, so those that look alike do something else. */
  isByHand: boolean,
): { item: Item; isFirst: boolean }[] {
  const alike = new Map<string, number>();
  const firsts = new Set<string>();
  const points: [number, number][] = [];
  const chosen = items.filter(({ control, visible, path, box: [x, y, width, height] }) => {
    if (!control || !visible || width < 8 || height < 8) return false;
    const middle: [number, number] = [x + width / 2, y + height / 2];
    // A button and the element around it are pressed at the same point.
    if (points.some(([left, top]) => Math.hypot(left - middle[0], top - middle[1]) < 6))
      return false;
    const shape = path.replace(/\d+(?=\/|$|>)/g, "");
    const count = alike.get(shape) ?? 0;
    alike.set(shape, count + 1);
    if (count >= LIMITS.alike && !isByHand) return false;
    points.push(middle);
    if (!count) firsts.add(path);
    return true;
  });
  return chosen
    .slice(0, isByHand ? LIMITS.controlsByHand : LIMITS.controls)
    .map((item) => ({ item, isFirst: firsts.has(item.path) }));
}

type Point = { x: number; y: number; width: number; height: number };
type Gesture = (session: Session, point: Point) => Promise<void>;

const touch = (
  { devtools }: Session,
  type: "touchStart" | "touchMove" | "touchEnd",
  points: { x: number; y: number }[] = [],
): Promise<unknown> => devtools.send("Input.dispatchTouchEvent", { type, touchPoints: points });

const GESTURES: Record<Screen, Record<string, Gesture>> = {
  desktop: {
    press: ({ page }, { x, y }) => page.mouse.click(x, y),
    "long press": async ({ page }, { x, y }) => {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await sleep(LONG_PRESS_MS);
      await page.mouse.up();
    },
    "double press": ({ page }, { x, y }) => page.mouse.dblclick(x, y, { delay: 20 }),
  },
  phone: {
    tap: ({ page }, { x, y }) => page.touchscreen.tap(x, y),
    "long tap": async (session, { x, y }) => {
      await touch(session, "touchStart", [{ x, y }]);
      await sleep(LONG_PRESS_MS);
      await touch(session, "touchEnd");
    },
  },
};

async function drag({ page }: Session, { x, y, width }: Point): Promise<void> {
  const left = x - width / 2;
  await page.mouse.move(left + width * 0.3, y);
  await page.mouse.down();
  await page.mouse.move(left + width * 0.5, y, { steps: 4 });
  await page.mouse.move(left + width * 0.7, y, { steps: 4 });
  await page.mouse.up();
}

async function explore(session: Session, rest: Look, unsteady: ReadonlySet<string>): Promise<void> {
  const { page, recording, screen, name: place } = session;
  const step = async (
    name: string,
    item: Item,
    act: (point: Point) => Promise<void>,
    isPlain = false,
  ): Promise<void> => {
    const point = await page.evaluate((path) => window.nightWatch.pointOf(path), item.path);
    if (!point) {
      recording.unseen.push(`${place}: ${name} on ${item.path}, which was no longer there`);
      return;
    }
    const before = await look(page);
    const { effects, after } = await effectsAfter(session, before, () => act(point), unsteady);
    recording.reactions[`${place}: ${name} on ${item.path}`] = effects;
    if (isPlain) await rememberOpened(session, `${name} on ${item.path}`, rest, after);
    await restore(session, rest);
    if (!session.calls.length) return;
    await resetHome(session);
    // The dashboard is drawn anew, as its entities were gone for a moment.
    const isBack = async (): Promise<boolean> =>
      (await look(page)).roots.length >= rest.roots.length;
    for (let attempt = 0; attempt < 10 && !(await isBack()); attempt++) await sleep(300);
  };
  for (const { item, isFirst } of controlsOf(rest, session.dashboard === HAND_MADE)) {
    const gestures = Object.entries(GESTURES[screen]);
    for (const [index, [name, gesture]] of gestures.entries()) {
      if (index > 0 && !isFirst) break;
      await step(name, item, (point) => gesture(session, point), index === 0 && isFirst);
    }
    if (screen === "phone" || !isFirst) continue;
    const isReachable = await page.evaluate((at) => window.nightWatch.focus(at), item.path);
    if (isReachable) await step("Enter", item, () => page.keyboard.press("Enter"));
    if (item.slides) await step("drag", item, (point) => drag(session, point));
  }
  for (const path of await page.evaluate(() => window.nightWatch.scrollable())) {
    const point = await page.evaluate((at) => window.nightWatch.pointOf(at), path);
    if (!point || screen === "phone") continue;
    await page.mouse.move(point.x, point.y);
    await page.mouse.wheel(80, 80);
    await settle(page);
    const isMoved = await page.evaluate((at) => window.nightWatch.isScrolled(at), path);
    recording.reactions[`${place}: scroll ${path}`] = isMoved ? ["scrolls"] : [];
  }
}

/** Another state that is as plausible as the one it has. */
function otherState({ state }: State): string {
  const opposite: Record<string, string> = {
    on: "off",
    off: "on",
    open: "closed",
    closed: "open",
    locked: "unlocked",
    unlocked: "locked",
    home: "not_home",
    playing: "paused",
  };
  if (opposite[state]) return opposite[state];
  return Number.isNaN(Number(state)) || state === "" ? "off" : String(Number(state) + 7);
}

async function changeStates(
  session: Session,
  entities: string[],
  unsteady: ReadonlySet<string>,
): Promise<void> {
  const { client, page, recording, name: place, token, url } = session;
  const states = await client.call<State[]>("get_states");
  const write = async ({ entity_id: id, state, attributes }: State): Promise<void> => {
    const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    const body = JSON.stringify({ state, attributes });
    await fetch(`${url}/api/states/${id}`, { method: "POST", headers, body });
  };
  for (const id of entities.slice(0, LIMITS.entities)) {
    const original = states.find(({ entity_id }) => entity_id === id);
    if (!original) continue;
    for (const state of [otherState(original), "unavailable"]) {
      const before = await look(page);
      const change = (): Promise<void> => write({ ...original, state });
      const { effects } = await effectsAfter(session, before, change, unsteady);
      recording.reactions[`${place}: ${id} becomes ${state}`] = effects;
      await write(original);
      await settle(page, 250, 1_500);
    }
  }
}

/** The entities that the configuration names, or a few of the home for one that finds its own. */
function entitiesOf(dashboard: Subject["dashboard"]): string[] {
  const text = JSON.stringify(dashboard);
  const named = text.match(/\b(?!custom\b)[a-z_]+\.[a-z0-9_]+\b/g) ?? [];
  const own = ["light.living_ceiling", "sensor.living_temperature", "lock.front_lock"];
  return [...new Set("strategy" in dashboard ? [...named, ...own] : named)];
}

/** Places of the cards of the subject in the first view, one of each type. */
function editableCards(dashboard: Subject["dashboard"]): { type: string; path: number[] }[] {
  if ("strategy" in dashboard) return [];
  interface View {
    cards?: { type: string }[];
    sections?: { cards?: { type: string }[] }[];
  }
  const view = dashboard.views[0] as View | undefined;
  const places = [
    ...(view?.cards ?? []).map(({ type }, card) => ({ type, path: [0, card] })),
    ...(view?.sections ?? []).flatMap(({ cards = [] }, section) =>
      cards.map(({ type }, card) => ({ type, path: [0, section, card] })),
    ),
  ];
  const isFirst = ({ type }: { type: string }, index: number): boolean =>
    type.startsWith("custom:") && places.findIndex((other) => other.type === type) === index;
  return places.filter(isFirst).slice(0, LIMITS.editors);
}

async function openEditor(session: Session, dashboard: string, path: number[]): Promise<boolean> {
  const { page } = session;
  await open(session, dashboard, "?edit=1");
  await page.evaluate((at) => window.nightWatch.editCard(at), path);
  for (let attempt = 0; attempt < 15; attempt++) {
    await settle(page, 400, 1_500);
    if ((await page.evaluate(() => window.nightWatch.fields())).length) return true;
  }
  return false;
}

/** The names of the settings that differ between two configurations of a card. */
function changedSettings(before: object, after: object): string[] {
  const [old, now] = [before, after].map(
    (config) =>
      new Map(Object.entries(config).map(([name, value]) => [name, JSON.stringify(value)])),
  ) as [Map<string, string>, Map<string, string>];
  return [...new Set([...old.keys(), ...now.keys()])].filter(
    (name) => old.get(name) !== now.get(name),
  );
}

async function useEditor(session: Session, type: string, path: number[]): Promise<void> {
  const { page, recording, name: place } = session;
  const name = `${place}: editor of ${type}`;
  const isOpen = await openEditor(session, session.dashboard, path);
  if (!isOpen) {
    const { dialog } = await look(page);
    const works = await openEditor(session, CONTROL, [0, 0]);
    if (works) recording.reactions[`${name} opens`] = dialog ? ["opens without fields"] : [];
    else recording.unseen.push(`The ${name}: not even the one of a tile could be opened`);
    return;
  }
  recording.reactions[`${name} opens`] = ["shows fields"];
  await page.evaluate(() => window.nightWatch.unfold());
  await remember(session, `${place} editor of ${type}`);
  const fields = await page.evaluate(() => window.nightWatch.fields());
  let config: object = {};
  const saved = async (): Promise<string[]> => {
    await settle(page, 150, 700);
    const events = await page.evaluate(() => window.nightWatch.takeEvents());
    const last = events.filter(({ type }) => type === "config-changed").at(-1);
    if (!last) return [];
    const next = (JSON.parse(last.detail) as { config: object }).config;
    const settings = changedSettings(config, next);
    config = next;
    return settings;
  };
  await saved();
  for (const { key, type: kind, isForm } of fields.slice(0, LIMITS.fields)) {
    await page.evaluate(() => window.nightWatch.fields());
    const point = await page.evaluate((at) => window.nightWatch.pointOf(at), `field ${key}`);
    if (!point) continue;
    // Home Assistant exchanges its fields now and then, so each is tried in every way there is.
    const ways: (() => Promise<void>)[] = [
      () => page.mouse.click(point.x, point.y),
      async () => {
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
      },
      async () => {
        await page.mouse.click(point.x, point.y);
        await page.keyboard.press("End");
        await page.keyboard.type(kind === "number" ? "1" : "a");
        await page.keyboard.press("Tab");
      },
      async () => {
        await page.mouse.click(point.x, point.y);
        await sleep(300);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
      },
    ];
    // The list of a picker, such as the one for entities, opens slowly and starts at what is chosen
    // already. Of the second and the third that are found, one is something else.
    const pick = (position: number) => async (): Promise<void> => {
      await page.mouse.click(point.x, point.y);
      await sleep(900);
      await page.keyboard.type("e");
      await sleep(600);
      for (let step = 0; step < position; step++) await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
    };
    // Before the others, which may leave the list open.
    if (/combo/.test(kind)) ways.splice(2, 0, pick(2), pick(3));
    let settings: string[] = [];
    for (const way of ways) {
      await way();
      settings = await saved();
      if (settings.length) break;
    }
    const where = `${name}: ${isForm ? "form field" : "field"} ${key}`;
    recording.reactions[where] = settings.length ? ["changes the configuration"] : [];
    if ((await page.evaluate(() => window.nightWatch.fields())).length === 0) break;
  }
}

/** Leaves for another dashboard and comes back, as with the menu of Home Assistant. */
async function leaveAndReturn(session: Session, rest: Look): Promise<void> {
  const { page, recording, name: place } = session;
  await page.evaluate((path) => window.nightWatch.go(path), `/${CONTROL}/0`);
  await settle(page, 400, 3_000);
  await page.evaluate((path) => window.nightWatch.go(path), rest.path);
  await settle(page, 500, 4_000);
  const now = await look(page);
  const visible = ({ items }: Look): number =>
    items.filter((item) => item.visible && item.painted).length;
  const isBack = visible(now) >= visible(rest) * 0.8;
  recording.reactions[`${place}: leave and come back`] = isBack ? ["shows the same again"] : [];
}

const clean = (text: string): string =>
  text
    .replace(/https?:\/\/[^\s)]+?\/([^/\s)?]*)(\?[^\s):]*)?(:\d+)*/g, "$1")
    .replace(/[\w-]+\.[0-9a-f]{8,}\.js/g, "frontend.js")
    .replace(/\d+/g, "#")
    .split("\n")[0]!
    .slice(0, 300);

const DEPRECATED = /deprecat|will be removed|will stop working|no longer (?:be )?supported/i;

type Listened = Pick<Session, "page" | "recording" | "during">;

/** Collects what goes wrong on a page, and tells the subject from Home Assistant. */
function listen({ page, recording, during }: Listened, source: string, bundle: string): void {
  const add = (aspect: Problem["aspect"], text: string, isOwn: boolean): void => {
    recording.problems.push({ aspect, text: clean(text), isOwn, ...during });
  };
  page.on("pageerror", (error) =>
    add("exception", String(error.message), (error.stack ?? "").includes(bundle)),
  );
  page.on("console", (message) => {
    const isOwn = message.location().url.includes(bundle) || message.text().includes(bundle);
    const isAboutSubject = isOwn || message.text().toLowerCase().includes("custom card");
    if (DEPRECATED.test(message.text()) && isAboutSubject)
      recording.announced.push(clean(message.text()));
    else if (message.type() === "error" && !message.text().startsWith("Failed to load resource"))
      add("console", message.text(), isOwn);
  });
  page.on("response", (response) => {
    const { pathname } = new URL(response.url());
    if (response.status() < 400) return;
    const start = pathname.split("/").slice(0, 3).join("/");
    add("request", `${response.status()} ${pathname}`, source.includes(start));
  });
  page.on("websocket", (socket) => {
    const sent = new Map<number, string>();
    interface Message {
      id?: number;
      type?: string;
      domain?: string;
      service?: string;
      success?: boolean;
      error?: { code: string; message: string };
    }
    const messages = (payload: string | Buffer): Message[] =>
      [JSON.parse(String(payload)) as Message | Message[]].flat();
    socket.on("framesent", ({ payload }) => {
      for (const { id, type = "", domain, service } of messages(payload))
        if (id) sent.set(id, domain ? `${type} ${domain}.${service}` : type);
    });
    socket.on("framereceived", ({ payload }) => {
      for (const { id = 0, success, error } of messages(payload)) {
        if (success !== false) continue;
        const command = sent.get(id) ?? "";
        const isOwn = command.startsWith("call_service") || source.includes(command);
        add("command", `${command}: ${error?.code} ${error?.message}`, isOwn);
      }
    });
  });
}

/** Warnings in the log of Home Assistant that name the subject or an integration of its own. */
function announcementsIn(log: string, subject: Subject): string[] {
  const names = [subject.name, basename(subject.bundle, ".js")];
  // The invented home is part of this project, too.
  if (subject.hasBrowserTests) names.push("full_house_demo");
  return log
    .split("\n")
    .filter((line) => DEPRECATED.test(line))
    .filter((line) => names.some((name) => line.toLowerCase().includes(name.toLowerCase())))
    .map((line) => line.replace(/^\S+ \S+ /, "").slice(0, 400));
}

async function checkAvailable(
  session: Session,
  source: string,
  environment: string,
): Promise<void> {
  const { client, page, recording } = session;
  const uses = usesOf(source);
  const { members, variables, helpers } = await page.evaluate(
    (asked) => window.nightWatch.available(asked),
    uses,
  );
  const services = await client.call<Record<string, Record<string, object>>>("get_services");
  const commands: string[] = [];
  for (const command of uses.commands) {
    // A setting nobody knows, so that the command is refused before it does anything.
    const answer = await client.call(command, { night_watch: true }).then(
      () => "",
      (error: Error) => String((error.cause as Error).message),
    );
    if (!answer.includes("unknown_command")) commands.push(command);
  }
  const defined = elementsOf(environment);
  recording.available = {
    elements: uses.elements.filter((name) => defined.has(name)),
    commands,
    services: uses.services.filter((name) => {
      const [domain, service] = name.split(".") as [string, string];
      return Boolean(services[domain]?.[service]);
    }),
    members,
    variables,
    helpers,
  };
}

/** What is there after a load of the page itself, as often as it takes to tell luck from a break. */
async function loadDirectly(session: Session): Promise<void> {
  const { page, recording, name, dashboard } = session;
  const loads: Look[] = [];
  const moment = `${name} loaded directly`;
  let isEverShown = false;
  for (let load = 0; load < LOADS; load++) {
    session.during.load = { dashboard: name, number: load };
    const isShown = await open(session, dashboard);
    isEverShown ||= isShown;
    await sleep(1_000);
    loads.push(await look(page));
  }
  delete session.during.load;
  recording.loads[name] = loads;
  // Only what every load shows counts, so the last one will do.
  const picture = join(session.folder, `${moment.replace(/\W+/g, "-")}.png`);
  await page.screenshot({ path: picture });
  recording.pictures[moment] = picture;
  recording.reactions[`${name}: open directly`] = isEverShown ? ["shows the subject"] : [];
}

async function watchDashboard(session: Session, dashboard: Subject["dashboard"]): Promise<void> {
  const { page, recording, screen, name } = session;
  await resetHome(session);
  await loadDirectly(session);
  await enter(session);
  // A press of the dashboard before may have made it dark.
  await page.evaluate(() => window.nightWatch.setTheme(false));
  await sleep(1_500);
  const rest = await remember(session, `${name} at rest`);
  const unsteady = new Set(recording.unsteady[`${name} at rest`]);
  if (screen === "desktop") {
    const makeDark = (): Promise<void> => page.evaluate(() => window.nightWatch.setTheme(true));
    const { effects } = await effectsAfter(session, rest, makeDark, unsteady);
    recording.reactions[`${name}: dark mode`] = effects;
    await remember(session, `${name} in dark mode`);
    await page.evaluate(() => window.nightWatch.setTheme(false));
    await settle(page);
    await changeStates(session, entitiesOf(dashboard), unsteady);
  }
  await explore(session, rest, unsteady);
  if (screen === "desktop") {
    await leaveAndReturn(session, rest);
    for (const { type, path } of editableCards(dashboard)) await useEditor(session, type, path);
  }
}

async function watchScreen(
  context: BrowserContext,
  screen: Screen,
  subject: Subject,
  environment: string,
  base: Omit<Session, "page" | "devtools" | "screen" | "dashboard" | "name" | "during">,
): Promise<void> {
  const { recording } = base;
  const bundle = basename(subject.bundle);
  const source = readFileSync(subject.bundle, "utf8");
  await context.addInitScript(`(${installProbe.toString()})(${JSON.stringify(bundle)})`);
  const page = await context.newPage();
  const devtools = await context.newCDPSession(page);
  // Animations are over at once.
  await devtools.send("Animation.enable");
  await devtools.send("Animation.setPlaybackRate", { playbackRate: 1000 });
  const session: Session = {
    ...base,
    page,
    devtools,
    screen,
    dashboard: SUBJECT,
    name: screen,
    during: {},
  };
  listen(session, source, bundle);

  await open(session, CONTROL);
  const control = await look(page);
  if (!control.items.length && !control.around.includes("hui-view")) {
    recording.failures.push(`Home Assistant showed no dashboard on the ${screen}`);
    return;
  }
  recording.around[screen] = control.around;
  if (screen === "desktop") await checkAvailable(session, source, environment);

  await watchDashboard(session, subject.dashboard);
  if (subject.handMade) {
    const byHand = { ...session, dashboard: HAND_MADE, name: `${screen}, by hand` };
    await watchDashboard(byHand, subject.handMade);
  }
  Object.assign(recording.searched, await page.evaluate(() => window.nightWatch.searched()));
}

/** Shows a subject in one build and writes down everything that can be compared. */
export async function record(subject: Subject, build: Build, folder: string): Promise<Recording> {
  mkdirSync(folder, { recursive: true });
  const recording = emptyRecording();
  const root = mkdtempSync(join(tmpdir(), "night-watch-"));
  const log = join(folder, "home-assistant.log");
  let server: Server | undefined;
  let client: HomeAssistantClient | undefined;
  const browser = await chromium.launch();
  try {
    install(build.core.version, root, build.environment);
    server = await start(root, log, subject);
    const login = join(root, "login.json");
    const content: Record<string, object> = {
      [SUBJECT]: subject.dashboard,
      ...(subject.handMade && { [HAND_MADE]: subject.handMade }),
      [CONTROL]: { views: [{ cards: [CONTROL_CARD] }] },
    };
    const token = await setUp(server.url, Object.keys(content), login, (home, path) =>
      home.call("lovelace/config/save", { url_path: path, config: content[path] }),
    );
    client = await HomeAssistantClient.connect(server.url, token);
    const calls: ServiceCall[] = [];
    await client.subscribe<{ data: ServiceCall }>("call_service", ({ data }) => {
      // So the frontend reports its errors, which are noted elsewhere.
      if (data.domain !== "system_log" && data.service !== RELOAD.service) calls.push(data);
    });
    for (const screen of Object.keys(SCREENS) as Screen[]) {
      const context = await browser.newContext({
        ...SCREENS[screen],
        storageState: login,
        locale: "en-GB",
        timezoneId: "Europe/Zurich",
      });
      const base = { client, calls, recording, url: server.url, token, folder };
      await watchScreen(context, screen, subject, build.environment, base);
      await context.close();
    }
  } catch (error) {
    const { message, cause } = error as Error;
    recording.failures.push(`${message}${cause ? `: ${(cause as Error).message ?? cause}` : ""}`);
  } finally {
    client?.close();
    await browser.close();
    await server?.stop();
    rmSync(root, { recursive: true, force: true });
  }
  recording.announced.push(...announcementsIn(readFileSync(log, "utf8"), subject));
  recording.announced = [...new Set(recording.announced)];
  return recording;
}
