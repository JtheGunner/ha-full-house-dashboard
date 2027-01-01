import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light } from "./parts";
import { device, RATE, sizeOf } from "./topic-pages";

/** A router that counts what went through it: nothing in this home stores or serves anything. */
export const onlyRouter = (): HomeAssistant =>
  fixtureHass({ hall: "Hall" }, [
    light("lamp", "hall"),
    ...device("router", "mystery_router", [
      ["gb_sent", 812, sizeOf("GB")],
      ["gb_received", 4210, sizeOf("GB")],
      ["kb_s_sent", 40, RATE],
      ["kb_s_received", 900, RATE],
      ["external_ip", "192.0.2.7"],
    ]),
  ]);
