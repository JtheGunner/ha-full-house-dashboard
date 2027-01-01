import ts from "typescript";
import { namesOf, OUTSIDE, parse, testsIn, type Assertion, type Scope } from "./tests-in-source.ts";

/** A file before and after the repair; one of both is missing when it was added or deleted. */
export interface ChangedFile {
  path: string;
  before?: string;
  after?: string;
}

export interface Review {
  /** Why the repair is turned down. */
  rejections: string[];
  /** What is allowed, but has to be looked at by a person. */
  flags: string[];
}

/** What a repair never touches: the watch itself, versions, and what decides whether a check passes. */
const PROTECTED: [RegExp, string][] = [
  [/^(scripts|test)\/nightwatch\/|^docs\/night-watch\.md$/, "the night watch itself"],
  [/^(CLAUDE|AGENTS)\.md$|^CODEOWNERS$/, "the rules of the repository"],
  [/(^|\/)\.[^/]+(\/|$)/, "workflows or the settings of a tool"],
  [/^hacs\.json$/, "the lowest supported version"],
  [/home-assistant-version\.txt$/, "the version the tests run with"],
  [/(^|\/)(package(-lock)?\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml)$/, "packages"],
  [/(^|\/)[\w.-]+\.config\.[cm]?[jt]s$|(^|\/)tsconfig[\w.-]*\.json$/, "the settings of the checks"],
];
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;
const TEST_FOLDER = /(^|\/)(tests?|__tests__|e2e|cypress)\//;
const SNAPSHOT = /\.snap$|(^|\/)__(image_)?snapshots__\/|-snapshots\//;
const BUILT = /^(dist|build)\//;
const CODE = /\.[cm]?[jt]sx?$/;

const isTest = (path: string): boolean => TEST_FILE.test(path);
const isTestSupport = (path: string): boolean =>
  !isTest(path) && (TEST_FOLDER.test(path) || /^dev\//.test(path));

const keyOf = ({ subject, matcher, expected }: Assertion): string =>
  JSON.stringify([subject, matcher, expected]);

/** What is in the first list and not in the second, counting how often. */
function missingFrom(list: Assertion[], other: Assertion[]): Assertion[] {
  const left = other.map(keyOf);
  return list.filter((assertion) => {
    const index = left.indexOf(keyOf(assertion));
    if (index >= 0) left.splice(index, 1);
    return index < 0;
  });
}

const sentence = ({ subject, matcher, expected }: Assertion): string =>
  `\`${subject ? `expect(${subject}).` : ""}${matcher}(${expected})\``;

/** What an assertion that is gone was turned into. */
function judgeMissing(gone: Assertion, added: Assertion[]): { rejection?: string; flag?: string } {
  const isSameMatcher = (other: Assertion): boolean => other.matcher === gone.matcher;
  const moved = added.find(
    (other) => isSameMatcher(other) && other.expected === gone.expected && !other.isConstant,
  );
  if (moved && gone.subject)
    return { flag: `looks at something else: ${sentence(gone)} is now ${sentence(moved)}` };
  const changed = added.find((other) => isSameMatcher(other) && other.subject === gone.subject);
  if (changed)
    return { rejection: `expects another value: ${sentence(gone)} is now ${sentence(changed)}` };
  const replaced = added.find((other) => other.subject === gone.subject);
  if (replaced)
    return {
      rejection: `checks in another way: ${sentence(gone)} is now ${sentence(replaced)}`,
    };
  return { rejection: `no longer checks ${sentence(gone)}` };
}

const count = (list: string[], name: string): number => list.filter((one) => one === name).length;

function compareScopes(before: Scope, after: Scope, isSpec: boolean): Review {
  const rejections: string[] = [];
  const flags: string[] = [];
  for (const name of new Set(after.modifiers))
    if (count(after.modifiers, name) > count(before.modifiers, name))
      rejections.push(`is marked with \`${name}\``);

  const added = missingFrom(after.assertions, before.assertions);
  for (const gone of missingFrom(before.assertions, after.assertions)) {
    const { rejection, flag } = judgeMissing(gone, added);
    if (rejection) rejections.push(rejection);
    if (flag) flags.push(flag);
  }
  const conditionsOf = (list: Assertion[], key: string): number =>
    list.filter((one) => keyOf(one) === key).reduce((sum, one) => sum + one.conditions, 0);
  for (const assertion of new Map(before.assertions.map((one) => [keyOf(one), one])).values()) {
    const key = keyOf(assertion);
    const isStillThere = after.assertions.some((one) => keyOf(one) === key);
    if (isStillThere && conditionsOf(after.assertions, key) > conditionsOf(before.assertions, key))
      rejections.push(`checks ${sentence(assertion)} only under a condition`);
  }
  if (after.returns > before.returns) rejections.push("can end before all is checked");

  for (const [name, limit] of after.limits) {
    const known = before.limits.get(name);
    if (known && limit.largest > known.largest)
      rejections.push(`raises \`${name}\` from ${known.largest} to ${limit.largest}`);
    else if (isSpec && limit.count > (known?.count ?? 0))
      rejections.push(`gets a \`${name}\` of its own`);
  }
  return { rejections, flags };
}

function reviewTests(changes: ChangedFile[]): Review {
  const rejections: string[] = [];
  const flags: string[] = [];
  const files = changes.filter(
    ({ path }) => CODE.test(path) && (isTest(path) || isTestSupport(path)),
  );
  const after = files.map(({ path, after: source = "" }) => ({ path, ...testsIn(path, source) }));
  for (const { path, before: source } of files) {
    if (source === undefined) continue;
    const isSpec = isTest(path);
    const before = testsIn(path, source);
    const same = after.find((file) => file.path === path)!;
    for (const [title, scope] of before.scopes) {
      const isOutside = title === OUTSIDE;
      const where = isOutside ? path : `${path}: the test ${title}`;
      // A test may move to another file, the code around the tests may not vanish.
      const now = isOutside
        ? same.scopes.get(title)
        : (same.scopes.get(title) ??
          after.find((file) => file.scopes.has(title))?.scopes.get(title));
      if (!now) {
        rejections.push(`${where} is deleted or has another name`);
        continue;
      }
      const review = compareScopes(scope, now, isSpec && !isOutside);
      rejections.push(...review.rejections.map((text) => `${where} ${text}`));
      flags.push(...review.flags.map((text) => `${where} ${text}`));
    }
    for (const [name, length] of before.cases) {
      const now = same.cases.get(name);
      if (now !== undefined && now < length)
        rejections.push(`${path}: \`${name}\` has ${now} instead of ${length} cases`);
    }
    for (const [name, value] of before.constants) {
      const now = same.constants.get(name);
      if (isSpec && now !== undefined && now !== value)
        flags.push(`${path}: \`${name}\` has another value`);
    }
  }
  // A new test that is skipped only pretends to be one.
  for (const { path, scopes } of after)
    for (const [title, { modifiers }] of scopes) {
      const isNew = !files.some(
        (file) => file.before !== undefined && testsIn(file.path, file.before).scopes.has(title),
      );
      if (isNew && modifiers.length)
        rejections.push(`${path}: the new test ${title} is marked with \`${modifiers[0]}\``);
    }
  return { rejections, flags };
}

const isNothing = (node: ts.Node | undefined): boolean =>
  !node || /^(undefined|null|void 0|false|nothing|""|''|\{\}|\(\{\}\)|\[\])$/.test(node.getText());

/** Statements that do nothing about an error but write it down or leave. */
const isIdle = (statement: ts.Statement): boolean =>
  ts.isEmptyStatement(statement) ||
  (ts.isReturnStatement(statement) && isNothing(statement.expression)) ||
  (ts.isExpressionStatement(statement) && namesOf(statement.expression)[0] === "console");

const SUPPRESSIONS: [RegExp, string][] = [
  [/@ts-(ignore|expect-error|nocheck)|eslint-disable/g, "turns a check off"],
  [
    /console\.(error|warn)\s*=[^=]|\bonerror\s*=[^=]|addEventListener\(\s*["'](error|unhandledrejection)["']/g,
    "catches errors for the whole page",
  ],
  [
    /navigator\.webdriver|HeadlessChrome|\bprocess\.env\b|import\.meta\.env/g,
    "asks whether it is being tested",
  ],
];
const INVISIBLE = /display:\s*none|visibility:\s*hidden|opacity:\s*0(?![.\d])/g;

const occurrences = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0;

/** Places where an error is dropped: an idle `catch`, or `.catch(() => undefined)`. */
function swallowedErrors(path: string, source: string): number {
  let found = 0;
  const visit = (node: ts.Node): void => {
    if (ts.isCatchClause(node) && node.block.statements.every(isIdle)) found += 1;
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "catch"
    ) {
      const [handler] = node.arguments;
      const body = handler && ts.isArrowFunction(handler) ? handler.body : undefined;
      if (body && (ts.isBlock(body) ? body.statements.every(isIdle) : isNothing(body))) found += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(path, source));
  return found;
}

/** The words of the code; on request without `?.` and without `if (...) return;`. */
function wordsOf(path: string, source: string, isWithoutGuards: boolean): string {
  const words: string[] = [];
  const visit = (node: ts.Node): void => {
    if (isWithoutGuards) {
      if (ts.isIfStatement(node) && !node.elseStatement) {
        const { thenStatement: then } = node;
        const statements = ts.isBlock(then) ? [...then.statements] : [then];
        if (statements.every(isIdle)) return;
      }
      if (node.kind === ts.SyntaxKind.QuestionDotToken) {
        if (ts.isPropertyAccessExpression(node.parent)) words.push(".");
        return;
      }
    }
    if (node.getChildCount() === 0) words.push(node.getText());
    else node.getChildren().forEach(visit);
  };
  visit(parse(path, source));
  return words.filter(Boolean).join(" ");
}

function reviewSources(changes: ChangedFile[]): Review {
  const rejections: string[] = [];
  const flags: string[] = [];
  const sources = changes.filter(
    ({ path }) => CODE.test(path) && !BUILT.test(path) && !isTest(path) && !isTestSupport(path),
  );
  const support = changes.filter(({ path }) => CODE.test(path) && isTestSupport(path));
  for (const { path, before = "", after = "" } of [...sources, ...support]) {
    const isSource = !isTestSupport(path);
    if (swallowedErrors(path, after) > swallowedErrors(path, before))
      (isSource ? rejections : flags).push(
        `${path} drops an error without doing anything about it`,
      );
    for (const [pattern, what] of SUPPRESSIONS) {
      // The setup of the tests is configured by the environment.
      if (!isSource && pattern.source.includes("process")) continue;
      if (occurrences(after, pattern) > occurrences(before, pattern))
        rejections.push(`${path} ${what}`);
    }
    if (isSource && occurrences(after, INVISIBLE) > occurrences(before, INVISIBLE))
      flags.push(`${path} makes something invisible`);
  }
  const wordsChanged = (isWithoutGuards: boolean): boolean =>
    sources.some(
      ({ path, before = "", after = "" }) =>
        wordsOf(path, before, isWithoutGuards) !== wordsOf(path, after, isWithoutGuards),
    );
  if (wordsChanged(false) && !wordsChanged(true))
    rejections.push("The change only keeps the error from showing, with `?.` or an early `return`");
  return { rejections, flags };
}

/**
 * Turns a repair down that loosens what it is checked with. It looks at the files alone and trusts
 * nothing that is said about them.
 */
export function guard(changes: ChangedFile[]): Review {
  const rejections: string[] = [];
  const flags: string[] = [];
  for (const { path, before, after } of changes) {
    const [, what] = PROTECTED.find(([pattern]) => pattern.test(path)) ?? [];
    if (what) rejections.push(`${path} is not to be changed: ${what}`);
    else if (SNAPSHOT.test(path) && before !== undefined)
      rejections.push(`${path} is a snapshot and has changed`);
    else if (isTest(path) && before !== undefined && after !== undefined)
      flags.push(`${path} is an existing test and has changed`);
    else if (isTestSupport(path)) flags.push(`${path} belongs to the setup of the tests`);
    const versions = /^## \[\d[^\]]*\]/gm;
    if (
      path === "CHANGELOG.md" &&
      occurrences(after ?? "", versions) !== occurrences(before ?? "", versions)
    )
      rejections.push(`${path} is not to get a new version`);
  }
  const tests = reviewTests(changes);
  const sources = reviewSources(changes);
  const hasSource = changes.some(({ path }) => /^src\//.test(path));
  const hasTest = changes.some(({ path }) => isTest(path));
  if (hasSource && !hasTest) flags.push("No test was added for the change");
  return {
    rejections: [...new Set([...rejections, ...tests.rejections, ...sources.rejections])],
    flags: [...new Set([...flags, ...tests.flags, ...sources.flags])],
  };
}
