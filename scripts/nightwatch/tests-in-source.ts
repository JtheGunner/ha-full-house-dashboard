import { posix } from "node:path";
import ts from "typescript";

/** What is checked in one place, such as `expect(tile).toBeVisible()`. */
export interface Assertion {
  subject: string;
  /** `not.toBe`, `toHaveText` or the name of a helper such as `expectNoShift`. */
  matcher: string;
  expected: string;
  /** How many conditions, loops, functions, `try` and handlers of a failure lie around it. */
  nesting: number;
  /** Whether the test waits for it; without, a failure may come too late to count. */
  isAwaited: boolean;
  /** Whether the subject is a fixed value, so that the assertion says nothing. */
  isConstant: boolean;
}

/** One test, or everything in a file that is outside its tests. */
export interface Scope {
  assertions: Assertion[];
  /** How many conditions, loops and functions lie around the test itself. */
  registration: number;
  /** `skip`, `only` and the like, on the test or on a group around it. */
  modifiers: string[];
  /** Ways out of the test, or of a loop in it, before its end. */
  exits: number;
  /** Largest value and number of every limit, such as `timeout`, and what cannot be evaluated. */
  limits: Map<string, { largest: number; count: number; unknown: string[] }>;
}

export interface Origin {
  name: string;
  module?: string;
}

export interface TestsInSource {
  scopes: Map<string, Scope>;
  /** Every list of cases, by the name of the constant or the test; without a length when unknown. */
  cases: Map<string, { length?: number; text: string }>;
  constants: Map<string, string>;
  /** Number of cases of each table or loop that makes tests; none when it cannot be told. */
  tables: Map<string, number | undefined>;
  /** Where `test`, `expect` and the like come from: a module, or something in the file itself. */
  origins: Origin[];
}

/** Key of everything that is outside the tests. */
export const OUTSIDE = "";

/** A name that is only known when the code runs, as in `test[mode]`. */
const UNKNOWN = "a name that is not known";
const TEST_FUNCTIONS = new Set([
  ...["it", "test", "describe", "suite", "specify", "context"],
  ...["xit", "xtest", "xdescribe", "fit", "ftest", "fdescribe"],
]);
const MODIFIERS = new Set([
  ...["skip", "only", "fixme", "todo", "fails", "fail", "skipIf", "runIf", "slow", UNKNOWN],
]);
const HELPER = /^(expect|assert|check|verify)[A-Z]/;
const LIMIT =
  /timeout|toleran|threshold|retries|^retry$|maxDiff|max_diff|_(MAX|LIMIT)(_|$)|^(MAX|LIMIT)_/i;

const isCheckName = (name: string): boolean =>
  TEST_FUNCTIONS.has(name) || name === "expect" || name === "assert";

export const parse = (path: string, source: string): ts.SourceFile =>
  ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);

/** Names of `test.describe.only(...)`, from the first to the last, through calls in between. */
export function namesOf(node: ts.Node): string[] {
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isPropertyAccessExpression(node)) return [...namesOf(node.expression), node.name.text];
  if (ts.isElementAccessExpression(node)) {
    const { expression, argumentExpression: name } = node;
    return [...namesOf(expression), ts.isStringLiteralLike(name) ? name.text : UNKNOWN];
  }
  if (ts.isNonNullExpression(node)) return namesOf(node.expression);
  if (ts.isCallExpression(node)) return namesOf(node.expression);
  if (ts.isTaggedTemplateExpression(node)) return namesOf(node.tag);
  if (ts.isAwaitExpression(node) || ts.isParenthesizedExpression(node))
    return namesOf(node.expression);
  return [];
}

const textOf = (node: ts.Node): string => node.getText().replace(/\s+/g, " ").trim();
const textsOf = (nodes: readonly ts.Node[]): string => nodes.map(textOf).join(", ");

/** Value of `12 * 60_000`; the larger one of both where there is a choice. */
function numberIn(node: ts.Expression): number | undefined {
  if (ts.isNumericLiteral(node)) return Number(node.text.replaceAll("_", ""));
  if (ts.isParenthesizedExpression(node)) return numberIn(node.expression);
  if (ts.isConditionalExpression(node)) {
    const choices = [numberIn(node.whenTrue), numberIn(node.whenFalse)];
    return choices.every((value) => value !== undefined) ? Math.max(...choices) : undefined;
  }
  if (!ts.isBinaryExpression(node)) return undefined;
  const [left, right] = [numberIn(node.left), numberIn(node.right)];
  if (left === undefined || right === undefined) return undefined;
  switch (node.operatorToken.kind) {
    case ts.SyntaxKind.AsteriskToken:
      return left * right;
    case ts.SyntaxKind.SlashToken:
      return left / right;
    case ts.SyntaxKind.PlusToken:
      return left + right;
    case ts.SyntaxKind.MinusToken:
      return left - right;
    default:
      return undefined;
  }
}

/** Whether the value is the same on every run, as in `expect(true)`. */
function isConstant(nodes: readonly ts.Node[]): boolean {
  let hasName = false;
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) hasName = true;
    ts.forEachChild(node, visit);
  };
  nodes.forEach(visit);
  return !hasName;
}

const isFunction = (node: ts.Node | undefined): node is ts.ArrowFunction | ts.FunctionExpression =>
  !!node && (ts.isArrowFunction(node) || ts.isFunctionExpression(node));

/** `as const` and the like around a list do not matter. */
function listIn(node: ts.Expression | undefined): ts.ArrayLiteralExpression | undefined {
  if (!node) return undefined;
  if (ts.isArrayLiteralExpression(node)) return node;
  if (ts.isParenthesizedExpression(node)) return listIn(node.expression);
  if (ts.isNewExpression(node)) return listIn(node.arguments?.[0]);
  return ts.isAsExpression(node) || ts.isSatisfiesExpression(node)
    ? listIn(node.expression)
    : undefined;
}

/** Number of cases in a list, or in a constant of the same file. */
function casesIn(node: ts.Expression | undefined): number | undefined {
  const list = listIn(node);
  if (list) return list.elements.some(ts.isSpreadElement) ? undefined : list.elements.length;
  if (!node || !ts.isIdentifier(node)) return undefined;
  for (const statement of node.getSourceFile().statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const { declarations } = statement.declarationList;
    const found: ts.Expression | undefined = declarations.find(
      ({ name }) => name.getText() === node.text,
    )?.initializer;
    if (found && found !== node && !ts.isIdentifier(found)) return casesIn(found);
  }
  return undefined;
}

/** The call that begins the chain, `expect(tile)` of `expect(tile).not.toBe(3)`. */
function firstCall(node: ts.Expression): ts.CallExpression | undefined {
  let found: ts.CallExpression | undefined;
  let current: ts.Expression = node;
  for (;;) {
    if (ts.isCallExpression(current)) {
      found = current;
      current = current.expression;
    } else if (ts.isPropertyAccessExpression(current)) current = current.expression;
    else return found;
  }
}

function assertionOf(call: ts.CallExpression, nesting: number): Assertion | undefined {
  const [root, ...rest] = namesOf(call);
  if (!root) return undefined;
  const isAwaited = isWaitedFor(call);
  if (HELPER.test(root)) {
    const expected = textsOf(call.arguments);
    return { subject: "", matcher: root, expected, nesting, isAwaited, isConstant: false };
  }
  if (root !== "expect" && root !== "assert") return undefined;
  const first = firstCall(call);
  const isOneCall = !first || first === call;
  const subject = isOneCall ? call.arguments.slice(0, 1) : first.arguments;
  const expected = isOneCall ? call.arguments.slice(1) : call.arguments;
  return {
    subject: textsOf(subject),
    matcher: rest.join("."),
    expected: textsOf(expected),
    nesting,
    isAwaited,
    isConstant: isConstant(subject),
  };
}

/** Calls whose result hides that something in them failed. */
const FORGIVING = /^(allSettled|race|any)$/;
const LOGICAL = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]);

/** Whether the node may run never, more than once or without its failure counting. */
function isNested(node: ts.Node): boolean {
  const { parent } = node;
  if (ts.isFunctionLike(node)) return true;
  if (ts.isIterationStatement(parent, false)) return node === parent.statement;
  if (ts.isIfStatement(parent)) return node !== parent.expression;
  if (ts.isConditionalExpression(parent)) return node !== parent.condition;
  if (ts.isTryStatement(parent)) return node !== parent.finallyBlock;
  if (ts.isCaseOrDefaultClause(parent)) return true;
  if (ts.isPropertyAccessExpression(parent)) return /^(catch|then)$/.test(parent.name.text);
  if (ts.isCallExpression(parent) && node !== parent.expression)
    return FORGIVING.test(namesOf(parent).at(-1) ?? "");
  return (
    ts.isBinaryExpression(parent) && node === parent.right && LOGICAL.has(parent.operatorToken.kind)
  );
}

/** Whether the test waits for the call: `await`, `return`, or the whole body of an arrow function. */
function isWaitedFor(call: ts.Node): boolean {
  const { parent } = call;
  if (ts.isParenthesizedExpression(parent)) return isWaitedFor(parent);
  if (ts.isAwaitExpression(parent) || ts.isReturnStatement(parent)) return true;
  return ts.isArrowFunction(parent) && parent.body === call;
}

/** Everything about the tests of a file that could be loosened. */
export function testsIn(path: string, source: string): TestsInSource {
  const found: TestsInSource = {
    scopes: new Map(),
    cases: new Map(),
    constants: new Map(),
    tables: new Map(),
    origins: [],
  };
  const scopeOf = (key: string): Scope => {
    const scope = found.scopes.get(key) ?? {
      assertions: [],
      registration: 0,
      modifiers: [],
      exits: 0,
      limits: new Map(),
    };
    found.scopes.set(key, scope);
    return scope;
  };
  const noteLimit = (key: string, name: string, value: ts.Expression | undefined): void => {
    if (!value) return;
    const number = numberIn(value);
    const { limits } = scopeOf(key);
    const { largest, count, unknown } = limits.get(name) ?? { largest: 0, count: 0, unknown: [] };
    limits.set(name, {
      largest: Math.max(number ?? 0, largest),
      count: count + 1,
      unknown: number === undefined ? [...unknown, textOf(value)] : unknown,
    });
  };
  const noteCases = (key: string, value: ts.Expression): void => {
    const list = listIn(value);
    const length = list?.elements.some(ts.isSpreadElement) ? undefined : list?.elements.length;
    found.cases.set(key, { length, text: textOf(value) });
  };

  interface Place {
    titles: string[];
    /** Empty outside the tests. */
    test: string;
    modifiers: string[];
    nesting: number;
    registration: number;
    /** Inside a function of the test, where `return` does not end it. */
    isInFunction: boolean;
  }

  const visitTest = (call: ts.CallExpression, names: string[], place: Place): boolean => {
    const body = call.arguments.find(isFunction);
    const own = names.slice(1).filter((name) => MODIFIERS.has(name));
    if (/^[xf]/.test(names[0]!)) own.push(names[0]!);
    const title = call.arguments[0];
    if (!body || !title || title === body) {
      // `test.skip()` within a test, or `it.todo("...")`.
      scopeOf(place.test).modifiers.push(...own);
      if (body) ts.forEachChild(body, (child) => visit(child, place));
      return Boolean(own.length || body);
    }
    const titles = [...place.titles, textOf(title)];
    const isGroup = names.some((name) => /describe|suite|context/.test(name));
    const modifiers = [...place.modifiers, ...own];
    const key = titles.join(" › ");
    const table = ts.isCallExpression(call.expression) ? call.expression.arguments[0] : undefined;
    const isTable = call.expression.kind !== ts.SyntaxKind.Identifier && names.includes("each");
    const registration = place.registration + place.nesting + (isTable ? 1 : 0);
    const loop = ts.findAncestor(call, (node) => ts.isIterationStatement(node, false));
    if (isTable) found.tables.set(key, casesIn(table));
    else if (loop)
      found.tables.set(key, ts.isForOfStatement(loop) ? casesIn(loop.expression) : undefined);
    if (!isGroup) {
      const scope = scopeOf(key);
      scope.modifiers.push(...modifiers);
      scope.registration = Math.max(scope.registration, registration);
      const last = call.arguments.at(-1);
      if (last && last !== body && !ts.isObjectLiteralExpression(last) && call.arguments.length > 2)
        noteLimit(key, "timeout", last);
    }
    if (ts.isCallExpression(call.expression) && call.expression.arguments[0])
      noteCases(key, call.expression.arguments[0]);
    const inside = { titles, modifiers, registration, nesting: 0, isInFunction: false };
    const next: Place = { ...inside, test: isGroup ? OUTSIDE : key };
    for (const argument of call.arguments)
      if (argument !== body && argument !== title) visit(argument, next);
    ts.forEachChild(body, (child) => visit(child, next));
    return true;
  };

  /** Every way in which a name such as `expect` gets another meaning. */
  const noteOrigin = (node: ts.Node): void => {
    const note = (name: ts.Node | undefined, module?: string): void => {
      if (!name || !ts.isIdentifier(name) || !isCheckName(name.text)) return;
      found.origins.push({ name: name.text, module });
    };
    if (ts.isImportSpecifier(node)) {
      const { moduleSpecifier } = node.parent.parent.parent as ts.ImportDeclaration;
      const module = (moduleSpecifier as ts.StringLiteral).text;
      const isSameName = !node.propertyName || node.propertyName.text === node.name.text;
      const folder = path.split("/").slice(0, -1).join("/");
      const place = module.startsWith(".") ? posix.join(folder, module) : module;
      note(node.name, isSameName ? place.replace(/\.[cm]?[jt]s$/, "") : undefined);
    } else if (ts.isBinaryExpression(node)) {
      const isAssignment = node.operatorToken.kind === ts.SyntaxKind.EqualsToken;
      if (isAssignment) note(node.left);
    } else if (
      ts.isVariableDeclaration(node) ||
      ts.isBindingElement(node) ||
      ts.isParameter(node) ||
      ts.isFunctionDeclaration(node) ||
      ts.isClassDeclaration(node) ||
      ts.isImportClause(node) ||
      ts.isNamespaceImport(node) ||
      ts.isImportEqualsDeclaration(node)
    )
      note(node.name);
  };

  const visit = (node: ts.Node, outer: Place): void => {
    const place = isNested(node) ? { ...outer, nesting: outer.nesting + 1 } : outer;
    if (ts.isCallExpression(node)) {
      const names = namesOf(node);
      const isTest = TEST_FUNCTIONS.has(names[0] ?? "") && !ts.isCallExpression(node.parent);
      if (isTest && visitTest(node, names, place)) return;
      // `testInfo.skip()` and `testInfo.setTimeout()`.
      if (!isTest && MODIFIERS.has(names.at(-1) ?? "") && names.length > 1)
        scopeOf(place.test).modifiers.push(names.at(-1)!);
      if (names.length > 1 && names.at(-1) === "setTimeout" && names[0] !== "window")
        noteLimit(place.test, "timeout", node.arguments[0]);
      const { parent } = node;
      const isWithinChain =
        (ts.isPropertyAccessExpression(parent) || ts.isCallExpression(parent)) &&
        parent.expression === node &&
        // `.catch()` and `.then()` at the end are no matchers.
        !(ts.isPropertyAccessExpression(parent) && /^(catch|then)$/.test(parent.name.text));
      const isHandler = /^(catch|then|finally)$/.test(names.at(-1) ?? "");
      const assertion = isWithinChain || isHandler ? undefined : assertionOf(node, place.nesting);
      if (assertion) scopeOf(place.test).assertions.push(assertion);
    }
    const isExit = ts.isReturnStatement(node) || ts.isBreakOrContinueStatement(node);
    if (isExit && !place.isInFunction) scopeOf(place.test).exits += 1;
    if (ts.isShorthandPropertyAssignment(node) && LIMIT.test(node.name.text))
      noteLimit(place.test, node.name.text, node.name);
    if (ts.isPropertyAssignment(node)) {
      const name = node.name.getText();
      if (LIMIT.test(name)) noteLimit(place.test, name, node.initializer);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const name = node.name.text;
      if (LIMIT.test(name)) noteLimit(place.test, name, node.initializer);
      if (listIn(node.initializer)) noteCases(`${place.test} ${name}`.trim(), node.initializer);
      const isTopLevel = ts.isSourceFile(node.parent.parent.parent);
      if (isTopLevel && !isFunction(node.initializer))
        found.constants.set(name, textOf(node.initializer));
    }
    noteOrigin(node);
    const inner = ts.isFunctionLike(node) ? { ...place, isInFunction: true } : place;
    ts.forEachChild(node, (child) => visit(child, inner));
  };

  scopeOf(OUTSIDE);
  const start: Place = {
    titles: [],
    test: OUTSIDE,
    modifiers: [],
    registration: 0,
    nesting: 0,
    isInFunction: false,
  };
  ts.forEachChild(parse(path, source), (node) => visit(node, start));
  return found;
}

/** Whether a file makes, wraps or hands on `test`, `expect` or `assert`, so that it says what they do. */
export function definesChecks(path: string, source: string): boolean {
  if (testsIn(path, source).origins.some(({ module }) => !module)) return true;
  return parse(path, source).statements.some((statement) => {
    if (!ts.isExportDeclaration(statement)) return false;
    const { exportClause } = statement;
    // `export * from` may bring any of them along.
    if (!exportClause || !ts.isNamedExports(exportClause)) return true;
    return exportClause.elements.some(({ name }) => isCheckName(name.text));
  });
}

/** Whether a file says what `test`, `expect` or `assert` do, or uses one of them. */
export const concernsChecks = (path: string, source: string): boolean =>
  definesChecks(path, source) || testsIn(path, source).origins.length > 0;
