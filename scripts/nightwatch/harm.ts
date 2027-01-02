import { posix } from "node:path";
import ts from "typescript";

/**
 * Points a person at the lines of a change to read first. It proves nothing: whoever reads has to read
 * the whole change. So the rule is coarse and names rather too much. A statement is named when it is not
 * there before in just this way and
 *
 * - imports something, unless it is a file of ours that was there before,
 * - reaches a member by a name that is computed or in brackets,
 * - uses a name that the file does not declare itself, so one of the browser or of Node,
 * - uses a member that the file did not use before, or one of `WATCHED`,
 * - holds an address or an element that loads something,
 * - or cannot be read.
 */
export interface Place {
  line: number;
  what: string;
  code: string;
}

/** Plain values: nothing can be reached by them alone. */
const VALUES = new Set([
  ...["undefined", "NaN", "Infinity", "Math", "Number", "String", "Boolean", "Array", "Map", "Set"],
]);
/** Members that are named whenever something about their statement changed. */
const WATCHED = new Set([
  ...["auth", "callApi", "callService", "callWS", "connection", "constructor", "cookie"],
  ...["fetchWithAuth", "hassTokens", "href", "innerHTML", "location", "outerHTML", "src", "srcdoc"],
]);
const ADDRESS = /\b(https?|wss?|data|blob|javascript):|^\s*\/\/\w|url\(/i;
const LOADING = /<(script|iframe|object|embed|form|img|link|base|meta)\b|\b(src|href|srcdoc)=/i;
const MEMBER = "uses a member that was not used here before";
const SHOWN = 160;

/** A file on its own, with what each name in it stands for. */
function read(path: string, source: string) {
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === path ? file : undefined),
    getDefaultLibFileName: () => "",
    writeFile: () => undefined,
    getCurrentDirectory: () => "",
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (name) => name === path,
    readFile: () => undefined,
  };
  const options = { noLib: true, noResolve: true, allowJs: true, types: [] };
  const program = ts.createProgram({ rootNames: [path], options, host });
  return { file, checker: program.getTypeChecker(), program };
}

/** Written after `declare`: it is said to be there, but not made here. */
const isAnnounced = (node: ts.Node): boolean =>
  (ts.canHaveModifiers(node) &&
    ts.getModifiers(node)?.some(({ kind }) => kind === ts.SyntaxKind.DeclareKeyword)) ||
  (!ts.isSourceFile(node) && isAnnounced(node.parent));

/** Whether a name stands for something that the file itself makes. Only announcing it does not count. */
function isOwn(node: ts.Identifier, checker: ts.TypeChecker): boolean {
  const symbol = ts.isShorthandPropertyAssignment(node.parent)
    ? checker.getShorthandAssignmentValueSymbol(node.parent)
    : checker.getSymbolAtLocation(node);
  return symbol?.declarations?.some((one) => !isAnnounced(one)) ?? false;
}

/** The name of a member that is reached here, also by taking it out of an object. */
function memberOf(node: ts.Node): string | undefined {
  if (ts.isPropertyAccessExpression(node)) {
    const { expression: from, name } = node;
    const isPlain = ts.isIdentifier(from) && VALUES.has(from.text) && !WATCHED.has(name.text);
    return isPlain ? undefined : name.text;
  }
  if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent))
    return (node.propertyName ?? node.name).getText();
  const isNamed = ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node);
  return isNamed ? node.name.getText() : undefined;
}

const isModule = (node: ts.Node): boolean =>
  ts.isImportDeclaration(node) ||
  ts.isImportEqualsDeclaration(node) ||
  (ts.isExportDeclaration(node) && node.moduleSpecifier !== undefined);

/** What decides whether and how often the body of a statement runs; nothing for any other statement. */
function headOf(node: ts.Node): (ts.Node | undefined)[] | undefined {
  if (ts.isIfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node))
    return [node.expression];
  if (ts.isForStatement(node)) return [node.initializer, node.condition, node.incrementor];
  if (ts.isForInStatement(node) || ts.isForOfStatement(node))
    return [node.initializer, node.expression];
  if (ts.isSwitchStatement(node))
    return [
      node.expression,
      ...node.caseBlock.clauses.map((one) => (ts.isCaseClause(one) ? one.expression : undefined)),
    ];
  // Without a block the body is one expression with the rest, and is read together with it.
  const isWithBlock = ts.isFunctionLike(node) && "body" in node && node.body;
  return isWithBlock && ts.isBlock(node.body as ts.Node) ? [...node.parameters] : undefined;
}

/**
 * All that belongs to a name: the statement it is in, or the whole head of an `if`, a loop, a `switch`
 * or a function. So it also counts when something else in there changed, such as the number that a time
 * is compared with.
 */
function around(node: ts.Node): string {
  let whole = node;
  while (!ts.isSourceFile(whole.parent)) {
    const isPart = ts.isStatement(whole) || ts.isClassElement(whole);
    if (isPart || ts.isBlock(whole.parent)) break;
    const outer = ts.isCaseClause(whole.parent) ? whole.parent.parent.parent : whole.parent;
    const head = headOf(outer);
    if (head) return head.map((one) => one?.getText() ?? "").join("; ");
    whole = whole.parent;
  }
  return whole.getText();
}

interface Reading {
  members: Set<string>;
  places: (Place & { key: string; member?: string })[];
}

function readPlaces(path: string, source: string, isKnown: (module: string) => boolean): Reading {
  const { file, checker, program } = read(path, source);
  const members = new Set<string>();
  const places: Reading["places"] = [];
  const add = (node: ts.Node, what: string, member?: string): void => {
    const key = around(node).replace(/\s+/g, " ");
    const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    places.push({ line, what, key, code: key.slice(0, SHOWN), ...(member && { member }) });
  };
  for (const { start = 0 } of program.getSyntacticDiagnostics(file)) {
    const line = file.getLineAndCharacterOfPosition(start).line + 1;
    const code = source.split("\n")[line - 1]!.trim().slice(0, SHOWN);
    places.push({ line, what: "cannot be read", key: code, code });
  }
  const visit = (node: ts.Node): void => {
    // Types are gone when it runs. What a class extends only looks like one.
    const isType = ts.isTypeNode(node) && !ts.isExpressionWithTypeArguments(node);
    if (isType || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return;
    if (isModule(node)) {
      const { moduleSpecifier: from } = node as ts.ImportDeclaration;
      const isOurs = from && ts.isStringLiteral(from) && isKnown(from.text);
      if (!isOurs) add(node, "imports something");
      return;
    }
    const member = memberOf(node);
    if (member) {
      members.add(member);
      add(node, WATCHED.has(member) ? `reaches for \`${member}\`` : MEMBER, member);
    }
    const isComputed =
      ts.isComputedPropertyName(node) ||
      (ts.isElementAccessExpression(node) && !ts.isNumericLiteral(node.argumentExpression));
    if (isComputed) add(node, "reaches a member by a name in brackets");
    if (ts.isMetaProperty(node) || node.kind === ts.SyntaxKind.ImportKeyword)
      add(node, "loads code or asks for its own place");
    if (ts.isIdentifier(node) && !VALUES.has(node.text) && !isMemberName(node))
      if (!isOwn(node, checker)) add(node, `uses \`${node.text}\`, which is not from this file`);
    const text = ts.isLiteralExpression(node) || ts.isTemplateLiteralToken(node) ? node.text : "";
    if (ADDRESS.test(text) || LOADING.test(text)) add(node, "holds an address or loads something");
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { members, places };
}

/** A name that says nothing without the object it belongs to, see `memberOf`. */
const isMemberName = (node: ts.Identifier): boolean => {
  const { parent } = node;
  if (ts.isPropertyAccessExpression(parent)) return parent.name === node;
  if (ts.isBindingElement(parent)) return parent.propertyName === node;
  return (ts.isPropertyAssignment(parent) || ts.isClassElement(parent)) && parent.name === node;
};

/** The lines to read first, each once. `added` are the other files that the change brings along. */
export function newPlaces(
  path: string,
  before: string,
  after: string,
  added: ReadonlySet<string> = new Set(),
): Place[] {
  const isKnown = (module: string): boolean => {
    const target = posix.join(posix.dirname(path), module);
    const names = [target, `${target}.ts`, `${target}/index.ts`, target.replace(/\.js$/, ".ts")];
    return /^\.{1,2}\/[\w./-]+$/.test(module) && !names.some((name) => added.has(name));
  };
  const earlier = readPlaces(path, before, isKnown);
  const known = earlier.places.map(({ what, key }) => `${what} ${key}`);
  const lines = new Map<number, Place>();
  for (const { key, member, ...place } of readPlaces(path, after, isKnown).places) {
    const index = known.indexOf(`${place.what} ${key}`);
    if (index >= 0) known.splice(index, 1);
    else if (place.what !== MEMBER || !earlier.members.has(member!)) {
      // Of several reasons in a line the one that says least comes last.
      const other = lines.get(place.line);
      if (!other || other.what === MEMBER) lines.set(place.line, place);
    }
  }
  return [...lines.values()].sort((one, two) => one.line - two.line);
}
