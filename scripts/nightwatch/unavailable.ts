/**
 * Something outside did not deliver: a download failed, a service did not answer, or a build of a
 * night does not exist. It says nothing about the dashboard and is never reported as a break.
 */
export class UnavailableError extends Error {
  override name = "UnavailableError";
}
