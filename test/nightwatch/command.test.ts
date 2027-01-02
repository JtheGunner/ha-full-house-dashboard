import { describe, expect, it, vi } from "vitest";
import { plainEnvironment, run } from "../../scripts/nightwatch/command";

describe("a program", () => {
  it("is always waited for, also when many end at once", async () => {
    const all = await Promise.all(Array.from({ length: 30 }, () => run(["sh", "-c", "echo done"])));
    expect(all.every(({ code, stdout }) => code === 0 && stdout === "done\n")).toBe(true);
  });

  it("does not keep us waiting with something that holds its output open", async () => {
    const start = Date.now();
    const { stdout } = await run(["sh", "-c", "echo done; sleep 30 &"]);
    expect(stdout).toBe("done\n");
    expect(Date.now() - start).toBeLessThan(20_000);
  }, 30_000);

  it("is ended when the time is up", async () => {
    expect(await run(["sleep", "30"], { seconds: 0.2 })).toMatchObject({ isTimedOut: true });
  });

  it("says by what it was ended", async () => {
    expect(await run(["sh", "-c", "kill -9 $$"])).toMatchObject({ signal: "SIGKILL" });
    expect(await run(["true"])).not.toHaveProperty("signal");
  });

  it("gets no secrets along", () => {
    vi.stubEnv("GH_TOKEN", "secret");
    expect(plainEnvironment({ MORE: "1" })).toMatchObject({ MORE: "1" });
    expect(plainEnvironment()).not.toHaveProperty("GH_TOKEN");
    vi.unstubAllEnvs();
  });
});
