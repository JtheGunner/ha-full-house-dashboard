/** Loads the pictures of own backgrounds from Home Assistant, and renews their addresses. */
import { isOwnAddress } from "./background";
import type { Picture } from "./background-paint";
import type { HomeAssistant } from "./types";

export type PictureHass = Pick<HomeAssistant, "states" | "callWS" | "connection">;

const HOUR_MS = 60 * 60 * 1000;
/** Home Assistant signs the address of a media source for this long. */
const VALID_FOR_MS = 24 * HOUR_MS;
const RENEW_AFTER_MS = 23 * HOUR_MS;
/** A failure can be short, such as while Home Assistant starts, and a wall tablet is never reloaded. */
const RETRY_AFTER_MS = 5 * 60 * 1000;

const MEDIA_SOURCE = "media-source://";
const IMAGE_ENTITY = "media-source://image/";

interface Entry {
  phase: "loading" | "ready" | "failed";
  /** What was asked for last: an address, or the id of a media source, whose address changes. */
  source: string;
  askedAt: number;
  picture?: Picture;
  /** Until when the picture may stay although it could not be renewed. */
  validUntil: number;
  /**
   * Read by nobody, but not to be removed: while it is held, the browser can probably paint the
   * picture again from memory, also when its address has expired.
   */
  element?: HTMLImageElement;
  /** Who wants to know when the picture is there; the same function counts once. */
  listeners: Set<() => void>;
}

/** One per picture of the configuration. */
let entries = new Map<string, Entry>();
/** The pictures of which a failure was reported. */
let reported = new Set<string>();
let followed = new WeakSet<object>();
/** Who wants to know of every picture that was loaded or could not be. */
const answerListeners = new Set<() => void>();

/** For tests. */
export function forgetPictures(): void {
  entries = new Map();
  reported = new Set();
  followed = new WeakSet();
}

/** Lets pictures that failed be asked for again at once: the connection is back, or a page was opened. */
export function retryPictures(): void {
  for (const [image, entry] of entries)
    if (entry.phase === "failed") {
      const picture = pictureOf(entry);
      // Without a source, the next question finds a new one.
      entries.set(image, { ...entry, phase: "ready", source: "", picture });
    }
}

function report(image: string, error: unknown): void {
  if (reported.has(image)) return;
  reported.add(image);
  console.warn(`Full House: the picture ${image} cannot be shown`, error);
}

/**
 * The still picture of an image entity; Home Assistant resolves its id to an endless stream. A new
 * picture changes the state and not always the address, so the state is part of it, as in Home
 * Assistant's own frontend. Nothing for an entity that is missing or unavailable.
 */
function stillOf(hass: PictureHass, entity: string): string | undefined {
  const state = hass.states[entity];
  const address = state?.attributes.entity_picture;
  if (!state || state.state === "unavailable" || typeof address !== "string") return undefined;
  const separator = address.includes("?") ? "&" : "?";
  return `${address}${separator}state=${encodeURIComponent(state.state)}`;
}

const sourceOf = (hass: PictureHass, image: string): string | undefined =>
  image.startsWith(IMAGE_ENTITY) ? stillOf(hass, image.slice(IMAGE_ENTITY.length)) : image;

const isMediaSource = (source: string): boolean => source.startsWith(MEDIA_SOURCE);

/** An address of this Home Assistant as a path; nothing for one of another host. */
function pathOf(address: unknown): string | undefined {
  if (typeof address !== "string") return undefined;
  if (isOwnAddress(address)) return address;
  const { origin } = window.location;
  if (!address.startsWith(`${origin}/`)) return undefined;
  const path = address.slice(origin.length);
  return isOwnAddress(path) ? path : undefined;
}

/** Such as `/api/camera_proxy_stream/…`: it never ends, so it would be loading forever. */
const isStream = (path: string): boolean => /^[^?#]*_proxy_stream\//.test(path);

async function resolve(hass: PictureHass, id: string): Promise<unknown> {
  if (!hass.callWS) throw new Error("Home Assistant cannot be asked");
  const answer = await hass.callWS<{ url?: unknown } | null>({
    type: "media_source/resolve_media",
    media_content_id: id,
  });
  return answer?.url;
}

async function decode(url: string): Promise<{ picture: Picture; element: HTMLImageElement }> {
  const element = new Image();
  element.src = url;
  await element.decode();
  const ratio = element.naturalWidth / element.naturalHeight;
  if (!Number.isFinite(ratio) || ratio <= 0) throw new Error("the picture has no size");
  return { picture: { url, ratio }, element };
}

function followConnection({ connection }: PictureHass): void {
  if (!connection?.addEventListener || followed.has(connection)) return;
  followed.add(connection);
  connection.addEventListener("ready", retryPictures);
}

async function load(hass: PictureHass, image: string, entry: Entry): Promise<void> {
  const { source, askedAt, listeners } = entry;
  const validUntil = isMediaSource(source) ? askedAt + VALID_FOR_MS : 0;
  const tell = (all: Set<() => void>): void => [...all].forEach((listener) => listener());
  const finish = (changes: Partial<Entry>): boolean => {
    // Forgotten meanwhile.
    if (entries.get(image) !== entry) return false;
    entries.set(image, { ...entry, ...changes, listeners: new Set() });
    return true;
  };
  try {
    const path = pathOf(isMediaSource(source) ? await resolve(hass, source) : source);
    if (!path) throw new Error("it has no address of this Home Assistant");
    if (isStream(path)) throw new Error("it is a stream and not a picture");
    const loaded = await decode(path);
    if (!finish({ phase: "ready", validUntil, ...loaded })) return;
  } catch (error) {
    if (!finish({ phase: "failed" })) return;
    report(image, error);
    followConnection(hass);
    tell(answerListeners);
    return;
  }
  // Outside, so that a mistake of a listener is not taken for one of the picture.
  tell(listeners);
  tell(answerListeners);
}

/** Calls `listener` after every attempt to load a picture, until the returned function is called. */
export function onPictureAnswer(listener: () => void): () => void {
  answerListeners.add(listener);
  return () => void answerListeners.delete(listener);
}

/** What is shown now: after a failure the old picture, but only as long as its address is valid. */
const pictureOf = ({ phase, validUntil, picture }: Entry): Picture | undefined =>
  phase === "failed" && Date.now() >= validUntil ? undefined : picture;

/** Whether nothing can be shown for the picture after the last attempt. Loads nothing. */
export function hasPictureFailed(hass: PictureHass, image: string): boolean {
  if (sourceOf(hass, image) === undefined) return true;
  const entry = entries.get(image);
  return entry?.phase === "failed" && pictureOf(entry) === undefined;
}

function isDue({ phase, source, askedAt }: Entry, wanted: string): boolean {
  // One that is loading may finish first, else an entity that changes often would never show any.
  if (phase === "loading") return false;
  if (source !== wanted) return true;
  const age = Date.now() - askedAt;
  if (phase === "failed") return age >= RETRY_AFTER_MS;
  return isMediaSource(source) && age >= RENEW_AFTER_MS;
}

/**
 * The picture when it is ready, the same object until there is another one; else starts loading and
 * calls `onReady` once it is. Every change of a state asks, so an address is renewed, and
 * a failed picture asked for again, without a timer.
 */
export function pictureFor(
  hass: PictureHass,
  image: string,
  onReady: () => void,
): Picture | undefined {
  const source = sourceOf(hass, image);
  if (source === undefined) {
    report(image, "the entity is unavailable");
    return undefined;
  }
  const known = entries.get(image);
  if (known && !isDue(known, source)) {
    if (known.phase === "loading") known.listeners.add(onReady);
    return pictureOf(known);
  }
  const picture = known && pictureOf(known);
  const entry: Entry = {
    phase: "loading",
    source,
    askedAt: Date.now(),
    picture,
    validUntil: known?.validUntil ?? 0,
    element: known?.element,
    listeners: new Set([onReady]),
  };
  entries.set(image, entry);
  void load(hass, image, entry);
  return picture;
}
