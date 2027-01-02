const ANSWER_MS = 15_000;

/** The connection may be gone without an error; nobody should wait for it for ever. */
export async function answerOf<T>(request: Promise<T>, silence: () => Error): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(silence()), ANSWER_MS);
  });
  try {
    return await Promise.race([request, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** Home Assistant refuses with `{ code, message }`, which is no `Error`. */
export const messageOf = (error: unknown): string =>
  typeof error === "object" && error !== null && "message" in error
    ? String(error.message)
    : String(error);
