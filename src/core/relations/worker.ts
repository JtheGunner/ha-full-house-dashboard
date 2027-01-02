/** Runs apart from the page. It gets the past in parts and answers once, with the relations. */
import type { ToWorker } from "./calculate";
import { findRelations } from "./find";
import type { Recording } from "./types";

let recording: Recording | undefined;

self.onmessage = ({ data }: MessageEvent<ToWorker>): void => {
  if (data.part === "entities") recording = data.recording;
  if (!recording) return;
  if (data.part === "changes") {
    const known = (recording.history[data.id] ??= []);
    for (const change of data.changes) known.push(change);
  }
  if (data.part === "end") self.postMessage(findRelations(recording));
};
