import ts from "typescript";

/** What is checked in one place, such as `expect(tile).toBeVisible()`. */
export interface Assertion {
  subject: string;
  /** `not.toBe`, `toHaveText` or the name of a helper such as `expectNoShift`. */
  matcher: string;
  expected: string;
  /** How many conditions, `try` and `catch` lie around it. */
  conditions: number;
  /** Whether the subject is a fixed value, so that the assertion says nothing. */
  isConstant: boolean;
}

/** One test, or everything in a file that is outside its tests. */
export interface Scope {
  assertions: Assertion[];
  /** `skip`, `only` and the like, on the test or on a group around it. */
  modifiers: string[];
  /** Ways out of the test before its end. */
  returns: number;
  /** Largest value and number of every limit, such as `timeout`. */
  limits: Map<string, { largest: number; count: number }>;
}

export interface TestsInSource {
  scopes: Map<string, Scope>;
  /** Length of every list of cases, by the name of the constant or the test. */
  cases: Map<string, number>;
  constants: Map<string, string>;
}

/** Key of everything that is outside the tests. */
export const OUTSIDE = "";

const TEST_FUNCTIONS = new Set([
  ...["it", "test", "describe", "suite", "specify", "context"],
  ...["xit", "xtest", "xdescribe", "fit", "ftest", "fdescribe"],
]);
const MODIFIERS = new Set([
  ...["skip", "only", "fixme", "todo", "fails", "fail", "skipIf", "runIf", "slow"],
]);
const HELPER = /^(expect|assert|check|verify)[A-Z]/;
const LIMIT =
  /timeout|toleran|threshold|retries|^retry$|maxDiff|max_diff|_(MAX|LIMIT)(_|$)|^(MAX|LIMIT)_/i;

export const parse = (path: string, source: string): ts.SourceFile =>
  ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);

/** Names of `test.describe.only(...)`, from the first to the last, through calls in between. */
export function namesOf(node: ts.Node): string[] {
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isPropertyAccessExpression(node)) return [...namesOf(node.expression), node.name.text];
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
  return ts.isAsExpression(node) || ts.isSatisfiesExpression(node)
    ? listIn(node.expression)
    : undefined;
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

function assertionOf(call: ts.CallExpression, conditions: number): Assertion | undefined {
  const [root, ...rest] = namesOf(call);
  if (!root) return undefined;
  if (HELPER.test(root)) {
    const expected = textsOf(call.arguments);
    return { subject: "", matcher: root, expected, conditions, isConstant: false };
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
    conditions,
    isConstant: isConstant(subject),
  };
}

/** Whether the node is run only sometimes, or its failure is caught, because of its parent. */
function isConditional(node: ts.Node): boolean {
  const { parent } = node;
  if (ts.isIfStatement(parent)) return node !== parent.expression;
  if (ts.isConditionalExpression(parent)) return node !== parent.condition;
  if (ts.isTryStatement(parent)) return node !== parent.finallyBlock;
  if (ts.isCaseClause(parent)) return true;
  if (ts.isPropertyAccessExpression(parent)) return parent.name.text === "catch";
  return (
    ts.isBinaryExpression(parent) &&
    node === parent.right &&
    [
      ts.SyntaxKind.AmpersandAmpersandToken,
      ts.SyntaxKind.BarBarToken,
      ts.SyntaxKind.QuestionQuestionToken,
    ].includes(parent.operatorToken.kind)
  );
}

/** Everything about the tests of a file that could be loosened. */
export function testsIn(path: string, source: string): TestsInSource {
  const found: TestsInSource = { scopes: new Map(), cases: new Map(), constants: new Map() };
  const scopeOf = (key: string): Scope => {
    const scope = found.scopes.get(key) ?? {
      assertions: [],
      modifiers: [],
      returns: 0,
      limits: new Map(),
    };
    found.scopes.set(key, scope);
    return scope;
  };
  const noteLimit = (key: string, name: string, value: ts.Expression | undefined): void => {
    const number = value && numberIn(value);
    if (number === undefined) return;
    const { limits } = scopeOf(key);
    const known = limits.get(name);
    limits.set(name, {
      largest: Math.max(number, known?.largest ?? number),
      count: (known?.count ?? 0) + 1,
    });
  };

  interface Place {
    titles: string[];
    /** Empty outside the tests. */
    test: string;
    modifiers: string[];
    conditions: number;
    /** Inside a function of the test, where `return` does not end it. */
    isNested: boolean;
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
    if (!isGroup) {
      scopeOf(key).modifiers.push(...modifiers);
      noteLimit(key, "timeout", call.arguments.at(-1));
    }
    const cases = ts.isCallExpression(call.expression) && listIn(call.expression.arguments[0]);
    if (cases) found.cases.set(key, cases.elements.length);
    const inside = { titles, modifiers, conditions: 0, isNested: false };
    const next: Place = { ...inside, test: isGroup ? OUTSIDE : key };
    for (const argument of call.arguments)
      if (argument !== body && argument !== title) visit(argument, next);
    ts.forEachChild(body, (child) => visit(child, next));
    return true;
  };

  const visit = (node: ts.Node, outer: Place): void => {
    const place = isConditional(node) ? { ...outer, conditions: outer.conditions + 1 } : outer;
    if (ts.isCallExpression(node)) {
      const names = namesOf(node);
      const isTest = TEST_FUNCTIONS.has(names[0] ?? "") && !ts.isCallExpression(node.parent);
      if (isTest && visitTest(node, names, place)) return;
      const { parent } = node;
      const isWithinChain =
        (ts.isPropertyAccessExpression(parent) || ts.isCallExpression(parent)) &&
        parent.expression === node &&
        // `.catch()` and `.then()` at the end are no matchers.
        !(ts.isPropertyAccessExpression(parent) && /^(catch|then)$/.test(parent.name.text));
      const isHandler = /^(catch|then|finally)$/.test(names.at(-1) ?? "");
      const assertion =
        isWithinChain || isHandler ? undefined : assertionOf(node, place.conditions);
      if (assertion) scopeOf(place.test).assertions.push(assertion);
    }
    if (ts.isReturnStatement(node) && place.test && !place.isNested)
      scopeOf(place.test).returns += 1;
    if (ts.isPropertyAssignment(node)) {
      const name = node.name.getText();
      if (LIMIT.test(name)) noteLimit(place.test, name, node.initializer);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const name = node.name.text;
      if (LIMIT.test(name)) noteLimit(place.test, name, node.initializer);
      const list = listIn(node.initializer);
      if (list) found.cases.set(`${place.test} ${name}`.trim(), list.elements.length);
      const isTopLevel = ts.isSourceFile(node.parent.parent.parent);
      if (isTopLevel && !isFunction(node.initializer))
        found.constants.set(name, textOf(node.initializer));
    }
    const inner = ts.isFunctionLike(node) ? { ...place, isNested: true } : place;
    ts.forEachChild(node, (child) => visit(child, inner));
  };

  scopeOf(OUTSIDE);
  const start: Place = { titles: [], test: OUTSIDE, modifiers: [], conditions: 0, isNested: false };
  ts.forEachChild(parse(path, source), (node) => visit(node, start));
  return found;
}
