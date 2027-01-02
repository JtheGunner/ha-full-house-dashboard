import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { asksToPress } from "./press";

describe("a button asks before it is pressed", () => {
  const asks = (key: string): boolean => {
    const hass = fixtureHass({}, [{ id: "button.thing", key, device: "thing", state: "unknown" }]);
    return asksToPress(hass, hass.states["button.thing"]!);
  };

  it.each([
    "restart",
    "factory_reset",
    "unlock",
    "trigger_alarm",
    "siren",
    "start_engine",
    "stop_print_job",
    "cancel_job",
    "print_abort",
    "homelink",
    "trigger_homelink",
    "garage_door",
    "enable_keyless_driving",
    "remote_start",
    "honk",
    "horn",
    "smoke_test",
    "bypass_all",
    "images_prune",
  ])("when it is %s", (key) => expect(asks(key)).toBe(true));

  it.each(["volume_up", "media_stop", "stop", "start", "cancel", "feed", "clean", "flash_lights"])(
    "but not when it is %s",
    (key) => expect(asks(key)).toBe(false),
  );
});
