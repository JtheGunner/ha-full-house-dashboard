import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const FIXTURES = new URL("./fixtures/", import.meta.url).pathname;

export const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8"));

/** Answers every path with the file of that name in `answers`, and fails for all others. */
const GH = `#!/usr/bin/env node
const { existsSync, readFileSync } = require("node:fs");
const path = process.argv.at(-1).split("?")[0];
const file = process.env.FAKE_ROOT + "/answers/" + path.replaceAll("/", "_");
if (!existsSync(file)) { console.error("gh: Not Found (HTTP 404)"); process.exit(1); }
process.stdout.write(readFileSync(file));
`;

/** Installs by copying: the folder it is given, or \`core\` for a release. */
const UV = `#!/usr/bin/env node
const { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync } = require("node:fs");
const root = "FAKE_ROOT";
const args = process.argv.slice(2);
appendFileSync(root + "/uv.log", args.join(" ") + "\\n");
appendFileSync(root + "/uv-environment", JSON.stringify(process.env) + "\\n");
if (existsSync(root + "/uv-error")) {
  console.error(readFileSync(root + "/uv-error", "utf8"));
  process.exit(1);
}
const packages = (folder) => folder + "/lib/python3.14/site-packages/homeassistant";
if (args[0] === "venv") mkdirSync(packages(args.at(-1)), { recursive: true });
else {
  const target = packages(args[args.indexOf("--python") + 1]);
  const what = args.at(-1);
  if (what.startsWith("homeassistant==")) {
    cpSync(root + "/core/homeassistant", target, { recursive: true });
  } else if (existsSync(what + "/homeassistant")) {
    cpSync(what + "/homeassistant", target, { recursive: true });
  }
}
`;

const CORE_FILES = {
  "pyproject.toml": `[project]\nname = "homeassistant"\nversion = "2027.2.0.dev0"\nrequires-python = ">=3.14.2"\n`,
  ".python-version": "3.14.10\n",
  "homeassistant/const.py": `MAJOR_VERSION: Final = 2027\nMINOR_VERSION: Final = 2\nPATCH_VERSION: Final = "0.dev0"\n`,
  "homeassistant/bootstrap.py": `DEFAULT_INTEGRATIONS = {"backup", "frontend"}\n`,
  "homeassistant/generated/entity_platforms.py": `class EntityPlatforms(StrEnum):\n    INFRARED = "infrared"\n`,
  "homeassistant/auth/mfa_modules/totp.py": `REQUIREMENTS = ["pyotp==2.9.0", "PyQRCode==1.2.1"]\n`,
  "homeassistant/components/infrared/manifest.json": JSON.stringify({
    requirements: ["infrared-protocols==10.5.0"],
  }),
  "homeassistant/package_constraints.txt": "home-assistant-frontend==20261202.1\nPyYAML==6.0\n",
  "homeassistant/components/frontend/manifest.json": JSON.stringify({
    dependencies: ["http"],
    requirements: ["home-assistant-frontend==20261202.1"],
  }),
  "homeassistant/components/http/manifest.json": JSON.stringify({
    after_dependencies: ["backup"],
    requirements: ["aiohttp_cors==1.0"],
  }),
  "homeassistant/components/backup/manifest.json": JSON.stringify({
    dependencies: ["http"],
    requirements: ["cronsim==2.0"],
  }),
};

export function write(root: string, files: Record<string, string>): void {
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), content);
  }
}

export interface FakeWorld {
  root: string;
  cache: string;
  /** What `uv` was asked for, one line each. */
  asked: () => string[];
  answer: (path: string, content: string | Buffer) => void;
}

/** A folder with a small Home Assistant, and `gh` and `uv` that know nothing else. */
export function createFakeWorld(): FakeWorld {
  const root = mkdtempSync(join(tmpdir(), "night-watch-"));
  mkdirSync(join(root, "answers"));
  mkdirSync(join(root, "bin"));
  for (const [name, script] of Object.entries({ gh: GH, uv: UV })) {
    writeFileSync(join(root, "bin", name), script.replace('FAKE_ROOT";', `${root}";`), {
      mode: 0o755,
    });
  }
  write(join(root, "core"), CORE_FILES);
  const answer = (path: string, content: string | Buffer): void =>
    writeFileSync(join(root, "answers", path.replaceAll("/", "_")), content);
  const asked = (): string[] => readFileSync(join(root, "uv.log"), "utf8").trim().split("\n");
  return { root, cache: join(root, "cache"), asked, answer };
}

export const removeFakeWorld = ({ root }: FakeWorld): void =>
  rmSync(root, { recursive: true, force: true });

interface Listed {
  artifacts: { id: number; digest: string; created_at: string }[];
}

/** Lets GitHub deliver the recorded nights, each with the small Home Assistant in it. */
export function answerWithNights({ root, answer }: FakeWorld): void {
  const deliver = (repository: string, workflow: string, archive: (day: string) => Buffer) => {
    const path = `repos/home-assistant/${repository}/actions`;
    answer(
      `${path}/workflows/${workflow}/runs`,
      JSON.stringify(fixture(`${repository}-runs`), null, 2),
    );
    const pages = fixture(`${repository}-artifacts`) as Listed[];
    for (const artifact of pages.flatMap((page) => page.artifacts)) {
      const content = archive(artifact.created_at.slice(0, 10).replaceAll("-", ""));
      artifact.digest = `sha256:${createHash("sha256").update(content).digest("hex")}`;
      answer(`${path}/artifacts/${artifact.id}/zip`, content);
    }
    answer(`${path}/artifacts`, JSON.stringify(pages));
  };
  const zip = (folder: string, file: string): Buffer => {
    execFileSync("zip", ["-q", "-0", "archive.zip", file], { cwd: folder });
    const content = readFileSync(join(folder, "archive.zip"));
    rmSync(join(folder, "archive.zip"));
    return content;
  };
  const parts = join(root, "parts");
  const translation = "homeassistant/components/http/translations/en.json";
  write(parts, { [translation]: "{}" });
  execFileSync("tar", ["-czf", "translations.tar.gz", translation], { cwd: parts });
  deliver("core", "builder.yml", () => zip(parts, "translations.tar.gz"));
  deliver("frontend", "nightly.yaml", (day) => {
    const wheel = `home_assistant_frontend-${day}.0.dev0-py3-none-any.whl`;
    write(parts, { [wheel]: day });
    return zip(parts, wheel);
  });
  execFileSync("tar", ["-czf", "core.tar.gz", "core"], { cwd: root });
  const tarball = readFileSync(join(root, "core.tar.gz"));
  const pages = fixture("core-runs") as { workflow_runs: { head_sha: string }[] }[];
  for (const { head_sha } of pages.flatMap((page) => page.workflow_runs)) {
    answer(`repos/home-assistant/core/tarball/${head_sha}`, tarball);
  }
}
