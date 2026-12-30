import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../test/mount";
import { bathroom, RUNNING, washer, WASHER, withSocket } from "../../test/washer";
import { CLIMATE, FAN, MEDIA, MOWER, VACUUM } from "../core/features";
import type { HomeAssistant } from "../core/types";
import type { ActiveCard } from "./active-card";
import type { EntityCard } from "./entity-card";

const TV = "media_player.tv";
const FAN_ID = "fan.living";
const HEATING = "climate.heating";

const home = (...more: FixtureEntity[]): HomeAssistant =>
  fixtureHass({ living: "Living room" }, [
    { id: "light.living", area: "living" },
    {
      id: TV,
      state: "playing",
      area: "living",
      attributes: {
        friendly_name: "Television",
        media_title: "News",
        supported_features: MEDIA.PAUSE | MEDIA.PLAY | MEDIA.TURN_OFF,
      },
    },
    {
      id: FAN_ID,
      state: "on",
      area: "living",
      attributes: { friendly_name: "Fan", supported_features: FAN.TURN_ON | FAN.TURN_OFF },
    },
    ...more,
  ]);

type Listed = EntityCard & { config: { entity: string } };

const row = (hass: HomeAssistant, extra: object = {}): Promise<ActiveCard> =>
  mount<ActiveCard>("fh-active-card", { hass, config: { type: "", row: true, ...extra } });
const pieces = (card: Element): Listed[] => findAll<Listed>(card, ".row > *");
const ids = (card: Element): string[] => pieces(card).map(({ config }) => config.entity);

async function tell(card: ActiveCard, hass: HomeAssistant): Promise<void> {
  card.hass = hass;
  await card.updateComplete;
}

/** The round button of a piece. */
async function roundButton(card: ActiveCard, entity: string): Promise<HTMLButtonElement> {
  const piece = pieces(card).find(({ config }) => config.entity === entity)!;
  await piece.updateComplete;
  const own = piece.shadowRoot!.querySelector<HTMLButtonElement>(".action");
  if (own) return own;
  const toggle = find<EntityCard>(piece, "fh-switch");
  await toggle.updateComplete;
  return find<HTMLButtonElement>(toggle, "button");
}

beforeEach(() => void vi.useFakeTimers());

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
});

describe("fh-active-card as a row", () => {
  it("lists the same in the same order as the cards do", async () => {
    const hass = home(...washer(RUNNING, "washer", "living"));
    const cards = await mount<ActiveCard>("fh-active-card", { hass, config: { type: "" } });
    const listed = findAll<Listed>(cards, ".devices > *").map(({ config }) => config.entity);
    expect(ids(await row(hass))).toEqual(listed);
    expect(listed).toEqual([WASHER, TV, FAN_ID]);
    expect(findAll(cards, "[pill]")).toEqual([]);
  });

  it("keeps its place when nothing is active or no room is there", async () => {
    const hass = withState(withState(home(), TV, "off"), FAN_ID, "off");
    expect(textOf(find(await row(hass), ".strip > .empty"))).toBe("Nothing is active right now");
    const lost = await row(hass, { areas: ["gone"] });
    expect(textOf(find(lost, ".strip > .notice"))).toBe("This room no longer exists");
  });

  it("pauses and plays on, with the name of the device on the button", async () => {
    const hass = home();
    const calls = recordCalls(hass);
    const card = await row(hass);
    const button = await roundButton(card, TV);
    expect(button.getAttribute("aria-label")).toBe("Television: Pause");
    button.click();
    await tell(card, withState(hass, TV, "paused"));
    const play = await roundButton(card, TV);
    expect(play.getAttribute("aria-label")).toBe("Television: Play");
    play.click();
    expect(calls.map(({ service }) => service)).toEqual(["media_pause", "media_play"]);
  });

  it("switches what cannot be paused, with the switch of the card", async () => {
    const hass = withState(
      home({
        id: HEATING,
        state: "heat",
        area: "living",
        attributes: { hvac_action: "heating", temperature: 21, supported_features: 385 },
      }),
      TV,
      "on",
    );
    expect(385 & (CLIMATE.TURN_OFF | CLIMATE.TURN_ON)).toBe(384);
    const calls = recordCalls(hass);
    const card = await row(hass);
    for (const entity of [TV, HEATING, FAN_ID]) {
      const button = await roundButton(card, entity);
      expect(button.getAttribute("role")).toBe("switch");
      expect(button.getAttribute("aria-checked")).toBe("true");
      button.click();
    }
    expect(calls.map(({ domain, service }) => `${domain}.${service}`)).toEqual([
      "media_player.turn_off",
      "climate.turn_off",
      "fan.turn_off",
    ]);
  });

  it.each([
    ["vacuum.robot", "cleaning", VACUUM, "start"],
    ["vacuum.robot", "returning", VACUUM, "start"],
    ["lawn_mower.robot", "mowing", MOWER, "start_mowing"],
    ["lawn_mower.robot", "returning", MOWER, "start_mowing"],
  ])("pauses %s while it is %s, and lets it go on", async (id, works, can, start) => {
    const supported_features = can.PAUSE | can.START;
    const attributes = { friendly_name: "Robot", supported_features };
    const hass = home({ id, state: works, area: "living", attributes });
    const calls = recordCalls(hass);
    const card = await row(hass);
    const pause = await roundButton(card, id);
    expect(pause.getAttribute("aria-label")).toBe("Robot: Pause");
    pause.click();
    await tell(card, withState(hass, id, "paused"));
    const resume = await roundButton(card, id);
    expect(resume.getAttribute("aria-label")).toBe("Robot: Resume");
    resume.click();
    const [domain] = id.split(".");
    const data = { entity_id: id };
    expect(calls).toEqual([
      { domain, service: "pause", data },
      { domain, service: start, data },
    ]);
  });

  it.each([
    ["vacuum.robot", "cleaning", VACUUM.START],
    ["vacuum.robot", "returning", VACUUM.START],
    ["vacuum.robot", "paused", VACUUM.PAUSE],
    ["vacuum.robot", "error", VACUUM.START | VACUUM.PAUSE],
    ["lawn_mower.robot", "mowing", MOWER.START],
    ["lawn_mower.robot", "returning", MOWER.START],
    ["lawn_mower.robot", "paused", MOWER.PAUSE],
  ])("has no button for %s in the state %s with the features %i", async (id, state, features) => {
    const attributes = { supported_features: features };
    const piece = await mount<EntityCard>("fh-entity-card", {
      hass: home({ id, state, area: "living", attributes }),
      config: { type: "", entity: id },
      pill: true,
    });
    expect(findAll(piece, ".action, fh-switch")).toEqual([]);
  });

  it("leaves the card of a robot without a button", async () => {
    const attributes = { supported_features: VACUUM.START | VACUUM.PAUSE };
    const card = await mount<EntityCard>("fh-entity-card", {
      hass: home({ id: "vacuum.robot", state: "cleaning", area: "living", attributes }),
      config: { type: "", entity: "vacuum.robot" },
    });
    expect(findAll(card, "button")).toHaveLength(1);
  });

  it("has no button where a device offers no simple action, and never a slider", async () => {
    const vacuum = { id: "vacuum.robot", state: "cleaning", area: "living" };
    const card = await row(home(vacuum, ...washer(RUNNING, "washer", "living")));
    for (const piece of pieces(card)) await piece.updateComplete;
    const buttons = pieces(card).map((piece) => findAll(piece, "button, fh-switch").length);
    expect(ids(card)).toEqual([WASHER, TV, FAN_ID, "vacuum.robot"]);
    expect(buttons).toEqual([1, 2, 2, 1]);
    expect(pieces(card).flatMap((piece) => findAll(piece, "fh-slider, .progress"))).toEqual([]);
  });

  it("does not switch the socket of a machine", async () => {
    const piece = await mount<EntityCard>("fh-entity-card", {
      hass: withSocket(),
      config: { type: "", entity: "switch.plug" },
      pill: true,
    });
    expect(findAll(piece, "fh-switch, .action")).toEqual([]);
  });

  it("says how long a machine still takes, and opens the popup with a tap", async () => {
    const card = await row(bathroom(...washer({ ...RUNNING, time: undefined })));
    const [piece] = pieces(card);
    await piece!.updateComplete;
    const button = find(piece!, "button.cover");
    expect(textOf(button)).toBe("Washing machine Rinsing");
    button.click();
    expect(document.querySelector("fh-popup")).not.toBeNull();
  });

  it("neither adds nor removes anything under a finger and shortly after", async () => {
    const before = withState(home(), TV, "off");
    const card = await row(before);
    find(card, ".row").dispatchEvent(new Event("pointerdown", { bubbles: true }));
    const after = withState(withState(before, TV, "playing"), FAN_ID, "off");
    await tell(card, after);
    expect(ids(card)).toEqual([FAN_ID]);
    // What it shows is up to date all the same.
    const button = await roundButton(card, FAN_ID);
    expect(button.getAttribute("aria-checked")).toBe("false");

    window.dispatchEvent(new Event("pointerup"));
    vi.advanceTimersByTime(400);
    await card.updateComplete;
    expect(ids(card)).toEqual([FAN_ID]);
    vi.advanceTimersByTime(200);
    await card.updateComplete;
    expect(ids(card)).toEqual([TV]);
  });

  it("hears the end of a touch on a button that has gone since", async () => {
    const card = await row(home());
    const button = await roundButton(card, TV);
    button.dispatchEvent(new Event("pointerdown", { bubbles: true, composed: true }));
    await tell(card, withState(home(), TV, "off"));
    const tv = pieces(card).find(({ config }) => config.entity === TV)!;
    await tv.updateComplete;
    expect(button.isConnected).toBe(false);

    // The browser tells it to the button alone.
    button.dispatchEvent(new Event("touchend", { bubbles: true, composed: true }));
    vi.advanceTimersByTime(600);
    await card.updateComplete;
    expect(ids(card)).toEqual([FAN_ID]);
  });

  it("stands at its start again after nothing was active", async () => {
    const off = withState(withState(home(), TV, "off"), FAN_ID, "off");
    const card = await row(home());
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
      this: Element,
    ) {
      const index = pieces(card).indexOf(this as Listed);
      return (
        index < 0 ? { left: 0, right: 1000 } : { left: index * 100, right: index * 100 + 90 }
      ) as DOMRect;
    });
    const swiped = find(card, ".row");
    swiped.scrollLeft = 50;
    swiped.dispatchEvent(new Event("scroll"));
    await tell(card, off);
    expect(ids(card)).toEqual([]);
    await tell(card, withState(off, FAN_ID, "on"));
    await tell(card, home());
    expect(ids(card)).toEqual([TV, FAN_ID]);
    expect(find(card, ".row").scrollLeft).toBe(0);
  });

  it("does nothing while Home Assistant has it off the page, and is up to date afterwards", async () => {
    const card = await row(home());
    const place = card.parentElement!;
    card.remove();
    const draws = vi.spyOn(card as unknown as { render(): unknown }, "render");
    await tell(card, withState(home(), TV, "off"));
    expect(draws).not.toHaveBeenCalled();
    place.append(card);
    await card.updateComplete;
    expect(ids(card)).toEqual([FAN_ID]);
    card.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("takes a whole line, and only true or false", () => {
    const card = document.createElement("fh-active-card") as ActiveCard;
    card.setConfig({ type: "", row: true });
    expect(card.getGridOptions().columns).toBe("full");
    card.setConfig({ type: "" });
    expect(card.getGridOptions().columns).toBe(12);
    expect(() => card.setConfig({ type: "", row: "yes" } as never)).toThrow(/^Full House: row /);
  });
});
