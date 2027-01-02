import { describe, expect, it } from "vitest";
import { hasKey } from "../../scripts/nightwatch/key-scan";

const KEY = "made-up-key/with+signs_0123456789-AbCdEf";
const base64 = (text: string): string => Buffer.from(text).toString("base64");

describe("the search for the key", () => {
  it.each([
    ["as it is", `const a = "${KEY}";`],
    [
      "over two lines of a patch",
      `+a("${KEY.slice(0, 15)}",
+"${KEY.slice(15)}")`,
    ],
    ["in base64", base64(KEY)],
    ["in base64 after one character", base64(`a${KEY}b`)],
    ["in base64 after two characters", base64(`ab${KEY}`)],
    ["in base64 for addresses", Buffer.from(`abc${KEY}?>`).toString("base64url")],
    ["in base64 that is wrapped", base64(`x${KEY}`).replace(/(.{16})/g, "$1\n")],
    ["as hex", Buffer.from(KEY).toString("hex").toUpperCase()],
    ["as escapes", [...Buffer.from(KEY)].map((one) => `\\x${one.toString(16)}`).join("")],
    ["encoded for an address", encodeURIComponent(KEY)],
    ["encoded as a whole", [...Buffer.from(KEY)].map((one) => `%${one.toString(16)}`).join("")],
    ["backwards", [...KEY].reverse().join("")],
  ])("finds it %s", (_, text) => {
    expect(hasKey(`before ${text} after`, KEY)).toBe(true);
    expect(hasKey(Buffer.from(`{"problem":${JSON.stringify(text)}}`), KEY)).toBe(true);
  });

  it("finds nothing in other texts", () => {
    expect(hasKey(`made-up-key ${base64("something else")} ${KEY.slice(0, -1)}`, KEY)).toBe(false);
  });

  it("does not pass when there is no key to look for", () => {
    expect(() => hasKey("text", "")).toThrow("no key");
  });
});
