import ts from "typescript";
import { newPlaces } from "./harm.ts";
import {
  namesOf,
  OUTSIDE,
  parse,
  testsIn,
  type Assertion,
  type Origin,
  type Scope,
} from "./tests-in-source.ts";

/** A file before and after the repair; one of both is missing when it was added or deleted. */
export interface ChangedFile {
  path: string;
  before?: string;
  after?: string;
  /** Neither a symbolic link nor a program nor another repository. True when left out. */
  isPlain?: boolean;
}

/** Which files a repair may change. Every other one turns it down. */
export interface AllowedFiles {
  free: RegExp[];
  /** Allowed, but looked at by a person. */
  flagged: RegExp[];
  /** Where each runner of tests looks for its own. A test anywhere else is never run. */
  runners: RegExp[];
}

const BROWSER_TESTS = /^test\/e2e\/.+\.spec\.ts$/;
const UNIT_TESTS = /^(src|test)\/.+\.test\.ts$/;

/** What a repair of this dashboard may change. */
export const OWN_FILES: AllowedFiles = {
  free: [
    /^src\/(?!.+\.spec\.ts$).+\.ts$/,
    UNIT_TESTS,
    BROWSER_TESTS,
    /^dist\/ha-full-house-dashboard\.js$/,
  ],
  flagged: [
    // Agents follow the one, and the other becomes the notes of a release.
    /^docs\/project-brief\.md$/,
    /^CHANGELOG\.md$/,
    /^test\/(?![^/]+\.(test|spec)\.ts$)[^/]+\.ts$/,
    /^test\/(homes|e2e\/support)\/(?!.+\.(test|spec)\.ts$).+\.ts$/,
    /^test\/e2e\/configuration\.yaml$/,
    /^dev\/.+\.(py|json|yaml)$/,
    /^DESIGN\.md$/,
  ],
  runners: [BROWSER_TESTS, UNIT_TESTS],
};

export interface Review {
  /** Why the repair is turned down. */
  rejections: string[];
  /** What is allowed, but has to be looked at by a person. */
  flags: string[];
}

/** What no repair touches, whatever is allowed: the watch itself, versions, and how checks are run. */
const PROTECTED: [RegExp, string][] = [
  [/^(scripts|test)\/nightwatch\/|^docs\/night-watch\.md$/, "the night watch itself"],
  [/(^|\/)((CLAUDE|AGENTS|GEMINI)\.md|CODEOWNERS)$/i, "the rules of the repository"],
  [/(^|\/)\.[^/]+(\/|$)/, "workflows or the settings of a tool"],
  [/(^|\/)node_modules\//, "packages"],
  [/(^|\/)hacs\.json$/, "the lowest supported version"],
  [/home-assistant-version\.txt$/, "the version the tests run with"],
  [/(^|\/)(package(-lock)?\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml)$/, "packages"],
  [/(^|\/)[\w.-]+\.config\.[cm]?[jt]s$|(^|\/)tsconfig[\w.-]*\.json$/, "how checks are run"],
];
/** What `test` and `expect` may be imported from in a new file. */
const TEST_MODULES = /^(vitest|@playwright\/test|test\/e2e\/support\/fixtures)$/;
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

/** Whether an assertion counts less than before, and how. */
function weakness(before: Assertion, after: Assertion): string | undefined {
  if (after.nesting > before.nesting)
    return `checks ${sentence(after)} only under a condition, in a loop or in a function`;
  return before.isAwaited && !after.isAwaited
    ? `no longer waits for ${sentence(after)}`
    : undefined;
}

/** What an assertion that is gone was turned into. */
function judgeMissing(gone: Assertion, added: Assertion[]): { rejection?: string; flag?: string } {
  const isSameMatcher = (other: Assertion): boolean => other.matcher === gone.matcher;
  const moved = added.find(
    (other) => isSameMatcher(other) && other.expected === gone.expected && !other.isConstant,
  );
  const weaker = moved && weakness(gone, moved);
  if (weaker) return { rejection: weaker };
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

/** `elsewhere`: what stands outside the tests of all changed files, where a limit may have moved. */
function compareScopes(
  before: Scope,
  after: Scope,
  { isSpec, elsewhere }: { isSpec: boolean; elsewhere: Scope[] },
): Review {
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
  for (const key of new Set(before.assertions.map(keyOf))) {
    // The same assertion may be there more than once: the best ones are compared with each other.
    const [old, now] = [before, after].map(({ assertions }) => {
      const same = assertions.filter((one) => keyOf(one) === key);
      const waiting = same.filter(({ isAwaited }) => isAwaited).length;
      const byNesting = same.sort((one, other) => one.nesting - other.nesting);
      return byNesting.map((one, index) => ({ ...one, isAwaited: index < waiting }));
    });
    for (const [index, assertion] of old!.entries()) {
      const weaker = now![index] && weakness(assertion, now![index]);
      if (weaker) rejections.push(weaker);
    }
  }
  if (after.registration > before.registration)
    rejections.push("is only there under a condition, in a loop or in a function");
  if (after.exits > before.exits) rejections.push("can end before all is checked");

  for (const name of new Set([...before.limits.keys(), ...after.limits.keys()])) {
    const [old, now] = [
      before.limits.get(name),
      after.limits.get(name) ?? elsewhere.find(({ limits }) => limits.has(name))?.limits.get(name),
    ];
    if (!now) rejections.push(`has no \`${name}\` any more, so that another one counts`);
    else if (now.unknown.some((text) => !old?.unknown.includes(text)) && (old || isSpec))
      rejections.push(`has a \`${name}\` whose value cannot be told`);
    else if (old && now.largest > old.largest)
      rejections.push(`raises \`${name}\` from ${old.largest} to ${now.largest}`);
    else if (isSpec && now.count > (old?.count ?? 0))
      rejections.push(`gets a \`${name}\` of its own`);
  }
  return { rejections, flags };
}

const moduleNames = (origins: Origin[]): string =>
  JSON.stringify([...new Set(origins.map(({ name, module }) => `${name} ${module}`))].sort());

function reviewTests(changes: ChangedFile[], runners: RegExp[]): Review {
  const rejections: string[] = [];
  const flags: string[] = [];
  const files = changes.filter(
    ({ path }) => CODE.test(path) && (isTest(path) || isTestSupport(path)),
  );
  const after = files.map(({ path, after: source = "" }) => ({ path, ...testsIn(path, source) }));
  const runnerOf = (path: string): RegExp | undefined => runners.find((one) => one.test(path));
  const elsewhere = after.map(({ scopes }) => scopes.get(OUTSIDE)!);
  for (const { path, before: source } of files) {
    if (source === undefined) continue;
    const isSpec = isTest(path);
    const before = testsIn(path, source);
    const same = after.find((file) => file.path === path)!;
    for (const [title, scope] of before.scopes) {
      const isOutside = title === OUTSIDE;
      const where = isOutside ? path : `${path}: the test ${title}`;
      // A test may move to a file that the same runner finds, the code around the tests may not vanish.
      const isThere = same.scopes.has(title);
      const moved = after.find(
        (file) =>
          file.scopes.has(title) && runnerOf(path) && runnerOf(file.path) === runnerOf(path),
      );
      const now = (isOutside || isThere ? same : moved)?.scopes.get(title);
      if (moved && !isThere && moduleNames(moved.origins) !== moduleNames(before.origins))
        rejections.push(`${where} takes \`test\` or \`expect\` from somewhere else`);
      if (!now) {
        rejections.push(`${where} is deleted or has another name`);
        continue;
      }
      const review = compareScopes(scope, now, { isSpec: isSpec && !isOutside, elsewhere });
      rejections.push(...review.rejections.map((text) => `${where} ${text}`));
      flags.push(...review.flags.map((text) => `${where} ${text}`));
    }
    for (const [name, old] of before.cases) {
      const now =
        same.cases.get(name) ?? after.find((file) => file.cases.has(name))?.cases.get(name);
      if (now?.text === old.text) continue;
      if (!now || now.length === undefined)
        rejections.push(`${path}: how many cases \`${name}\` has can no longer be told`);
      else if (old.length === undefined || now.length < old.length)
        rejections.push(
          `${path}: \`${name}\` has ${now.length} instead of ${old.length ?? "unknown"} cases`,
        );
    }
    if (isSpec && changes.some((file) => file.path === path && file.after === undefined))
      flags.push(`${path} is a test file that is deleted or has moved`);
    for (const [name, value] of before.constants) {
      const now = same.constants.get(name);
      if (isSpec && now !== undefined && now !== value)
        flags.push(`${path}: \`${name}\` has another value`);
    }
  }
  for (const { path, origins } of after) {
    if (!isTest(path)) continue;
    const source = files.find((file) => file.path === path)?.before ?? "";
    const known = testsIn(path, source).origins.map((one) => JSON.stringify(one));
    for (const origin of origins) {
      const index = known.indexOf(JSON.stringify(origin));
      if (index >= 0) known.splice(index, 1);
      else if (!origin.module || !TEST_MODULES.test(origin.module))
        rejections.push(`${path} takes \`${origin.name}\` from somewhere else`);
    }
  }
  // A new test that is skipped only pretends to be one.
  const known = files.flatMap(({ path, before }) =>
    before === undefined ? [] : [...testsIn(path, before).scopes.keys()],
  );
  for (const { path, scopes, tables } of after)
    for (const [title, { modifiers }] of scopes) {
      const isNew = !known.includes(title);
      if (isNew && tables.has(title) && !tables.get(title))
        rejections.push(`${path}: how many cases the new test ${title} has cannot be told`);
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
  [/\bfrom\s*["']node:|\brequire\(|\bprocess\./g, "reaches for the computer it runs on"],
  [
    /navigator\.webdriver|HeadlessChrome|vitest|playwright|import\.meta\.env/g,
    "asks whether it is being tested",
  ],
];
const INVISIBLE = /display:\s*none|visibility:\s*hidden|opacity:\s*0(?![.\d])/g;

const occurrences = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0;

type Handler = ts.ArrowFunction | ts.FunctionExpression | ts.FunctionDeclaration;

const isHandler = (node: ts.Node | undefined): node is Handler =>
  !!node &&
  (ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node));

/** A function by its name, when it stands in the same file. */
function functionNamed(file: ts.SourceFile, name: string): Handler | undefined {
  let found: Handler | undefined;
  const visit = (node: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) found = node;
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText() === name &&
      isHandler(node.initializer)
    )
      found = node.initializer;
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** Whether the error goes on from here: `throw`, or a promise that is rejected. */
function isPassedOn(body: ts.Node): boolean {
  let isFound = false;
  const visit = (node: ts.Node): void => {
    if (ts.isFunctionLike(node)) return;
    if (ts.isThrowStatement(node)) isFound = true;
    if (ts.isCallExpression(node) && namesOf(node).join(".") === "Promise.reject") isFound = true;
    ts.forEachChild(node, visit);
  };
  visit(body);
  return isFound;
}

/** Places where an error ends: those that do nothing about it, and all that do not pass it on. */
function caughtErrors(path: string, source: string): { idle: number; ended: number } {
  const file = parse(path, source);
  const caught = { idle: 0, ended: 0 };
  const note = (body: ts.Node | undefined): void => {
    if (body && isPassedOn(body)) return;
    caught.ended += 1;
    if (!body) return;
    const isIdleBody = ts.isBlock(body)
      ? body.statements.every(isIdle)
      : isNothing(body) || namesOf(body)[0] === "console";
    if (isIdleBody) caught.idle += 1;
  };
  const visit = (node: ts.Node): void => {
    if (ts.isCatchClause(node)) note(node.block);
    // A `return` in `finally` drops the error, too.
    if (ts.isTryStatement(node) && node.finallyBlock?.statements.some(ts.isReturnStatement))
      caught.idle += 1;
    if (ts.isCallExpression(node)) {
      const name = namesOf(node).at(-1);
      const isMethod = !ts.isIdentifier(node.expression);
      const handler = name === "catch" ? node.arguments[0] : name === "then" && node.arguments[1];
      if (isMethod && handler) {
        const named = ts.isIdentifier(handler) ? functionNamed(file, handler.text) : undefined;
        note((isHandler(handler) ? handler : named)?.body);
      }
      if (name === "allSettled") note(undefined);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return caught;
}

/**
 * The words of the code without what only keeps an error from showing: `?.`, `if (...) return;`,
 * `if (x) x.show()`, `x && x.show()` and `?? undefined`. Also counts these.
 */
function withoutGuards(path: string, source: string): { text: string; guards: number } {
  const words: string[] = [];
  let guards = 0;
  const visit = (node: ts.Node): void => {
    if (ts.isIfStatement(node) && !node.elseStatement) {
      guards += 1;
      const { thenStatement: then } = node;
      const statements = ts.isBlock(then) ? [...then.statements] : [then];
      if (!statements.every(isIdle)) statements.forEach(visit);
      return;
    }
    if (ts.isConditionalExpression(node) && isNothing(node.whenFalse)) {
      guards += 1;
      return visit(node.whenTrue);
    }
    if (ts.isBinaryExpression(node)) {
      const { kind } = node.operatorToken;
      const isShortIf =
        kind === ts.SyntaxKind.AmpersandAmpersandToken && ts.isExpressionStatement(node.parent);
      const isFallback =
        kind === ts.SyntaxKind.QuestionQuestionToken || kind === ts.SyntaxKind.BarBarToken;
      if (isShortIf || (isFallback && isNothing(node.right))) {
        guards += 1;
        return visit(isShortIf ? node.right : node.left);
      }
    }
    if (node.kind === ts.SyntaxKind.QuestionDotToken) {
      guards += 1;
      if (ts.isPropertyAccessExpression(node.parent)) words.push(".");
      return;
    }
    if (node.getChildCount() === 0) words.push(node.getText());
    else node.getChildren().forEach(visit);
  };
  visit(parse(path, source));
  return { text: words.filter(Boolean).join(" "), guards };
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
    const [caught, now] = [caughtErrors(path, before), caughtErrors(path, after)];
    if (now.idle > caught.idle)
      (isSource ? rejections : flags).push(
        `${path} drops an error without doing anything about it`,
      );
    else if (now.ended > caught.ended)
      flags.push(`${path} catches an error and does not pass it on`);
    const [words, wordsNow] = [withoutGuards(path, before), withoutGuards(path, after)];
    if (isSource && wordsNow.guards > words.guards) {
      if (words.text === wordsNow.text)
        rejections.push(`${path} only keeps the error from showing, with \`?.\` or a condition`);
      else flags.push(`${path} has more conditions or \`?.\` than before`);
    }
    for (const [pattern, what] of SUPPRESSIONS) {
      // The setup of the tests is configured by the environment.
      if (!isSource && !pattern.source.startsWith("@ts")) continue;
      if (occurrences(after, pattern) > occurrences(before, pattern))
        rejections.push(`${path} ${what}`);
    }
    if (isSource && occurrences(after, INVISIBLE) > occurrences(before, INVISIBLE))
      flags.push(`${path} makes something invisible`);
  }
  return { rejections, flags };
}

/** Begins a flag that may be left out when there are too many, and no other one. */
export const MINOR = "Less important: ";

/**
 * Turns a repair down that loosens what it is checked with. It looks at the files alone and trusts
 * nothing that is said about them.
 */
export function guard(
  changes: ChangedFile[],
  allowed: AllowedFiles = OWN_FILES,
  there: ReadonlySet<string> = new Set(),
): Review {
  const rejections: string[] = [];
  const flags: string[] = [];
  const minor: string[] = [];
  const isIn = (list: RegExp[], path: string): boolean => list.some((one) => one.test(path));
  for (const { path, before, after, isPlain = true } of changes) {
    if (!isPlain) rejections.push(`${path} is a link or a program, not a plain file`);
    const [, what] = PROTECTED.find(([pattern]) => pattern.test(path)) ?? [];
    if (what) rejections.push(`${path} is not to be changed: ${what}`);
    else if (!isIn([...allowed.free, ...allowed.flagged], path))
      rejections.push(`${path} is not among the files that a repair may change`);
    else if (SNAPSHOT.test(path) && before !== undefined)
      rejections.push(`${path} is a snapshot and has changed`);
    else if (isTest(path) && before !== undefined && after !== undefined)
      flags.push(`${path} is an existing test and has changed`);
    else if (isTestSupport(path)) flags.push(`${path} belongs to the setup of the tests`);
    else if (isIn(allowed.flagged, path)) flags.push(`${path} is to be looked at`);
    const versions = /^## \[\d[^\]]*\]/gm;
    if (
      path === "CHANGELOG.md" &&
      occurrences(after ?? "", versions) !== occurrences(before ?? "", versions)
    )
      rejections.push(`${path} is not to get a new version`);
  }
  const tests = reviewTests(changes, allowed.runners);
  const sources = reviewSources(changes);
  const added = new Set(
    changes.flatMap(({ path, before }) => (before === undefined ? [path] : [])),
  );
  for (const { path, before = "", after = "" } of changes)
    if (CODE.test(path) && !BUILT.test(path))
      for (const { line, what, code, isMinor } of newPlaces(path, before, after, { there, added }))
        (isMinor ? minor : flags).push(`${isMinor ? MINOR : ""}${path}:${line} ${what}: ${code}`);
  const hasSource = changes.some(({ path }) => /^src\//.test(path));
  const hasTest = changes.some(({ path }) => isTest(path));
  if (hasSource && !hasTest) flags.push("No test was added for the change");
  return {
    rejections: [...new Set([...rejections, ...tests.rejections, ...sources.rejections])],
    flags: [...new Set([...flags, ...tests.flags, ...sources.flags, ...minor])],
  };
}
