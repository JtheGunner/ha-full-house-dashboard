import { describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { automaticTap, runTap, type CardAction } from "./card-actions";

const hassWithSpy = () => {
  const callService = vi.fn(async () => undefined);
  return { hass: { ...fixtureHass({}, []), callService }, callService };
};

describe("automaticTap", () => {
  it.each([
    ["light.a", "light", "toggle"],
    ["scene.a", "scene", "turn_on"],
    ["script.a", "script", "turn_on"],
    ["button.a", "button", "press"],
    ["input_button.a", "input_button", "press"],
  ])("%s calls %s.%s", (entity_id, domain, service) => {
    const { hass, callService } = hassWithSpy();
    const openPopup = vi.fn();
    automaticTap(hass, entity_id, openPopup);
    expect(callService).toHaveBeenCalledExactlyOnceWith(domain, service, { entity_id });
    expect(openPopup).not.toHaveBeenCalled();
  });

  it("opens the popup for everything else", () => {
    const { hass, callService } = hassWithSpy();
    const openPopup = vi.fn();
    automaticTap(hass, "climate.a", openPopup);
    expect(openPopup).toHaveBeenCalledOnce();
    expect(callService).not.toHaveBeenCalled();
  });
});

describe("runTap", () => {
  const run = (action?: CardAction, entityId: string | undefined = "light.a") => {
    const { hass, callService } = hassWithSpy();
    const automatic = vi.fn();
    const openPopup = vi.fn();
    const events: CustomEvent[] = [];
    const node = document.createElement("div");
    node.addEventListener("hass-action", (event) => events.push(event as CustomEvent));
    runTap(node, hass, { entityId, action, automatic, openPopup });
    return { automatic, openPopup, events, callService };
  };

  it("leaves it to the card without an action", () => {
    const { automatic, openPopup, events, callService } = run();
    expect(automatic).toHaveBeenCalledOnce();
    expect(openPopup).not.toHaveBeenCalled();
    expect(events).toEqual([]);
    expect(callService).not.toHaveBeenCalled();
  });

  it("opens our popup for more-info", () => {
    const own = run({ action: "more-info" });
    expect(own.openPopup).toHaveBeenCalledExactlyOnceWith("light.a");
    expect(own.events).toEqual([]);
    const other = run({ action: "more-info", entity: "light.b" });
    expect(other.openPopup).toHaveBeenCalledExactlyOnceWith("light.b");
  });

  it("does nothing for none", () => {
    const { automatic, openPopup, events } = run({ action: "none" });
    expect(automatic).not.toHaveBeenCalled();
    expect(openPopup).not.toHaveBeenCalled();
    expect(events).toEqual([]);
  });

  it("hands every other action to Home Assistant", () => {
    const action = { action: "navigate", navigation_path: "/energy" };
    const { automatic, openPopup, events } = run(action);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ bubbles: true, composed: true });
    expect(events[0]!.detail).toEqual({
      config: { entity: "light.a", tap_action: action },
      action: "tap",
    });
    expect(automatic).not.toHaveBeenCalled();
    expect(openPopup).not.toHaveBeenCalled();
  });
});
