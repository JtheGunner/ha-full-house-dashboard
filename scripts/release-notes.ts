import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** The section of a version in the changelog, without its heading. Throws when there is none. */
export function releaseNotes(changelog: string, tag: string): string {
  const version = tag.replace(/^v/, "");
  const [, ...sections] = changelog.split(/^## /m);
  const section = sections.find((text) => text.startsWith(`[${version}]`));
  const notes = section?.slice(section.indexOf("\n")).trim();
  if (!notes) throw new Error(`CHANGELOG.md says nothing about ${version}`);
  return notes;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const changelog = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
  console.log(releaseNotes(changelog, process.argv[2] ?? ""));
}
