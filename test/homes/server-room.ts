import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";
import { light, many } from "./parts";
import { disk, guest, host, speedTest, storage, storageServer } from "./topic-pages";

/** A cluster with virtual machines, a storage server with many datasets and a speed test. */
export const serverRoom = (): HomeAssistant =>
  fixtureHass({ office: "Office" }, [
    light("desk", "office"),
    ...many(2, (index) => host(`node_${index}`)),
    ...many(12, (index) => guest(`machine_${index}`, `node_${index % 2}`)),
    ...storage("pool", "node_0", 54),
    ...many(4, (index) => disk(`disk_${index}`, "node_0")),
    ...storageServer(),
    ...speedTest(),
  ]);
