import { expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { loadedNames } from "./integration-names";

const named = (key: string): string => `Name of ${key}`;

it("tells every card that asked when the names are there, each once, and loads them once", async () => {
  const load = vi.fn(() => Promise.resolve(named));
  const hass = { ...fixtureHass({}, [], "nl"), loadBackendTranslation: load };
  const cards = [1, 2, 3].map(() => ({ requestUpdate: vi.fn() }));
  for (const card of cards) loadedNames(hass, card);
  // Drawn again while it waits, for another reason.
  loadedNames(hass, cards[0]!);
  await vi.waitFor(() => expect(cards[2]!.requestUpdate).toHaveBeenCalled());
  for (const card of cards) expect(card.requestUpdate).toHaveBeenCalledTimes(1);
  expect(load).toHaveBeenCalledTimes(1);
  expect(loadedNames(hass, cards[0]!).localize?.("x")).toBe("Name of x");
});

it("asks again after an error", async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error("gone")).mockResolvedValue(named);
  const hass = { ...fixtureHass({}, [], "da"), loadBackendTranslation: load };
  const card = { requestUpdate: vi.fn() };
  loadedNames(hass, card);
  await vi.waitFor(() => {
    loadedNames(hass, card);
    expect(load).toHaveBeenCalledTimes(2);
  });
  await vi.waitFor(() => expect(card.requestUpdate).toHaveBeenCalled());
});
