import { describe, expect, it, vi } from "vitest";
import { plainEnvironment, run } from "../../scripts/nightwatch/command";

describe("a program", () => {
  it("is always waited for, also when many end at once", async () => {
    const all = await Promise.all(Array.from({ length: 30 }, () => run(["sh", "-c", "echo done"])));
    expect(all.every(({ code, stdout }) => code === 0 && stdout === "done\n")).toBe(true);
  });

  it("adds no listener of its own to our end, for Node warns of more than ten", async () => {
    const before = process.listenerCount("exit");
    const all = Array.from({ length: 15 }, () => run(["sleep", "0.2"]));
    expect(process.listenerCount("exit")).toBeLessThanOrEqual(before + 1);
    await Promise.all(all);
    expect(process.listenerCount("exit")).toBeLessThanOrEqual(before);
  });

  it("is forgotten when it cannot be started", async () => {
    const before = process.listenerCount("exit");
    await expect(run(["no-such-program"])).rejects.toThrow("ENOENT");
    await vi.waitFor(() => expect(process.listenerCount("exit")).toBe(before));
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
